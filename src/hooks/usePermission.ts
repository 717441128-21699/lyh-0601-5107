import { useAuthStore } from '../store/useAuthStore';
import { canAccessRoute, canApproveStep, canViewVenue, hasPermission } from '../utils/permission';
import type { UserRole } from '../types';

export const usePermission = () => {
  const user = useAuthStore(state => state.user);

  const canAccess = (path: string): boolean => {
    if (!user) return false;
    return canAccessRoute(user, path);
  };

  const canApprove = (step: string): boolean => {
    if (!user) return false;
    return canApproveStep(user, step);
  };

  const canView = (venueId: string, venueRegion?: string): boolean => {
    if (!user) return false;
    return canViewVenue(user, venueId, venueRegion);
  };

  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false;
    return hasPermission(user.role, requiredRole);
  };

  const isHeadquarters = user?.role === 'headquarters';
  const isRegion = user?.role === 'region';
  const isVenue = user?.role === 'venue';

  return {
    user,
    canAccess,
    canApprove,
    canView,
    hasRole,
    isHeadquarters,
    isRegion,
    isVenue,
  };
};
