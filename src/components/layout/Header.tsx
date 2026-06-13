import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Bell,
  User,
  LogOut,
  Settings,
  Wifi,
  WifiOff,
  Building2,
  Globe2,
  MapPin,
  ChevronsUpDown,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import { useAlertStore } from '@/store/useAlertStore';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import type { UserRole, Notification } from '@/types';

const roleLabels: Record<UserRole, { label: string; icon: React.ElementType }> = {
  headquarters: { label: '总部', icon: Globe2 },
  region: { label: '区域', icon: MapPin },
  venue: { label: '场馆', icon: Building2 },
};

const routeLabels: Record<string, string> = {
  '/dashboard': '运营看板',
  '/venues': '场馆管理',
  '/alerts': '预警中心',
  '/events': '赛事计划',
  '/reports': '健康报告',
  '/settings': '系统设置',
};

interface HeaderProps {
  sidebarCollapsed: boolean;
}

export default function Header({ sidebarCollapsed }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, switchRole } = useAuthStore();
  const { notifications, markNotificationRead, getUnreadCount } = useAlertStore();
  const { isLive } = useRealTimeData();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const roleSwitcherRef = useRef<HTMLDivElement>(null);

  const unreadCount = getUnreadCount();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (roleSwitcherRef.current && !roleSwitcherRef.current.contains(e.target as Node)) {
        setShowRoleSwitcher(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: Array<{ label: string; path: string }> = [];
    let currentPath = '';

    for (const segment of pathSegments) {
      currentPath += `/${segment}`;
      const label = routeLabels[currentPath] || segment;
      breadcrumbs.push({ label, path: currentPath });
    }

    return breadcrumbs;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNotificationClick = (notification: Notification) => {
    markNotificationRead(notification.id);
    if (notification.relatedId) {
      if (notification.type === 'alert') {
        navigate(`/alerts/${notification.relatedId}`);
      } else if (notification.type === 'report') {
        navigate(`/reports/${notification.relatedId}`);
      }
    }
    setShowNotifications(false);
  };

  const handleRoleSwitch = (role: string) => {
    switchRole(role);
    setShowRoleSwitcher(false);
  };

  const breadcrumbs = getBreadcrumbs();
  const availableRoles: UserRole[] = ['headquarters', 'region', 'venue'];

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-40 h-16 bg-background-dark/80 backdrop-blur-md',
        'border-b border-border transition-all duration-300',
        sidebarCollapsed ? 'left-[72px]' : 'left-[256px]'
      )}
    >
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-text-secondary hover:text-primary transition-colors"
          >
            首页
          </button>
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.path} className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-text-muted" />
              {index === breadcrumbs.length - 1 ? (
                <span className="text-text-primary font-medium">{crumb.label}</span>
              ) : (
                <button
                  onClick={() => navigate(crumb.path)}
                  className="text-text-secondary hover:text-primary transition-colors"
                >
                  {crumb.label}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative" ref={roleSwitcherRef}>
            <button
              onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg',
                'bg-background-light border border-border',
                'hover:border-primary/50 hover:bg-background-card transition-all duration-200'
              )}
            >
              {user && (() => {
                const RoleIcon = roleLabels[user.role].icon;
                return (
                  <>
                    <RoleIcon className="w-4 h-4 text-primary" />
                    <span className="text-sm text-text-primary">
                      {roleLabels[user.role].label}视角
                    </span>
                    <ChevronsUpDown className="w-4 h-4 text-text-muted" />
                  </>
                );
              })()}
            </button>

            <AnimatePresence>
              {showRoleSwitcher && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 py-2 rounded-lg bg-background-card border border-border shadow-glow z-50"
                >
                  {availableRoles.map((role) => {
                    const RoleIcon = roleLabels[role].icon;
                    const isActive = user?.role === role;
                    return (
                      <button
                        key={role}
                        onClick={() => handleRoleSwitch(role)}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-2.5 text-left',
                          'transition-all duration-200',
                          isActive
                            ? 'bg-primary/20 text-primary'
                            : 'text-text-secondary hover:bg-background-light hover:text-text-primary'
                        )}
                      >
                        <RoleIcon className="w-4 h-4" />
                        <span className="text-sm">{roleLabels[role].label}视角</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background-light border border-border">
            {isLive ? (
              <>
                <Wifi className="w-4 h-4 text-accent-success animate-pulse" />
                <span className="text-xs text-accent-success font-medium">实时连接</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-text-muted" />
                <span className="text-xs text-text-muted">离线</span>
              </>
            )}
          </div>

          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                'relative p-2.5 rounded-lg',
                'bg-background-light border border-border',
                'hover:border-primary/50 hover:bg-background-card transition-all duration-200'
              )}
            >
              <Bell className={cn(
                'w-5 h-5 transition-colors',
                unreadCount > 0 ? 'text-primary' : 'text-text-secondary'
              )} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent-danger text-white text-xs flex items-center justify-center font-medium animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-80 max-h-96 rounded-lg bg-background-card border border-border shadow-glow overflow-hidden z-50"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <h3 className="font-semibold text-text-primary">消息通知</h3>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="p-1 rounded hover:bg-background-light transition-colors"
                    >
                      <X className="w-4 h-4 text-text-muted" />
                    </button>
                  </div>

                  <div className="overflow-y-auto max-h-72">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-text-muted">
                        <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">暂无消息</p>
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={cn(
                            'px-4 py-3 border-b border-border cursor-pointer transition-all duration-200',
                            notification.read
                              ? 'hover:bg-background-light'
                              : 'bg-primary/5 hover:bg-primary/10'
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div className={cn(
                              'w-2 h-2 rounded-full mt-2 flex-shrink-0',
                              notification.read ? 'bg-text-muted' : 'bg-accent-danger'
                            )} />
                            <div className="flex-1 min-w-0">
                              <p className={cn(
                                'text-sm font-medium truncate',
                                notification.read ? 'text-text-secondary' : 'text-text-primary'
                              )}>
                                {notification.title}
                              </p>
                              <p className="text-xs text-text-muted mt-0.5 line-clamp-2">
                                {notification.message}
                              </p>
                              <p className="text-xs text-text-muted mt-1">
                                {notification.createdAt}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {notifications.length > 10 && (
                    <div className="px-4 py-2 border-t border-border">
                      <button
                        onClick={() => navigate('/alerts')}
                        className="w-full py-2 text-sm text-primary hover:text-primary-light transition-colors"
                      >
                        查看全部
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg',
                'bg-background-light border border-border',
                'hover:border-primary/50 hover:bg-background-card transition-all duration-200'
              )}
            >
              {user ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent-info flex items-center justify-center text-white text-sm font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-text-primary">{user.name}</p>
                    <p className="text-xs text-text-muted">
                      {roleLabels[user.role].label}管理员
                    </p>
                  </div>
                </>
              ) : (
                <User className="w-5 h-5 text-text-secondary" />
              )}
            </button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-56 py-2 rounded-lg bg-background-card border border-border shadow-glow z-50"
                >
                  {user && (
                    <div className="px-4 py-3 border-b border-border">
                      <p className="font-medium text-text-primary">{user.name}</p>
                      <p className="text-sm text-text-muted">{user.username}</p>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      navigate('/settings');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-text-secondary hover:bg-background-light hover:text-text-primary transition-all duration-200"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="text-sm">系统设置</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-accent-danger hover:bg-accent-danger/10 transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">退出登录</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
