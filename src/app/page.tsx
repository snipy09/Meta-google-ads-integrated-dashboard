'use client';

import React, { useState, useMemo, useEffect } from 'react';
import KpiMetrics from './components/KpiMetrics';
import AiInsights from './components/AiInsights';
import PerformanceGraph from './components/PerformanceGraph';
import CampaignsTable from './components/CampaignsTable';
import { PlatformResponse, CombinedMetrics, CombinedDailyMetric, Campaign, DailyMetric } from './types';
import { LayoutDashboard, Calendar } from 'lucide-react';

const emptyResponse: PlatformResponse = {
  spend: 0,
  revenue: 0,
  impressions: 0,
  clicks: 0,
  conversions: 0,
  campaigns: [],
  dailyMetrics: [],
};

type Timeframe = 'weekly' | 'monthly';

export default function DashboardPage() {
  const [timeframe, setTimeframe] = useState<Timeframe>('monthly');
  const [googleData, setGoogleData] = useState<PlatformResponse>(emptyResponse);
  const [metaData, setMetaData] = useState<PlatformResponse>(emptyResponse);

  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Sync effect whenever timeframe changes
  useEffect(() => {
    syncData(timeframe);
  }, [timeframe]);

  const syncData = async (currentTimeframe: Timeframe) => {
    setSyncing(true);
    setSyncError(null);
    try {
      const gRes = await fetch(`/api/google-ads?timeframe=${currentTimeframe}`);
      const gResult = await gRes.json();
      if (!gRes.ok || gResult.error) throw new Error(gResult.error || "Google Auth Error");

      const mRes = await fetch(`/api/meta-ads?timeframe=${currentTimeframe}`);
      const mResult = await mRes.json();
      if (!mRes.ok || mResult.error) throw new Error(mResult.error || "Meta Auth Error");

      setGoogleData(gResult);
      setMetaData(mResult);
    } catch (err: any) {
      setSyncError(`Sync Failed: ${err.message}. Showing previous or fallback data.`);
    } finally {
      setSyncing(false);
    }
  };

  const combinedMetrics = useMemo<CombinedMetrics>(() => {
    const totalSpend = googleData.spend + metaData.spend;
    const totalRevenue = googleData.revenue + metaData.revenue;
    const totalImpressions = googleData.impressions + metaData.impressions;
    const totalClicks = googleData.clicks + metaData.clicks;
    const totalConversions = googleData.conversions + metaData.conversions;

    const blendedRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const totalCpa = totalConversions > 0 ? totalSpend / totalConversions : 0;
    const totalCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    return { totalSpend, totalRevenue, blendedRoas, totalCpa, totalCtr, totalConversions };
  }, [googleData, metaData]);

  const allCampaigns = useMemo<Campaign[]>(() => {
    return [...googleData.campaigns, ...metaData.campaigns].sort((a, b) => b.spend - a.spend);
  }, [googleData, metaData]);

  const combinedDaily = useMemo<CombinedDailyMetric[]>(() => {
    const map = new Map<string, CombinedDailyMetric>();

    // Init map with all dates
    const allDates = new Set([
      ...googleData.dailyMetrics.map(d => d.date),
      ...metaData.dailyMetrics.map(d => d.date)
    ]);

    allDates.forEach(date => {
      map.set(date, { date, googleSpend: 0, googleRevenue: 0, metaSpend: 0, metaRevenue: 0, totalSpend: 0, totalRevenue: 0 });
    });

    googleData.dailyMetrics.forEach(d => {
      const e = map.get(d.date)!;
      e.googleSpend = d.spend;
      e.googleRevenue = d.revenue;
      e.totalSpend += d.spend;
      e.totalRevenue += d.revenue;
    });

    metaData.dailyMetrics.forEach(d => {
      const e = map.get(d.date)!;
      e.metaSpend = d.spend;
      e.metaRevenue = d.revenue;
      e.totalSpend += d.spend;
      e.totalRevenue += d.revenue;
    });

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [googleData, metaData]);

  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div style={{ background: 'var(--primary)', padding: '12px', borderRadius: '12px' }}>
            <LayoutDashboard size={28} color="white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Performance Matrix</h1>
            <p className="text-secondary text-sm">Real-time Advanced Campaign Analytics</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {syncing && <span className="text-sm text-secondary animate-pulse">Syncing APIs...</span>}
          <div className="glass-panel flex items-center gap-2" style={{ padding: '8px', borderRadius: '8px' }}>
            <Calendar size={18} className="text-secondary" />
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as Timeframe)}
              disabled={syncing}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer', paddingRight: '8px' }}
            >
              <option value="weekly">Last 7 Days (Weekly)</option>
              <option value="monthly">Last 30 Days (Monthly)</option>
            </select>
          </div>
        </div>
      </header>
      
      <main>
        {syncError && (
          <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '8px', color: 'var(--text-danger)', marginBottom: '24px' }}>
            {syncError}
          </div>
        )}

        <KpiMetrics metrics={combinedMetrics} />
        <PerformanceGraph data={combinedDaily} />
        
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>
          <CampaignsTable campaigns={allCampaigns} />
          <AiInsights metrics={combinedMetrics} googleData={googleData as any} metaData={metaData as any} />
        </div>
      </main>
    </div>
  );
}
