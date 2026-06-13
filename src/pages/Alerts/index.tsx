import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Search,
  ChevronDown,
  ArrowUpRight,
  Calendar,
  CheckSquare,
  Square,
  Trash2,
  RefreshCw,
  Bell,
} from 'lucide-react';
import { useAlertStore } from '@/store/useAlertStore';
import { useAuthStore } from '@/store/useAuthStore';
import StatCard from '@/components/common/StatCard';
import Empty from '@/components/Empty';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { cn } from '@/lib/utils';
import {
  getAlertTypeLabel,
  getAlertLevelLabel,
  getAlertStatusLabel,
  truncateText,
} from '@/utils/formatters';
import type { Alert, AlertLevel, AlertType, AlertStatus } from '@/types';

const levelColors: Record<AlertLevel, { bg: string; text: string; border: string; glow: string }> = {
  1: {
    bg: 'bg-accent-danger/20',
    text: 'text-accent-danger',
    border: 'border-accent-danger/50',
    glow: 'shadow-[0_0_20px_rgba(239,68,68,0.4)]',
  },
  2: {
    bg: 'bg-accent-warning/20',
    text: 'text-accent-warning',
    border: 'border-accent-warning/50',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.4)]',
  },
  3: {
    bg: 'bg-accent-info/20',
    text: 'text-accent-info',
    border: 'border-accent-info/50',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.4)]',
  },
};

const statusColors: Record<string, string> = {
  pending: 'status-danger',
  confirmed: 'status-warning',
  reviewed: 'status-info',
  approved: 'status-success',
  rejected: 'status-danger',
  resolved: 'status-success',
};

