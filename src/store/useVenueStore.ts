import { create } from 'zustand';
import type { 
  Venue, 
  RealTimeMetrics, 
  HistoricalMetrics, 
  ProvinceSummary,
  EnergyRankingItem,
  EnergyDistribution,
  FeedbackData,
} from '../types';
import {
  mockVenues,
  mockProvinceSummaries,
  mockEnergyRankings,
  generateRealTimeMetrics,
  generateHistoricalMetrics,
  generateEnergyDistribution,
  generateFeedbackData,
  generateHourlyData,
} from '../services/mockData';
import { getAccessibleVenues } from '../utils/permission';
import type { User } from '../types';

interface VenueState {
  venues: Venue[];
  realTimeMetrics: Map<string, RealTimeMetrics>;
  historicalMetrics: Map<string, HistoricalMetrics[]>;
  provinceSummaries: ProvinceSummary[];
  energyRankings: EnergyRankingItem[];
  selectedVenueId: string | null;
  loading: boolean;
  
  fetchVenues: (user: User) => void;
  setSelectedVenue: (id: string | null) => void;
  getVenueById: (id: string) => Venue | undefined;
  getRealTimeMetrics: (venueId: string) => RealTimeMetrics | undefined;
  getHistoricalMetrics: (venueId: string) => HistoricalMetrics[];
  getEnergyDistribution: () => EnergyDistribution[];
  getFeedbackData: (venueId: string) => FeedbackData[];
  getHourlyData: (venueId: string) => Array<{ time: string; attendance: number; energy: number }>;
  updateRealTimeData: () => void;
  getFilteredVenues: (filters: { province?: string; type?: string; status?: string }) => Venue[];
}

export const useVenueStore = create<VenueState>((set, get) => ({
  venues: [],
  realTimeMetrics: new Map(),
  historicalMetrics: new Map(),
  provinceSummaries: [],
  energyRankings: [],
  selectedVenueId: null,
  loading: false,

  fetchVenues: (user: User) => {
    set({ loading: true });
    
    const accessibleIds = getAccessibleVenues(user, mockVenues);
    const filteredVenues = mockVenues.filter(v => accessibleIds.includes(v.id));
    
    const realTimeMap = new Map<string, RealTimeMetrics>();
    const historicalMap = new Map<string, HistoricalMetrics[]>();
    
    filteredVenues.forEach(venue => {
      realTimeMap.set(venue.id, generateRealTimeMetrics(venue.id));
      historicalMap.set(venue.id, generateHistoricalMetrics(venue.id, 30));
    });
    
    set({
      venues: filteredVenues,
      realTimeMetrics: realTimeMap,
      historicalMetrics: historicalMap,
      provinceSummaries: mockProvinceSummaries,
      energyRankings: mockEnergyRankings,
      loading: false,
    });
  },

  setSelectedVenue: (id: string | null) => {
    set({ selectedVenueId: id });
  },

  getVenueById: (id: string) => {
    return get().venues.find(v => v.id === id);
  },

  getRealTimeMetrics: (venueId: string) => {
    return get().realTimeMetrics.get(venueId);
  },

  getHistoricalMetrics: (venueId: string) => {
    return get().historicalMetrics.get(venueId) || [];
  },

  getEnergyDistribution: () => {
    return generateEnergyDistribution();
  },

  getFeedbackData: (venueId: string) => {
    return generateFeedbackData(venueId, 20);
  },

  getHourlyData: (venueId: string) => {
    return generateHourlyData(venueId);
  },

  updateRealTimeData: () => {
    const { venues, realTimeMetrics } = get();
    const newMetrics = new Map(realTimeMetrics);
    
    venues.forEach(venue => {
      const current = newMetrics.get(venue.id);
      if (current) {
        const newData = generateRealTimeMetrics(venue.id);
        const smoothed: RealTimeMetrics = {
          ...newData,
          attendanceRate: current.attendanceRate * 0.7 + newData.attendanceRate * 0.3,
          faultRate: current.faultRate * 0.8 + newData.faultRate * 0.2,
          energyIntensity: current.energyIntensity * 0.75 + newData.energyIntensity * 0.25,
          satisfactionScore: current.satisfactionScore * 0.9 + newData.satisfactionScore * 0.1,
        };
        newMetrics.set(venue.id, smoothed);
      }
    });
    
    set({ realTimeMetrics: newMetrics });
  },

  getFilteredVenues: ({ province, type, status }) => {
    let filtered = [...get().venues];
    
    if (province && province !== 'all') {
      filtered = filtered.filter(v => v.province === province);
    }
    if (type && type !== 'all') {
      filtered = filtered.filter(v => v.type === type);
    }
    if (status && status !== 'all') {
      filtered = filtered.filter(v => v.status === status);
    }
    
    return filtered;
  },
}));
