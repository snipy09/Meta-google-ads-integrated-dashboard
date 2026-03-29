'use client';

import React from 'react';
import { CombinedMetrics } from '../types';
import { DollarSign, TrendingUp, Target, MousePointerClick, Percent } from 'lucide-react';

interface KpiMetricsProps {
  metrics: CombinedMetrics;
}

export default function KpiMetrics({ metrics }: KpiMetricsProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', width: '100%', marginBottom: '32px' }}>
      <MetricCard 
        title="Total Ad Spend" 
        value={`$${metrics.totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
        icon={<DollarSign className="text-secondary" />} 
      />
      <MetricCard 
        title="Blended ROAS" 
        value={`${metrics.blendedRoas.toFixed(2)}x`} 
        icon={<TrendingUp className="text-success" />} 
        highlight={metrics.blendedRoas >= 2}
      />
      <MetricCard 
        title="Total Revenue" 
        value={`$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
        icon={<DollarSign className="text-success" />} 
        highlight={true}
      />
      <MetricCard 
        title="Overall CPA" 
        value={`$${metrics.totalCpa.toFixed(2)}`} 
        icon={<Target className="text-secondary" />} 
      />
      <MetricCard 
        title="Overall CTR" 
        value={`${metrics.totalCtr.toFixed(2)}%`} 
        icon={<MousePointerClick className="text-secondary" />} 
      />
    </div>
  );
}

function MetricCard({ title, value, icon, highlight = false }: { title: string, value: string, icon: React.ReactNode, highlight?: boolean }) {
  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div className="flex justify-between items-center w-full">
        <span className="text-sm font-medium text-secondary">{title}</span>
        {icon}
      </div>
      <div className={`text-2xl font-bold ${highlight ? 'text-success' : 'text-primary'}`}>
        {value}
      </div>
    </div>
  );
}
