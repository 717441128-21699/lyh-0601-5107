import { create } from 'zustand';
import type { Alert, ApprovalRecord, Notification } from '../types';
import { mockAlerts, mockNotifications } from '../services/mockData';
import { getAccessibleVenues, canApproveStep } from '../utils/permission';
import type { User } from '../types';
import { formatDateTime } from '../utils/dateUtils';

interface AlertState {
  alerts: Alert[];
  notifications: Notification[];
  loading: boolean;
  
  fetchAlerts: (user: User) => void;
  getAlertById: (id: string) => Alert | undefined;
  getAccessibleAlerts: (user: User) => Alert[];
  getPendingApprovals: (user: User) => Alert[];
  approveAlert: (alertId: string, user: User, comment: string) => boolean;
  rejectAlert: (alertId: string, user: User, comment: string) => boolean;
  resolveAlert: (alertId: string) => void;
  markNotificationRead: (id: string) => void;
  getUnreadCount: () => number;
  getAlertStats: (user: User) => { total: number; pending: number; critical: number; resolved: number };
}

const generateId = () => Math.random().toString(36).substring(2, 11);

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  notifications: [],
  loading: false,

  fetchAlerts: (user: User) => {
    set({ loading: true });
    
    const accessibleVenueIds = getAccessibleVenues(user, mockAlerts.map(a => ({ 
      id: a.venueId, 
      province: mockAlerts.find(ma => ma.venueId === a.venueId)?.venueName?.split('省')?.[0] || '' 
    })));
    
    const filteredAlerts = mockAlerts.filter(a => accessibleVenueIds.includes(a.venueId));
    
    set({
      alerts: filteredAlerts,
      notifications: mockNotifications,
      loading: false,
    });
  },

  getAlertById: (id: string) => {
    return get().alerts.find(a => a.id === id);
  },

  getAccessibleAlerts: (user: User) => {
    const { alerts } = get();
    const accessibleVenueIds = getAccessibleVenues(user, alerts.map(a => ({
      id: a.venueId,
      province: a.venueName.split('省')?.[0] || '',
    })));
    
    return alerts.filter(a => accessibleVenueIds.includes(a.venueId));
  },

  getPendingApprovals: (user: User) => {
    return get().alerts.filter(alert => {
      if (alert.status === 'resolved' || alert.status === 'rejected') return false;
      return canApproveStep(user, alert.currentStep);
    });
  },

  approveAlert: (alertId: string, user: User, comment: string) => {
    const { alerts } = get();
    const alert = alerts.find(a => a.id === alertId);
    
    if (!alert || !canApproveStep(user, alert.currentStep)) {
      return false;
    }

    const approvalRecord: ApprovalRecord = {
      id: generateId(),
      alertId,
      userId: user.id,
      userName: user.name,
      step: alert.currentStep,
      decision: 'approve',
      comment,
      createdAt: formatDateTime(new Date()),
    };

    const stepOrder = ['venue_confirm', 'region_review', 'headquarters_approve'];
    const currentStepIndex = stepOrder.indexOf(alert.currentStep);
    const isLastStep = currentStepIndex === stepOrder.length - 1;

    const updatedAlerts = alerts.map(a => {
      if (a.id === alertId) {
        return {
          ...a,
          approvalHistory: [...a.approvalHistory, approvalRecord],
          currentStep: isLastStep ? a.currentStep : stepOrder[currentStepIndex + 1] as any,
          status: isLastStep ? 'approved' : 
            (alert.currentStep === 'venue_confirm' ? 'confirmed' : 
             alert.currentStep === 'region_review' ? 'reviewed' : a.status),
        };
      }
      return a;
    });

    set({ alerts: updatedAlerts });
    return true;
  },

  rejectAlert: (alertId: string, user: User, comment: string) => {
    const { alerts } = get();
    const alert = alerts.find(a => a.id === alertId);
    
    if (!alert || !canApproveStep(user, alert.currentStep)) {
      return false;
    }

    const approvalRecord: ApprovalRecord = {
      id: generateId(),
      alertId,
      userId: user.id,
      userName: user.name,
      step: alert.currentStep,
      decision: 'reject',
      comment,
      createdAt: formatDateTime(new Date()),
    };

    const updatedAlerts = alerts.map(a => {
      if (a.id === alertId) {
        return {
          ...a,
          approvalHistory: [...a.approvalHistory, approvalRecord],
          status: 'rejected' as const,
        };
      }
      return a;
    });

    set({ alerts: updatedAlerts });
    return true;
  },

  resolveAlert: (alertId: string) => {
    const { alerts } = get();
    const updatedAlerts = alerts.map(a => {
      if (a.id === alertId) {
        return { ...a, status: 'resolved' as const };
      }
      return a;
    });
    set({ alerts: updatedAlerts });
  },

  markNotificationRead: (id: string) => {
    const { notifications } = get();
    const updated = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    set({ notifications: updated });
  },

  getUnreadCount: () => {
    return get().notifications.filter(n => !n.read).length;
  },

  getAlertStats: (user: User) => {
    const accessibleAlerts = get().getAccessibleAlerts(user);
    return {
      total: accessibleAlerts.length,
      pending: accessibleAlerts.filter(a => a.status === 'pending' || a.status === 'confirmed' || a.status === 'reviewed').length,
      critical: accessibleAlerts.filter(a => a.level === 1 && a.status !== 'resolved' && a.status !== 'rejected').length,
      resolved: accessibleAlerts.filter(a => a.status === 'resolved').length,
    };
  },
}));
