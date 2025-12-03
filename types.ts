export interface TrendPoint {
  year: string;
  count: number; // Estimated children in millions or percentage
  label: string;
}

export interface Fact {
  title: string;
  description: string;
}

export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  UNKNOWN = 'Unknown'
}

export interface Brand {
  name: string;
  riskLevel: RiskLevel;
  description: string;
  ethicalScore: number; // 0 to 100, where 100 is best
  website: string; // Domain for logo fetching fallback
  logoUrl?: string; // Direct URL to a logo image (preferred)
}

export interface CocoaData {
  facts: Fact[];
  trends: TrendPoint[];
  brands: Brand[];
}