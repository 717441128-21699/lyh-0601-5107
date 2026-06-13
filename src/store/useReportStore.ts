import { create } from 'zustand';
import type { HealthReport, EventPlan } from '../types';
import { mockReports, mockEvents } from '../services/mockData';
import { getAccessibleVenues } from '../utils/permission';
import type { User } from '../types';
import { formatDate } from '../utils/dateUtils';

interface ReportState {
  reports: HealthReport[];
  events: EventPlan[];
  loading: boolean;
  
  fetchReports: (user: User) => void;
  fetchEvents: (user: User) => void;
  getReportById: (id: string) => HealthReport | undefined;
  getEventById: (id: string) => EventPlan | undefined;
  getFilteredReports: (filters: { venueId?: string; period?: string }) => HealthReport[];
  getFilteredEvents: (filters: { venueId?: string; status?: string }) => EventPlan[];
  analyzeEvent: (eventId: string) => boolean;
  confirmEvent: (eventId: string) => void;
  generateReport: (venueId: string, period: 'weekly' | 'monthly' | 'quarterly') => HealthReport;
}

const generateId = () => Math.random().toString(36).substring(2, 11);
const random = (min: number, max: number) => Math.random() * (max - min) + min;
const randomInt = (min: number, max: number) => Math.floor(random(min, max + 1));

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  events: [],
  loading: false,

  fetchReports: (user: User) => {
    set({ loading: true });
    
    const accessibleVenueIds = getAccessibleVenues(user, mockReports.map(r => ({
      id: r.venueId,
      province: r.venueName.split('省')?.[0] || '',
    })));
    
    const filteredReports = mockReports.filter(r => accessibleVenueIds.includes(r.venueId));
    
    set({
      reports: filteredReports,
      loading: false,
    });
  },

  fetchEvents: (user: User) => {
    set({ loading: true });
    
    const accessibleVenueIds = getAccessibleVenues(user, mockEvents.map(e => ({
      id: e.venueId,
      province: e.venueName.split('省')?.[0] || '',
    })));
    
    const filteredEvents = mockEvents.filter(e => accessibleVenueIds.includes(e.venueId));
    
    set({
      events: filteredEvents,
      loading: false,
    });
  },

  getReportById: (id: string) => {
    return get().reports.find(r => r.id === id);
  },

  getEventById: (id: string) => {
    return get().events.find(e => e.id === id);
  },

  getFilteredReports: ({ venueId, period }) => {
    let filtered = [...get().reports];
    
    if (venueId && venueId !== 'all') {
      filtered = filtered.filter(r => r.venueId === venueId);
    }
    if (period && period !== 'all') {
      filtered = filtered.filter(r => r.period === period);
    }
    
    return filtered.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
  },

  getFilteredEvents: ({ venueId, status }) => {
    let filtered = [...get().events];
    
    if (venueId && venueId !== 'all') {
      filtered = filtered.filter(e => e.venueId === venueId);
    }
    if (status && status !== 'all') {
      filtered = filtered.filter(e => e.status === status);
    }
    
    return filtered.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  },

  analyzeEvent: (eventId: string) => {
    const { events } = get();
    const event = events.find(e => e.id === eventId);
    
    if (!event || event.status !== 'draft') {
      return false;
    }

    const updatedEvents = events.map(e => {
      if (e.id === eventId) {
        return {
          ...e,
          status: 'analyzed' as const,
          analysis: {
            predictedAudience: randomInt(5000, e.expectedAudience + 2000),
            audienceGap: randomInt(-2000, 2000),
            openStrategy: {
              recommendedAreas: ['A区', 'B区', 'C区'].slice(0, randomInt(2, 4)),
              staffAllocation: {
                security: randomInt(20, 50),
                service: randomInt(15, 40),
                technical: randomInt(10, 25),
              },
              ticketPricing: {
                vip: randomInt(800, 2000),
                standard: randomInt(300, 800),
                economy: randomInt(100, 300),
              },
            },
            energyPlan: {
              estimatedConsumption: random(5000, 20000),
              peakLoad: random(500, 2000),
              optimizationMeasures: [
                '采用LED节能照明',
                '空调分段控制',
                '非活动区域断电',
              ].slice(0, randomInt(2, 4)),
              estimatedCost: random(5000, 20000),
            },
            expectedRevenue: random(100000, 5000000),
            riskFactors: [
              '天气因素影响',
              '同期竞品活动分流',
              '交通拥堵风险',
            ].slice(0, randomInt(1, 3)),
          },
        };
      }
      return e;
    });

    set({ events: updatedEvents });
    return true;
  },

  confirmEvent: (eventId: string) => {
    const { events } = get();
    const updatedEvents = events.map(e => {
      if (e.id === eventId) {
        return { ...e, status: 'confirmed' as const };
      }
      return e;
    });
    set({ events: updatedEvents });
  },

  generateReport: (venueId: string, period: 'weekly' | 'monthly' | 'quarterly') => {
    const { reports } = get();
    const venueName = reports.find(r => r.venueId === venueId)?.venueName || '未知场馆';
    
    const days = period === 'weekly' ? 7 : period === 'monthly' ? 30 : 90;
    
    const newReport: HealthReport = {
      id: `report-${generateId()}`,
      venueId,
      venueName,
      period,
      startDate: formatDate(new Date(Date.now() - days * 86400000)),
      endDate: formatDate(new Date()),
      metrics: {
        avgAttendanceRate: random(0.4, 0.85),
        avgFaultRate: random(0.02, 0.06),
        avgEnergyIntensity: random(0.8, 2),
        avgSatisfaction: random(4, 4.8),
        totalEvents: randomInt(5, 30),
        totalRevenue: random(100000, 5000000),
        yoyAttendance: random(-0.1, 0.2),
        momAttendance: random(-0.05, 0.1),
        yoyEnergy: random(-0.15, 0.05),
        momEnergy: random(-0.1, 0.05),
        yoySatisfaction: random(-0.05, 0.1),
        momSatisfaction: random(-0.03, 0.05),
      },
      recommendations: [
        '建议增加周末赛事活动，提升上座率',
        '空调系统能效偏低，建议进行节能改造',
        '增加观众互动环节，提升满意度',
        '优化设备巡检周期，降低故障率',
      ].slice(0, randomInt(2, 4)),
      generatedAt: formatDate(new Date()),
    };

    set({ reports: [newReport, ...reports] });
    return newReport;
  },
}));
