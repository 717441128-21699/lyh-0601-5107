import type { User, UserRole } from '../types';

const roleHierarchy: Record<UserRole, number> = {
  venue: 1,
  region: 2,
  headquarters: 3,
};

export const hasPermission = (userRole: UserRole, requiredRole: UserRole): boolean => {
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

export const canViewVenue = (user: User, venueId: string, venueRegion?: string): boolean => {
  if (user.role === 'headquarters') return true;
  if (user.role === 'region') return user.region === venueRegion;
  return user.venueId === venueId;
};

export const canApproveStep = (user: User, step: string): boolean => {
  const stepRoleMap: Record<string, UserRole> = {
    venue_confirm: 'venue',
    region_review: 'region',
    headquarters_approve: 'headquarters',
  };
  return user.role === stepRoleMap[step];
};

export const getAccessibleVenues = (user: User, allVenues: Array<{ id: string; province: string }>): string[] => {
  if (user.role === 'headquarters') {
    return allVenues.map(v => v.id);
  }
  if (user.role === 'region') {
    return allVenues.filter(v => v.province === user.region).map(v => v.id);
  }
  return user.venueId ? [user.venueId] : [];
};

export const getRoutePermission = (path: string): UserRole[] => {
  const routePermissions: Record<string, UserRole[]> = {
    '/dashboard': ['headquarters', 'region', 'venue'],
    '/venues': ['headquarters', 'region'],
    '/venues/:id': ['headquarters', 'region', 'venue'],
    '/alerts': ['headquarters', 'region', 'venue'],
    '/alerts/:id': ['headquarters', 'region', 'venue'],
    '/events': ['headquarters', 'region'],
    '/reports': ['headquarters', 'region', 'venue'],
    '/reports/:id': ['headquarters', 'region', 'venue'],
    '/settings': ['headquarters'],
    '/settings/users': ['headquarters'],
  };
  return routePermissions[path] || ['headquarters'];
};

export const canAccessRoute = (user: User, path: string): boolean => {
  const allowedRoles = getRoutePermission(path);
  return allowedRoles.includes(user.role);
};

export const getVisibleFeatures = (user: User): string[] => {
  const features: string[] = ['dashboard', 'alerts', 'reports'];
  
  if (user.role === 'headquarters' || user.role === 'region') {
    features.push('venues', 'events', 'settings');
  }
  
  return features;
};
