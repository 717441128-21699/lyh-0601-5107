import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, RefreshCw, Settings, Activity, Radio } from 'lucide-react';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import { useAuthStore } from '@/store/useAuthStore';
import { useAlertStore } from '@/store/useAlertStore';
import HeatMap from './components/HeatMap';
import MetricCards from './components/MetricCards';
import EnergyRanking from './components/EnergyRanking';
import AlertOverview from './components/AlertOverview';
import { cn } from '@/lib/utils';
import type { Venue, Alert } from '@/types';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { fetchAlerts } = useAlertStore();
  const { isLive } = useRealTimeData(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    if (user) {
      fetchAlerts(user);
    }
  }, [user, fetchAlerts]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleVenueClick = (venue: Venue) => {
    console.log('Navigate to venue:', venue);
  };

  const handleAlertClick = (alert: Alert) => {
    console.log('Navigate to alert:', alert);
  };

  const handleViewAllAlerts = () => {
    console.log('Navigate to alerts center');
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6 relative z-10"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <LayoutDashboard className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gradient">运营监控看板</h1>
            <span className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
              isLive
                ? 'bg-accent-success/20 text-accent-success'
                : 'bg-text-muted/20 text-text-muted'
            )}>
              <Radio className={cn('w-3 h-3', isLive && 'animate-pulse')} />
              {isLive ? '实时连接' : '连接中断'}
            </span>
          </div>
          <p className="text-text-secondary text-sm">
            实时监控全国场馆运营状态 · {formatDateTime(currentTime)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            刷新数据
          </button>
          <button
            onClick={() => console.log('Settings')}
            className="btn-secondary text-sm"
          >
            <Settings className="w-4 h-4" />
            配置
          </button>
        </div>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6 relative z-10"
      >
        <MetricCards />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <HeatMap onVenueClick={handleVenueClick} />
          
          <div className="space-y-6">
            <EnergyRanking onVenueClick={handleVenueClick} />
            <AlertOverview
              onViewAll={handleViewAllAlerts}
              onAlertClick={handleAlertClick}
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="glass-card p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-sm text-text-secondary">
              数据每 5 秒自动刷新 · 系统运行正常
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-text-muted">
            <span>在线场馆: 30/30</span>
            <span>今日告警: 8</span>
            <span>待处理: 3</span>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {isLive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <div className="glass-card p-3 flex items-center gap-2 shadow-glow-lg">
              <div className="w-2 h-2 rounded-full bg-accent-success animate-ping absolute" />
              <div className="w-2 h-2 rounded-full bg-accent-success relative" />
              <span className="text-xs text-text-secondary">实时数据流</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
