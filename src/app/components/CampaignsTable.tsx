'use client';

import React from 'react';
import { Campaign } from '../types';

interface CampaignsTableProps {
  campaigns: Campaign[];
}

export default function CampaignsTable({ campaigns }: CampaignsTableProps) {
  if (!campaigns || campaigns.length === 0) {
    return (
      <div className="glass-panel w-full" style={{ padding: '24px', textAlign: 'center' }}>
        <h2 className="text-xl font-semibold mb-4 text-left">Active Campaigns</h2>
        <p className="text-secondary" style={{ padding: '24px 0' }}>No campaigns found or synced yet.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel w-full" style={{ padding: '24px' }}>
      <h2 className="text-xl font-semibold mb-6">Active Campaigns</h2>
      
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '12px 8px', fontWeight: 500 }}>Campaign Name</th>
              <th style={{ padding: '12px 8px', fontWeight: 500 }}>Platform</th>
              <th style={{ padding: '12px 8px', fontWeight: 500 }}>Status</th>
              <th style={{ padding: '12px 8px', fontWeight: 500, textAlign: 'right' }}>Spend</th>
              <th style={{ padding: '12px 8px', fontWeight: 500, textAlign: 'right' }}>Revenue</th>
              <th style={{ padding: '12px 8px', fontWeight: 500, textAlign: 'right' }}>ROAS</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((camp) => {
              const roas = camp.spend > 0 ? camp.revenue / camp.spend : 0;
              const roasHigh = roas >= 2.0;

              return (
                <tr key={camp.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '16px 8px', fontWeight: 500 }}>{camp.name}</td>
                  <td style={{ padding: '16px 8px', color: 'var(--text-secondary)' }}>
                    {camp.platform}
                  </td>
                  <td style={{ padding: '16px 8px' }}>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: '4px', 
                      fontSize: '0.75rem', 
                      fontWeight: 600,
                      backgroundColor: camp.status === 'ACTIVE' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(148, 163, 184, 0.1)',
                      color: camp.status === 'ACTIVE' ? 'var(--success)' : 'var(--text-secondary)'
                    }}>
                      {camp.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 8px', textAlign: 'right', fontFamily: 'monospace' }}>
                    ${camp.spend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td style={{ padding: '16px 8px', textAlign: 'right', fontFamily: 'monospace' }}>
                    ${camp.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td style={{ padding: '16px 8px', textAlign: 'right', fontWeight: 600, color: roasHigh ? 'var(--success)' : 'inherit' }}>
                    {roas.toFixed(2)}x
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
