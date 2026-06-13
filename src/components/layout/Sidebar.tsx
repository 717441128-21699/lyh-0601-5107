import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Building2,
  AlertTriangle,
  Calendar,
  FileBarChart,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/usePermission';
import { useAlertStore } from '@/store/useAlertStore';

interface MenuItem {
  path: string;
  label: string;
  icon: React.ElementType;
  roles: Array<'headquarters' | 'region' | 'venue'>;
  badgeKey?: string;
}

const menuItems: MenuItem[] = [
  {
    path: '/dashboard',
    label: '运营看板',
    icon: LayoutDashboard,
    roles: ['headquarters', 'region', 'venue'],
  },
  {
    path: '/venues',
    label: '场馆管理',
    icon: Building2,
    roles: ['headquarters', 'region'],
  },
  {
    path: '/alerts',
    label: '预警中心',
    icon: AlertTriangle,
    roles: ['headquarters', 'region', 'venue'],
    badgeKey: 'alerts',
  },
  {
    path: '/events',
    label: '赛事计划',
    icon: Calendar,
    roles: ['headquarters', 'region'],
  },
  {
    path: '/reports',
    label: '健康报告',
    icon: FileBarChart,
    roles: ['headquarters', 'region', 'venue'],
  },
  {
    path: '/settings',
    label: '系统设置',
    icon: Settings,
    roles: ['headquarters'],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = usePermission();
  const unreadCount = useAlertStore(state => state.getUnreadCount());
  const alertStats = useAlertStore(state => user ? state.getAlertStats(user) : null);

  const visibleItems = menuItems.filter(item =>
    user ? item.roles.includes(user.role) : false
  );

  const getBadgeCount = (item: MenuItem) => {
    if (item.badgeKey === 'alerts' && alertStats) {
      return alertStats.pending;
    }
    return 0;
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      className={cn(
        'relative flex flex-col bg-background-dark border-r border-border h-screen',
        'transition-all duration-300 ease-in-out'
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-border">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-glow">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gradient">场馆智管</h1>
                <p className="text-xs text-text-muted">Venue Intelligence</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {collapsed && (
          <div className="w-10 h-10 mx-auto rounded-lg bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-glow">
            <Activity className="w-6 h-6 text-white" />
          </div>
        )}

        <button
          onClick={onToggle}
          className={cn(
            'absolute -right-3 top-14 w-6 h-6 rounded-full bg-background-light',
            'border border-border flex items-center justify-center',
            'hover:bg-primary hover:text-white transition-all duration-200',
            'text-text-secondary shadow-lg z-10',
            collapsed && 'left-1/2 -translate-x-1/2'
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
          const badgeCount = getBadgeCount(item);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-lg',
                'transition-all duration-200 group',
                isActive
                  ? 'bg-primary/20 text-primary border border-primary/30 shadow-glow'
                  : 'text-text-secondary hover:bg-background-light hover:text-text-primary border border-transparent'
              )}
            >
              <div className="relative">
                <Icon className={cn(
                  'w-5 h-5 flex-shrink-0 transition-transform duration-200',
                  isActive && 'text-primary'
                )} />
                {badgeCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent-danger text-white text-xs flex items-center justify-center font-medium animate-pulse">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </div>

              <AnimatePresence mode="wait">
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className={cn(
                      'text-sm font-medium whitespace-nowrap',
                      isActive && 'text-primary'
                    )}
                    style={{ animationDelay: `${index * 20}ms` }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full"
                />
              )}

              {collapsed && (
                <div className="absolute left-full ml-2 px-3 py-2 rounded-lg bg-background-light border border-border text-sm text-text-primary whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50">
                  {item.label}
                  {badgeCount > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 rounded-full bg-accent-danger text-white text-xs">
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <AnimatePresence>
        {!collapsed && user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="p-4 border-t border-border"
          >
            <div className="glass-card p-3 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent-info flex items-center justify-center text-white font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{user.name}</p>
                  <p className="text-xs text-text-muted">
                    {user.role === 'headquarters' ? '总部管理员' : user.role === 'region' ? '区域管理员' : '场馆管理员'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 pointer-events-none bg-grid opacity-20" />
    </motion.aside>
  );
}
