'use client';

import React, { useState } from 'react';
import { CombinedMetrics, PlatformResponse } from '../types';
import { Sparkles, Loader2 } from 'lucide-react';

interface AiInsightsProps {
  metrics: CombinedMetrics;
  googleData: PlatformResponse;
  metaData: PlatformResponse;
}

export default function AiInsights({ metrics, googleData, metaData }: AiInsightsProps) {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const allCampaigns = [...(googleData?.campaigns || []), ...(metaData?.campaigns || [])];
      
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metrics, campaigns: allCampaigns, timeframe: "Current Selection" }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch insights');
      }

      const data = await response.json();
      setInsights(data.insights || 'No insights returned.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel w-full" style={{ position: 'sticky', top: '24px' }}>
      <div className="flex items-center justify-between mb-6" style={{ marginBottom: '24px' }}>
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary" />
          <h2 className="text-lg font-semibold">AI Recommendations</h2>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '8px', color: 'var(--text-danger)', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {insights ? (
        <div className="text-secondary" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '0.9rem' }}>
          {insights}
        </div>
      ) : (
        <div className="text-center text-secondary flex flex-col items-center justify-center gap-4" style={{ padding: '32px 0' }}>
          <p style={{ fontSize: '0.9rem', fontStyle: 'italic', opacity: 0.8 }}>
            Get campaign-level structural advice based on this timeframe.
          </p>
          <button
            onClick={generateInsights}
            disabled={loading}
            className="btn-primary"
            style={{ width: '100%', padding: '10px 16px', fontSize: '0.9rem' }}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={16} /> Parsing Campaigns...
              </>
            ) : (
              'Read AI Report'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
