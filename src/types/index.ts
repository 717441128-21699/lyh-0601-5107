export type UserRole = 'headquarters' | 'region' | 'venue';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  region?: string;
  venueId?: string;
  name: string;
  avatar?: string;
}

export type VenueType = 'stadium' | 'arena' | 'swimming' | 'comprehensive';
export type VenueStatus = 'normal' | 'warning' | 'maintenance';

export interface Venue {
  id: string;
  name: string;
  province: string;
  city: string;
  type: VenueType;
  capacity: number;
  area: number;
  status: VenueStatus;
  lat?: number;
  lng?: number;
}

export interface RealTimeMetrics {
  venueId: string;
  attendanceRate: number;
  faultRate: number;
  energyIntensity: number;
  satisfactionScore: number;
  timestamp: number;
}

export interface HistoricalMetrics {
  venueId: string;
  date: string;
  attendanceRate: number;
  faultRate: number;
  energyIntensity: number;
  satisfactionScore: number;
  totalTickets: number;
  soldTickets: number;
  totalEnergy: number;
  totalDevices: number;
  faultDevices: number;
}

export type AlertType = 'attendance' | 'fault' | 'energy' | 'safety';
export type AlertLevel = 1 | 2 | 3;
export type AlertStatus = 'pending' | 'confirmed' | 'reviewed' | 'approved' | 'rejected' | 'resolved';
export type ApprovalStep = 'venue_confirm' | 'region_review' | 'headquarters_approve';
export type ApprovalDecision = 'confirm' | 'reject' | 'approve';

export interface Alert {
  id: string;
  venueId: string;
  venueName: string;
  type: AlertType;
  level: AlertLevel;
  status: AlertStatus;
  triggeredAt: string;
  description: string;
  currentStep: ApprovalStep;
  approvalHistory: ApprovalRecord[];
  triggerData: {
    attendanceRate?: number[];
    faultRate?: number;
    consecutiveDays?: number;
  };
}

export interface ApprovalRecord {
  id: string;
  alertId: string;
  userId: string;
  userName: string;
  step: ApprovalStep;
  decision: ApprovalDecision;
  comment: string;
  createdAt: string;
}

export interface EventPlan {
  id: string;
  venueId: string;
  venueName: string;
  eventName: string;
  eventType: string;
  startDate: string;
  endDate: string;
  expectedAudience: number;
  status: 'draft' | 'analyzed' | 'confirmed';
  analysis?: EventAnalysis;
}

export interface EventAnalysis {
  predictedAudience: number;
  audienceGap: number;
  openStrategy: OpenStrategy;
  energyPlan: EnergyPlan;
  expectedRevenue: number;
  riskFactors: string[];
}

export interface OpenStrategy {
  recommendedAreas: string[];
  staffAllocation: {
    security: number;
    service: number;
    technical: number;
  };
  ticketPricing: {
    vip: number;
    standard: number;
    economy: number;
  };
}

export interface EnergyPlan {
  estimatedConsumption: number;
  peakLoad: number;
  optimizationMeasures: string[];
  estimatedCost: number;
}

export type ReportPeriod = 'weekly' | 'monthly' | 'quarterly';

export interface HealthReport {
  id: string;
  venueId: string;
  venueName: string;
  period: ReportPeriod;
  startDate: string;
  endDate: string;
  metrics: ReportMetrics;
  recommendations: string[];
  generatedAt: string;
}

export interface ReportMetrics {
  avgAttendanceRate: number;
  avgFaultRate: number;
  avgEnergyIntensity: number;
  avgSatisfaction: number;
  totalEvents: number;
  totalRevenue: number;
  yoyAttendance: number;
  momAttendance: number;
  yoyEnergy: number;
  momEnergy: number;
  yoySatisfaction: number;
  momSatisfaction: number;
}

export interface ProvinceSummary {
  province: string;
  venueCount: number;
  avgAttendanceRate: number;
  avgFaultRate: number;
  avgEnergyIntensity: number;
  avgSatisfaction: number;
  alertCount: number;
}

export interface EnergyRankingItem {
  venueId: string;
  venueName: string;
  province: string;
  energyIntensity: number;
  totalEnergy: number;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
}

export interface EnergyDistribution {
  systemType: string;
  consumption: number;
  percentage: number;
  cost: number;
}

export interface FeedbackData {
  id: string;
  venueId: string;
  score: number;
  category: string;
  comment: string;
  createdAt: string;
}

export type TabType = 'hourly' | 'daily' | 'monthly';

export interface Notification {
  id: string;
  type: 'alert' | 'report' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  relatedId?: string;
}