export default function AlertsList() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const {
    alerts,
    loading,
    fetchAlerts,
    getAccessibleAlerts,
    getAlertStats,
    resolveAlert,
  } = useAlertStore();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    level: '' as AlertLevel | '',
    type: '' as AlertType | '',
    status: '' as AlertStatus | '',
    timeRange: '7d' as string,
    keyword: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      fetchAlerts(user);
    }
  }, [user, fetchAlerts]);

  const accessibleAlerts = useMemo(() => {
    if (!user) return [];
    return getAccessibleAlerts(user);
  }, [user, getAccessibleAlerts, alerts]);

  const stats = useMemo(() => {
    if (!user) return { total: 0, pending: 0, critical: 0, resolved: 0 };
    return getAlertStats(user);
  }, [user, getAlertStats, alerts]);

  const filteredAlerts = useMemo(() => {
    return accessibleAlerts.filter((alert) => {
      if (filters.level && alert.level !== filters.level) return false;
      if (filters.type && alert.type !== filters.type) return false;
      if (filters.status && alert.status !== filters.status) return false;
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase();
        if (
          !alert.venueName.toLowerCase().includes(keyword) &&
          !alert.description.toLowerCase().includes(keyword)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [accessibleAlerts, filters]);

  const handleSelectAll = () => {
    if (selectedIds.length === filteredAlerts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredAlerts.map((a) => a.id));
    }
  };

  const handleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBatchResolve = async () => {
    if (!window.confirm(`确定要将选中的 ${selectedIds.length} 条预警标记为已解决吗？`)) {
      return;
    }
    selectedIds.forEach((id) => resolveAlert(id));
    setSelectedIds([]);
    showNotification('success', `已成功将 ${selectedIds.length} 条预警标记为已解决`);
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRowClick = (alert: Alert) => {
    navigate(`/alerts/${alert.id}`);
  };

  const isPendingUnread = (alert: Alert) => {
    return alert.status === 'pending' && alert.level === 1;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  };

  if (loading) {
    return (
      <div className="page-container min-h-screen bg-grid flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={cn(
              'fixed top-6 left-1/2 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center gap-2',
              notification.type === 'success'
                ? 'bg-accent-success/90 text-white'
                : 'bg-accent-danger/90 text-white'
            )}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6 relative z-10"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gradient">预警中心</h1>
            {stats.pending > 0 && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-accent-danger/20 text-accent-danger">
                <span className="w-2 h-2 rounded-full bg-accent-danger animate-ping absolute" />
                <span className="w-2 h-2 rounded-full bg-accent-danger relative" />
                {stats.pending} 条待处理
              </span>
            )}
          </div>
          <p className="text-text-secondary text-sm">
            管理和处理场馆运营预警信息，保障场馆正常运营
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (user) fetchAlerts(user);
              showNotification('success', '数据已刷新');
            }}
            className="btn-secondary text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 relative z-10"
      >
        <StatCard
          title="预警总数"
          value={stats.total}
          icon={AlertTriangle}
          gradient="cyan"
        />
        <StatCard
          title="待处理"
          value={stats.pending}
          icon={Clock}
          gradient="orange"
        />
        <StatCard
          title="一级预警"
          value={stats.critical}
          icon={AlertCircle}
          gradient="purple"
        />
        <StatCard
          title="已解决"
          value={stats.resolved}
          icon={CheckCircle}
          gradient="green"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4 mb-6 relative z-10"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                placeholder="搜索场馆名称或预警描述..."
                value={filters.keyword}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, keyword: e.target.value }))
                }
                className="input-field pl-10"
              />
            </div>
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'btn-secondary text-sm',
              showFilters && 'border-primary bg-primary/10'
            )}
          >
            <Filter className="w-4 h-4" />
            筛选
            <ChevronDown
              className={cn('w-4 h-4 transition-transform', showFilters && 'rotate-180')}
            />
          </button>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-text-secondary">
                已选择 {selectedIds.length} 条
              </span>
              <button onClick={handleBatchResolve} className="btn-primary text-sm">
                <CheckCircle className="w-4 h-4" />
                批量标记已解决
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="btn-secondary text-sm"
              >
                <Trash2 className="w-4 h-4" />
                取消选择
              </button>
            </div>
          )}
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-4 pt-4 mt-4 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary whitespace-nowrap">
                    预警级别:
                  </span>
                  <select
                    value={filters.level}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        level: (e.target.value as unknown as AlertLevel) || '',
                      }))
                    }
                    className="input-field text-sm py-1.5"
                  >
                    <option value="">全部</option>
                    <option value={1}>一级预警</option>
                    <option value={2}>二级预警</option>
                    <option value={3}>三级预警</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary whitespace-nowrap">
                    预警类型:
                  </span>
                  <select
                    value={filters.type}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        type: (e.target.value as AlertType) || '',
                      }))
                    }
                    className="input-field text-sm py-1.5"
                  >
                    <option value="">全部</option>
                    <option value="attendance">上座率预警</option>
                    <option value="fault">设备故障预警</option>
                    <option value="energy">能耗异常预警</option>
                    <option value="safety">安全预警</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary whitespace-nowrap">
                    处理状态:
                  </span>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        status: (e.target.value as AlertStatus) || '',
                      }))
                    }
                    className="input-field text-sm py-1.5"
                  >
                    <option value="">全部</option>
                    <option value="pending">待确认</option>
                    <option value="confirmed">已确认</option>
                    <option value="reviewed">已复核</option>
                    <option value="approved">已批准</option>
                    <option value="rejected">已驳回</option>
                    <option value="resolved">已解决</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-text-muted" />
                  <span className="text-sm text-text-secondary whitespace-nowrap">
                    时间范围:
                  </span>
                  <select
                    value={filters.timeRange}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, timeRange: e.target.value }))
                    }
                    className="input-field text-sm py-1.5"
                  >
                    <option value="1d">今天</option>
                    <option value="7d">最近7天</option>
                    <option value="30d">最近30天</option>
                    <option value="90d">最近90天</option>
                  </select>
                </div>

                <button
                  onClick={() =>
                    setFilters({
                      level: '',
                      type: '',
                      status: '',
                      timeRange: '7d',
                      keyword: '',
                    })
                  }
                  className="btn-secondary text-sm ml-auto"
                >
                  重置筛选
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="glass-card overflow-hidden relative z-10"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-background-light/50 border-b border-border/50">
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={handleSelectAll}
                    className="text-text-muted hover:text-text-primary transition-colors"
                  >
                    {selectedIds.length === filteredAlerts.length &&
                    filteredAlerts.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-primary" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  预警级别
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  类型
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  场馆名称
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  描述
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  触发时间
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12">
                    <Empty message="暂无符合条件的预警数据" />
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => (
                  <motion.tr
                    key={alert.id}
                    variants={rowVariants}
                    className={cn(
                      'border-b border-border/30 hover:bg-background-light/30 transition-colors cursor-pointer group',
                      isPendingUnread(alert) && 'animate-pulse bg-accent-danger/5'
                    )}
                    onClick={() => handleRowClick(alert)}
                  >
                    <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleSelect(alert.id)}
                        className="text-text-muted hover:text-text-primary transition-colors"
                      >
                        {selectedIds.includes(alert.id) ? (
                          <CheckSquare className="w-5 h-5 text-primary" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border',
                          levelColors[alert.level].bg,
                          levelColors[alert.level].text,
                          levelColors[alert.level].border,
                          isPendingUnread(alert) && levelColors[alert.level].glow
                        )}
                      >
                        <AlertTriangle
                          className={cn(
                            'w-3.5 h-3.5',
                            isPendingUnread(alert) && 'animate-bounce'
                          )}
                        />
                        {getAlertLevelLabel(alert.level)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-text-primary">
                        {getAlertTypeLabel(alert.type)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-text-primary font-medium">
                        {alert.venueName}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className="text-sm text-text-secondary"
                        title={alert.description}
                      >
                        {truncateText(alert.description, 40)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-text-muted font-mono">
                        {alert.triggeredAt}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={statusColors[alert.status] || 'status-info'}>
                        {getAlertStatusLabel(alert.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="text-primary hover:text-primary-light transition-colors flex items-center gap-1 text-sm font-medium opacity-0 group-hover:opacity-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(alert);
                          }}
                        >
                          查看详情
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredAlerts.length > 0 && (
          <div className="px-4 py-3 border-t border-border/50 flex items-center justify-between bg-background-light/30">
            <span className="text-sm text-text-muted">
              共 {filteredAlerts.length} 条记录
            </span>
            <div className="flex items-center gap-2">
              <button className="btn-secondary text-sm py-1.5 px-3" disabled>
                上一页
              </button>
              <span className="text-sm text-text-primary px-3">第 1 页</span>
              <button className="btn-secondary text-sm py-1.5 px-3" disabled>
                下一页
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
