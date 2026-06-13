import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Clock, CheckCircle, AlertOctagon, ArrowRight, Bell } from 'lucide-react';
import { useAlertStore } from '@/store/useAlertStore';
import { useAuthStore } from '@/store/useAuthStore';
import { getAlertTypeLabel, getAlertLevelLabel, getAlertStatusLabel, truncateText } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Alert } from '@/types';

interface AlertOverviewProps {
  onViewAll?: () => void;
  onAlertClick?: (alert: Alert) => void;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  delay,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      className="bg-background-light rounded-lg p-4 relative overflow-hidden"
    >
      <div
        className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10 -mr-4 -mt-4"
        style={{ backgroundColor: color }}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-text-muted mb-1">{title}</p>
          <p className="text-2xl font-bold font-mono" style={{ color }}>
            {value}
          </p>
        </div>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20`, color }}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
    </motion.div>
  );
}

function AlertItem({ alert, index, onClick }: { alert: Alert; index: number; onClick?: () => void }) {
  const levelColors: Record<number, string> = {
    1: 'border-l-accent-danger bg-accent-danger/5',
    2: 'border-l-accent-warning bg-accent-warning/5',
    3: 'border-l-accent-info bg-accent-info/5',
  };

  const levelBadgeColors: Record<number, string> = {
    1: 'bg-accent-danger/20 text-accent-danger',
    2: 'bg-accent-warning/20 text-accent-warning',
    3: 'bg-accent-info/20 text-accent-info',
  };

  const statusColors: Record<string, string> = {
    pending: 'status-warning',
    confirmed: 'status-info',
    reviewed: 'status-info',
    approved: 'status-success',
    resolved: 'status-success',
    rejected: 'status-danger',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 + index * 0.08 }}
      onClick={onClick}
      className={cn(
        'p-3 rounded-lg border-l-2 cursor-pointer group transition-all duration-200 hover:shadow-glow',
        levelColors[alert.level]
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn('status-badge text-xs', levelBadgeColors[alert.level])}>
              {getAlertLevelLabel(alert.level)}
            </span>
            <span className="text-xs text-text-muted">
              {getAlertTypeLabel(alert.type)}
            </span>
          </div>
          <h4 className="text-sm font-medium text-text-primary truncate mb-1">
            {alert.venueName}
          </h4>
          <p className="text-xs text-text-muted line-clamp-1">
            {truncateText(alert.description, 40)}
          </p>
          <div className="flex items-center gap-3 mt-2 text-xs">
            <span className="flex items-center gap-1 text-text-muted">
              <Clock className="w-3 h-3" />
              {alert.triggeredAt}
            </span>
            <span className={cn('status-badge text-xs', statusColors[alert.status])}>
              {getAlertStatusLabel(alert.status)}
            </span>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all flex-shrink-0 mt-2" />
      </div>
    </motion.div>
  );
}

export default function AlertOverview({ onViewAll, onAlertClick }: AlertOverviewProps) {
  const user = useAuthStore(state => state.user);
  const { alerts, getAlertStats, getAccessibleAlerts } = useAlertStore();

  const stats = useMemo(() => {
    if (!user) return { total: 0, pending: 0, critical: 0, resolved: 0 };
    return getAlertStats(user);
  }, [user, getAlertStats]);

  const latestAlerts = useMemo(() => {
    if (!user) return [];
    return getAccessibleAlerts(user)
      .sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime())
      .slice(0, 5);
  }, [user, getAccessibleAlerts]);

  const statCards = [
    { title: '预警总数', value: stats.total, icon: Bell, color: '#06B6D4' },
    { title: '待处理', value: stats.pending, icon: Clock, color: '#F59E0B' },
    { title: '一级预警', value: stats.critical, icon: AlertOctagon, color: '#EF4444' },
    { title: '已解决', value: stats.resolved, icon: CheckCircle, color: '#10B981' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card p-6 col-span-1"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">
          <AlertTriangle className="w-5 h-5 text-accent-danger" />
          预警概览
        </h3>
        <button
          onClick={onViewAll}
          className="text-sm text-primary hover:text-primary-light transition-colors flex items-center gap-1"
        >
          预警中心
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {statCards.map((card, index) => (
          <StatCard
            key={card.title}
            {...card}
            delay={0.1 + index * 0.08}
          />
        ))}
      </div>

      <div className="text-sm font-medium text-text-primary mb-3 flex items-center gap-2">
        <Bell className="w-4 h-4 text-primary" />
        最新预警
      </div>

      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
        {latestAlerts.map((alert, index) => (
          <AlertItem
            key={alert.id}
            alert={alert}
            index={index}
            onClick={() => onAlertClick?.(alert)}
          />
        ))}
        {latestAlerts.length === 0 && (
          <div className="text-center text-text-muted py-8">
            <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>暂无预警信息</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
