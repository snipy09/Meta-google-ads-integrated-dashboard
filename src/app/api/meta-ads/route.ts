import { NextResponse } from 'next/server';
import { PlatformResponse, Campaign, DailyMetric } from '../../types';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const timeframe = searchParams.get('timeframe') || 'monthly'; // 'weekly' or 'monthly'
    const preset = timeframe === 'weekly' ? 'last_7d' : 'last_30d';

    const token = process.env.META_ACCESS_TOKEN;
    const accountId = process.env.META_AD_ACCOUNT_ID;

    if (!token || !accountId) {
      // Return beautiful mock data for UI development if keys are missing
      return NextResponse.json(getMockMetaData(timeframe));
    }

    // 1. Fetch Aggregated Daily Metrics
    const dailyUrl = `https://graph.facebook.com/v19.0/${accountId}/insights?fields=spend,action_values,impressions,clicks,actions&time_increment=1&date_preset=${preset}&access_token=${token}`;
    const dailyRes = await fetch(dailyUrl);
    const dailyResult = await dailyRes.json();
    
    // 2. Fetch Campaign Level Metrics
    const campaignsUrl = `https://graph.facebook.com/v19.0/${accountId}/campaigns?fields=id,name,status,insights.date_preset(${preset}){spend,action_values,impressions,clicks,actions}&limit=100&access_token=${token}`;
    const campaignsRes = await fetch(campaignsUrl);
    const campaignsResult = await campaignsRes.json();

    if (dailyResult.error) throw new Error(dailyResult.error.message);
    if (campaignsResult.error) throw new Error(campaignsResult.error.message);

    const dailyMetrics: DailyMetric[] = (dailyResult.data || []).map((day: any) => ({
      date: day.date_start,
      spend: parseFloat(day.spend) || 0,
      revenue: getRevenue(day),
    }));

    let totalSpend = 0, totalRevenue = 0, totalImpressions = 0, totalClicks = 0, totalConversions = 0;

    const campaigns: Campaign[] = (campaignsResult.data || []).map((camp: any) => {
      const insight = camp.insights?.data?.[0] || {};
      const cSpend = parseFloat(insight.spend) || 0;
      const cRev = getRevenue(insight);
      const cImp = parseInt(insight.impressions, 10) || 0;
      const cClick = parseInt(insight.clicks, 10) || 0;
      const cConv = getConversions(insight);

      totalSpend += cSpend;
      totalRevenue += cRev;
      totalImpressions += cImp;
      totalClicks += cClick;
      totalConversions += cConv;

      return {
        id: camp.id || Math.random().toString(36).substring(7),
        name: camp.name || 'Unknown Campaign',
        platform: 'Meta',
        status: camp.status === 'ACTIVE' ? 'ACTIVE' : (camp.status === 'PAUSED' ? 'PAUSED' : 'UNKNOWN'),
        spend: cSpend,
        revenue: cRev,
        impressions: cImp,
        clicks: cClick,
        conversions: cConv
      };
    });

    const responseTemplate: PlatformResponse = {
      spend: totalSpend,
      revenue: totalRevenue,
      impressions: totalImpressions,
      clicks: totalClicks,
      conversions: totalConversions,
      campaigns: campaigns.sort((a, b) => b.spend - a.spend),
      dailyMetrics: dailyMetrics
    };

    return NextResponse.json(responseTemplate);

  } catch (error) {
    console.error('Meta Ads API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch Meta data" },
      { status: 500 }
    );
  }
}

function getRevenue(insight: any): number {
  if (insight.action_values && Array.isArray(insight.action_values)) {
    const purchaseData = insight.action_values.find((val: any) => val.action_type === 'purchase');
    return purchaseData ? parseFloat(purchaseData.value) : 0;
  }
  return 0;
}

function getConversions(insight: any): number {
  if (insight.actions && Array.isArray(insight.actions)) {
    const purchaseAction = insight.actions.find((action: any) => action.action_type === 'purchase');
    return purchaseAction ? parseInt(purchaseAction.value, 10) : 0;
  }
  return 0;
}

function getMockMetaData(timeframe: string): PlatformResponse {
  const isWeekly = timeframe === 'weekly';
  const days = isWeekly ? 7 : 30;
  const metrics: DailyMetric[] = [];
  
  let tSpend = 0, tRev = 0;

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const daySpend = Math.random() * 200 + 50;
    const dayRev = daySpend * (Math.random() * 3 + 1);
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
    impressions: tSpend * 120,
    clicks: tSpend * 5,
    conversions: tSpend * 0.05,
    campaigns: [
      { id: 'm1', name: 'RET_Purchase_30D', platform: 'Meta', status: 'ACTIVE', spend: tSpend * 0.4, revenue: tRev * 0.6, impressions: 50000, clicks: 800, conversions: 45 },
      { id: 'm2', name: 'PROSP_Lookalike_1%', platform: 'Meta', status: 'ACTIVE', spend: tSpend * 0.6, revenue: tRev * 0.4, impressions: 80000, clicks: 1200, conversions: 25 },
      { id: 'm3', name: 'TEST_Video_Creative', platform: 'Meta', status: 'PAUSED', spend: 0, revenue: 0, impressions: 0, clicks: 0, conversions: 0 },
    ],
    dailyMetrics: metrics
  };
}
