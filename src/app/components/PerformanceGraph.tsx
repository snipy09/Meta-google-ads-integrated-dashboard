'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CombinedDailyMetric } from '../types';

interface PerformanceGraphProps {
  data: CombinedDailyMetric[];
}

export default function PerformanceGraph({ data }: PerformanceGraphProps) {
  if (!data || data.length === 0) {
    return (
      <div className="glass-panel w-full" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p className="text-secondary">No daily metrics available for graphing.</p>
      </div>
    );
  }

  // Formatting date for X-axis (e.g. "Oct 12")
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="glass-panel w-full" style={{ height: '450px', padding: '24px', marginBottom: '32px' }}>
      <h2 className="text-xl font-semibold mb-6" style={{ marginBottom: '24px' }}>Performance Trends</h2>
      
      <div style={{ width: '100%', height: 'calc(100% - 40px)' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="var(--text-secondary)" 
              tickFormatter={formatDate}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              stroke="var(--text-secondary)" 
              tickFormatter={(value) => `$${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(21, 23, 30, 0.9)', borderColor: 'var(--border)', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ fontWeight: 500 }}
              labelFormatter={(label) => formatDate(label as string)}
              formatter={(value: any) => [`$${Number(value).toFixed(2)}`, undefined]}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            <Area 
              type="monotone" 
              name="Total Revenue"
              dataKey="totalRevenue" 
              stroke="#10b981" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
            />
            <Area 
              type="monotone" 
              name="Total Spend"
              dataKey="totalSpend" 
              stroke="#4f46e5" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorSpend)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
