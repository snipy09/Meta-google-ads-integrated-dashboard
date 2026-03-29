import { NextResponse } from 'next/server';
import { GoogleAdsApi, enums } from 'google-ads-api';
import { PlatformResponse, Campaign, DailyMetric } from '../../types';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const timeframe = searchParams.get('timeframe') || 'monthly';
    const dateSegment = timeframe === 'weekly' ? 'LAST_7_DAYS' : 'LAST_30_DAYS';

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const developerToken = process.env.GOOGLE_DEVELOPER_TOKEN;
    const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
    const customerId = process.env.GOOGLE_CUSTOMER_ID;

    if (!clientId || !clientSecret || !developerToken || !refreshToken || !customerId) {
      return NextResponse.json(getMockGoogleData(timeframe));
    }

    const client = new GoogleAdsApi({
      client_id: clientId,
      client_secret: clientSecret,
      developer_token: developerToken,
    });

    const customer = client.Customer({
      customer_id: customerId,
      refresh_token: refreshToken,
    });

    // 1. Fetch Campaign Level Metrics
    const campaignQuery = `
      SELECT
        campaign.id,
        campaign.name,
        campaign.status,
        metrics.cost_micros,
        metrics.conversions,
        metrics.impressions,
        metrics.clicks,
        metrics.conversions_value
      FROM campaign
      WHERE segments.date DURING ${dateSegment}
    `;

    const campaignRows = await customer.query(campaignQuery);
    const campaigns: Campaign[] = [];
    
    let totalSpendMicros = 0;
    let totalRevenue = 0;
    let totalImpressions = 0;
    let totalClicks = 0;
    let totalConversions = 0;

    for (const row of campaignRows) {
      if (row.campaign && row.metrics) {
        const cSpend = (Number(row.metrics.cost_micros) || 0) / 1000000;
        const cRev = Number(row.metrics.conversions_value) || 0;
        const cImp = Number(row.metrics.impressions) || 0;
        const cClick = Number(row.metrics.clicks) || 0;
        const cConv = Number(row.metrics.conversions) || 0;

        totalSpendMicros += Number(row.metrics.cost_micros) || 0;
        totalRevenue += cRev;
        totalImpressions += cImp;
        totalClicks += cClick;
        totalConversions += cConv;

        let statusText: Campaign['status'] = 'UNKNOWN';
        if (row.campaign.status === enums.CampaignStatus.ENABLED) statusText = 'ACTIVE';
        if (row.campaign.status === enums.CampaignStatus.PAUSED) statusText = 'PAUSED';

        campaigns.push({
          id: String(row.campaign.id),
          name: row.campaign.name || 'Unknown',
          platform: 'Google',
          status: statusText,
          spend: cSpend,
          revenue: cRev,
          impressions: cImp,
          clicks: cClick,
          conversions: cConv
        });
      }
    }

    // 2. Fetch Daily Metrics Array for Line Charts
    const dailyQuery = `
      SELECT
        segments.date,
        metrics.cost_micros,
        metrics.conversions_value
      FROM customer
      WHERE segments.date DURING ${dateSegment}
    `;

    const dailyRows = await customer.query(dailyQuery);
    const dailyMetricsMap = new Map<string, {spend: number, revenue: number}>();

    for (const row of dailyRows) {
      if (row.segments && row.segments.date && row.metrics) {
        const dateString = row.segments.date; // YYYY-MM-DD
        const entry = dailyMetricsMap.get(dateString) || { spend: 0, revenue: 0 };
        entry.spend += (Number(row.metrics.cost_micros) || 0) / 1000000;
        entry.revenue += (Number(row.metrics.conversions_value) || 0);
        dailyMetricsMap.set(dateString, entry);
      }
    }

    const dailyMetrics: DailyMetric[] = Array.from(dailyMetricsMap.entries()).map(([k, v]) => ({
      date: k,
      spend: v.spend,
      revenue: v.revenue
    })).sort((a, b) => a.date.localeCompare(b.date));

    const responseTemplate: PlatformResponse = {
      spend: totalSpendMicros / 1000000,
      revenue: totalRevenue,
      impressions: totalImpressions,
      clicks: totalClicks,
      conversions: totalConversions,
      campaigns: campaigns.sort((a, b) => b.spend - a.spend),
      dailyMetrics: dailyMetrics
    };

    return NextResponse.json(responseTemplate);

  } catch (error) {
    console.error('Google Ads API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch Google Ads data" },
      { status: 500 }
    );
  }
}

function getMockGoogleData(timeframe: string): PlatformResponse {
  const isWeekly = timeframe === 'weekly';
  const days = isWeekly ? 7 : 30;
  const metrics: DailyMetric[] = [];
  
  let tSpend = 0, tRev = 0;

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const daySpend = Math.random() * 300 + 100;
    const dayRev = daySpend * (Math.random() * 4 + 0.5); // ROAS between 0.5 and 4.5
    tSpend += daySpend;
    tRev += dayRev;
    metrics.push({
      date: d.toISOString().split('T')[0],
      spend: daySpend,
      revenue: dayRev,
    });
  }

  return {
    spend: tSpend,
    revenue: tRev,
    impressions: tSpend * 85,
    clicks: tSpend * 6,
    conversions: tSpend * 0.08,
    campaigns: [
      { id: 'g1', name: 'Search_Brand_Exact', platform: 'Google', status: 'ACTIVE', spend: tSpend * 0.1, revenue: tRev * 0.25, impressions: 10000, clicks: 1500, conversions: 120 },
      { id: 'g2', name: 'PMax_All_Products', platform: 'Google', status: 'ACTIVE', spend: tSpend * 0.7, revenue: tRev * 0.7, impressions: 120000, clicks: 4200, conversions: 310 },
      { id: 'g3', name: 'Display_Retargeting', platform: 'Google', status: 'ACTIVE', spend: tSpend * 0.2, revenue: tRev * 0.05, impressions: 300000, clicks: 800, conversions: 15 },
    ],
    dailyMetrics: metrics
  };
}
