export interface Campaign {
  id: string;
  name: string;
  platform: 'Google' | 'Meta';
  status: 'ACTIVE' | 'PAUSED' | 'UNKNOWN';
  spend: number;
  revenue: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

export interface DailyMetric {
  date: string;
  spend: number;
  revenue: number;
}

export interface PlatformResponse {
  spend: number;
  revenue: number;
  impressions: number;
  clicks: number;
  conversions: number;
  campaigns: Campaign[];
  dailyMetrics: DailyMetric[];
}

export interface CombinedMetrics {
  totalSpend: number;
  totalRevenue: number;
  blendedRoas: number;
  totalCpa: number;
  totalCtr: number;
  totalConversions: number;
}

export interface CombinedDailyMetric {
  date: string;
  googleSpend: number;
  googleRevenue: number;
  metaSpend: number;
  metaRevenue: number;
  totalSpend: number;
  totalRevenue: number;
}
