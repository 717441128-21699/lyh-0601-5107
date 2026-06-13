import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  Building2,
  ArrowLeft,
  MapPin,
  Users,
  Maximize2,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Calendar,
  BarChart3,
  PieChart,
  Cpu,
  MessageSquare,
  Star,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  XCircle,
  Zap,
  Thermometer,
  Radio,
} from 'lucide-react';
import { useVenueStore } from '@/store/useVenueStore';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermission } from '@/hooks/usePermission';
import { useChartTheme } from '@/hooks/useChartTheme';
import { useRealTimeData } from '@/hooks/useRealTimeData';
import { cn } from '@/lib/utils';
import {
  formatNumber,
  formatPercent,
  formatTrend,
  getVenueTypeLabel,
  getStatusColor,
} from '@/utils/formatters';
import StatCard from '@/components/common/StatCard';
import type { VenueStatus, TabType, HistoricalMetrics, FeedbackData, EnergyDistribution } from '@/types';

type DetailTab = 'traffic' | 'energy' | 'equipment' | 'satisfaction';
type TimeGranularity = 'hourly' | 'daily' | 'monthly';

const tabOptions: Array<{ value: DetailTab; label: string; icon: React.ElementType }> = [
  { value: 'traffic', label: '人流量趋势', icon: TrendingUp },
  { value: 'energy', label: '能耗分布', icon: PieChart },
  { value: 'equipment', label: '设备状态', icon: Cpu },
  { value: 'satisfaction', label: '满意度分析', icon: MessageSquare },
];

const timeOptions: Array<{ value: TimeGranularity; label: string }> = [
  { value: 'hourly', label: '分时' },
  { value: 'daily', label: '分日' },
  { value: 'monthly', label: '分月' },
];

const wordCloudWords = [
  { text: '音响效果好', size: 35, color: '#06B6D4' },
  { text: '座椅舒适', size: 30, color: '#10B981' },
  { text: '交通便利', size: 28, color: '#F59E0B' },
  { text: '卫生干净', size: 26, color: '#8B5CF6' },
  { text: '服务热情', size: 24, color: '#EC4899' },
  { text: '停车方便', size: 22, color: '#3B82F6' },
  { text: '氛围热烈', size: 20, color: '#06B6D4' },
  { text: '设施完善', size: 18, color: '#10B981' },
  { text: '餐饮丰富', size: 16, color: '#F59E0B' },
  { text: '视野开阔', size: 22, color: '#8B5CF6' },
  { text: '性价比高', size: 20, color: '#EC4899' },
  { text: '安保到位', size: 18, color: '#3B82F6' },
];

export default function VenueDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { canView } = usePermission();
  const { chartTheme, getLineChartOption, getPieChartOption, getBarChartOption } = useChartTheme();
  const { isLive } = useRealTimeData(true);

  const {
    getVenueById,
    getRealTimeMetrics,
    getHistoricalMetrics,
    getEnergyDistribution,
    getFeedbackData,
    getHourlyData,
    fetchVenues,
  } = useVenueStore();

  const [activeTab, setActiveTab] = useState<DetailTab>('traffic');
  const [timeGranularity, setTimeGranularity] = useState<TimeGranularity>('hourly');

  useEffect(() => {
    if (user) {
      fetchVenues(user);
    }
  }, [user, fetchVenues]);

  const venue = useMemo(() => (id ? getVenueById(id) : undefined), [id, getVenueById]);
  const realTimeMetrics = useMemo(() => (id ? getRealTimeMetrics(id) : undefined), [id, getRealTimeMetrics]);
  const historicalMetrics = useMemo(() => (id ? getHistoricalMetrics(id) : []), [id, getHistoricalMetrics]);
  const energyDistribution = useMemo(() => getEnergyDistribution(), [getEnergyDistribution]);
  const feedbackData = useMemo(() => (id ? getFeedbackData(id) : []), [id, getFeedbackData]);
  const hourlyData = useMemo(() => (id ? getHourlyData(id) : []), [id, getHourlyData]);

  useEffect(() => {
    if (venue && user && !canView(venue.id, venue.province)) {
      navigate('/venues');
    }
  }, [venue, user, canView, navigate]);

  const getStatusBadgeClass = (status: VenueStatus) => {
    switch (status) {
      case 'normal':
        return 'status-success';
      case 'warning':
        return 'status-warning';
      case 'maintenance':
        return 'status-danger';
      default:
        return 'status-info';
    }
  };

  const getStatusLabel = (status: VenueStatus) => {
    switch (status) {
      case 'normal':
        return '正常';
      case 'warning':
        return '告警';
      case 'maintenance':
        return '维护中';
      default:
        return status;
    }
  };

  const trafficChartOption = useMemo(() => {
    let xData: string[];
    let attendanceData: number[];
    let energyData: number[];

    if (timeGranularity === 'hourly') {
      xData = hourlyData.map(d => `${d.time}:00`);
      attendanceData = hourlyData.map(d => d.attendance * 100);
      energyData = hourlyData.map(d => d.energy * 100);
    } else if (timeGranularity === 'daily') {
      xData = historicalMetrics.slice(-14).map(d => d.date.slice(5));
      attendanceData = historicalMetrics.slice(-14).map(d => d.attendanceRate * 100);
      energyData = historicalMetrics.slice(-14).map(d => d.totalEnergy / 100);
    } else {
      const monthlyData: Record<string, { attendance: number; energy: number; count: number }> = {};
      historicalMetrics.forEach(d => {
        const month = d.date.slice(0, 7);
        if (!monthlyData[month]) {
          monthlyData[month] = { attendance: 0, energy: 0, count: 0 };
        }
        monthlyData[month].attendance += d.attendanceRate;
        monthlyData[month].energy += d.totalEnergy;
        monthlyData[month].count += 1;
      });
      xData = Object.keys(monthlyData);
      attendanceData = Object.values(monthlyData).map(d => (d.attendance / d.count) * 100);
      energyData = Object.values(monthlyData).map(d => d.energy / d.count / 100);
    }

    return {
      ...chartTheme,
      title: {
        ...chartTheme.title,
        text: '人流量 & 能耗趋势',
        left: 0,
      },
      tooltip: {
        ...chartTheme.tooltip,
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
        },
      },
      legend: {
        ...chartTheme.legend,
        top: 0,
        right: 0,
      },
      grid: {
        ...chartTheme.grid,
        top: '18%',
      },
      xAxis: {
        ...chartTheme.xAxis,
        type: 'category',
        data: xData,
        boundaryGap: false,
      },
      yAxis: [
        {
          ...chartTheme.yAxis,
          type: 'value',
          name: '上座率 (%)',
          position: 'left',
          axisLabel: {
            ...chartTheme.yAxis.axisLabel,
            formatter: '{value}%',
          },
        },
        {
          ...chartTheme.yAxis,
          type: 'value',
          name: '能耗 (百kWh)',
          position: 'right',
          axisLabel: {
            ...chartTheme.yAxis.axisLabel,
            formatter: '{value}',
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series: [
        {
          name: '上座率',
          type: 'line',
          data: attendanceData,
          yAxisIndex: 0,
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            width: 3,
            color: '#06B6D4',
          },
          itemStyle: {
            color: '#06B6D4',
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(6, 182, 212, 0.3)' },
                { offset: 1, color: 'rgba(6, 182, 212, 0.02)' },
              ],
            },
          },
        },
        {
          name: '能耗',
          type: 'line',
          data: energyData,
          yAxisIndex: 1,
          smooth: true,
          symbol: 'diamond',
          symbolSize: 6,
          lineStyle: {
            width: 3,
            color: '#F59E0B',
          },
          itemStyle: {
            color: '#F59E0B',
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245, 158, 11, 0.25)' },
                { offset: 1, color: 'rgba(245, 158, 11, 0.02)' },
              ],
            },
          },
        },
      ],
    };
  }, [chartTheme, timeGranularity, hourlyData, historicalMetrics]);

  const energyPieOption = useMemo(() => {
    return getPieChartOption('各系统能耗占比', energyDistribution.map(d => ({
      name: d.systemType,
      value: d.percentage,
    })));
  }, [getPieChartOption, energyDistribution]);

  const energyBarOption = useMemo(() => {
    const xData = historicalMetrics.slice(-14).map(d => d.date.slice(5));
    const data = historicalMetrics.slice(-14).map(d => d.energyIntensity);

    return getBarChartOption('能耗强度趋势', xData, [
      {
        name: '能耗强度',
        data,
        color: '#F59E0B',
      },
    ]);
  }, [getBarChartOption, historicalMetrics]);

  const satisfactionBarOption = useMemo(() => {
    const scoreDistribution = [0, 0, 0, 0, 0];
    feedbackData.forEach(f => {
      const score = Math.round(f.score) - 1;
      if (score >= 0 && score < 5) {
        scoreDistribution[score]++;
      }
    });

    return {
      ...getBarChartOption('评分分布', ['1星', '2星', '3星', '4星', '5星'], [
        {
          name: '评价数量',
          data: scoreDistribution,
          color: '#8B5CF6',
        },
      ]),
      tooltip: {
        ...chartTheme.tooltip,
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
    };
  }, [getBarChartOption, feedbackData, chartTheme]);

  const equipmentStats = useMemo(() => {
    const latest = historicalMetrics[historicalMetrics.length - 1];
    if (!latest) {
      return { onlineRate: 0, faultCount: 0, healthScore: 0, totalDevices: 0, faultDevices: 0 };
    }

    const onlineRate = ((latest.totalDevices - latest.faultDevices) / latest.totalDevices) * 100;
    const faultCount = latest.faultDevices;
    const healthScore = (1 - latest.faultRate) * 100;

    return {
      onlineRate,
      faultCount,
      healthScore,
      totalDevices: latest.totalDevices,
      faultDevices: latest.faultDevices,
    };
  }, [historicalMetrics]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  if (!venue) {
    return (
      <div className="page-container min-h-screen bg-grid flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-secondary">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 relative z-10"
      >
        <button
          onClick={() => navigate('/venues')}
          className="flex items-center gap-2 text-text-secondary hover:text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回场馆列表</span>
        </button>

        <div className="glass-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/30">
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold text-gradient">{venue.name}</h1>
                  <span className={getStatusBadgeClass(venue.status)}>
                    {getStatusLabel(venue.status)}
                  </span>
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
                <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-text-muted" />
                    {venue.province} · {venue.city}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-text-muted" />
                    {getVenueTypeLabel(venue.type)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-text-muted" />
                    容量 {formatNumber(venue.capacity)} 人
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Maximize2 className="w-4 h-4 text-text-muted" />
                    面积 {formatNumber(venue.area)} m²
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6 relative z-10"
      >
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="实时上座率"
            value={realTimeMetrics?.attendanceRate || 0}
            format="percent"
            decimals={1}
            icon={Users}
            gradient="cyan"
            trend={historicalMetrics.length >= 2
              ? (realTimeMetrics?.attendanceRate || 0) - historicalMetrics[historicalMetrics.length - 2].attendanceRate
              : undefined}
          />
          <StatCard
            title="设备故障率"
            value={realTimeMetrics?.faultRate || 0}
            format="percent"
            decimals={2}
            icon={AlertCircle}
            gradient="orange"
            trend={historicalMetrics.length >= 2
              ? historicalMetrics[historicalMetrics.length - 2].faultRate - (realTimeMetrics?.faultRate || 0)
              : undefined}
          />
          <StatCard
            title="能耗强度"
            value={realTimeMetrics?.energyIntensity || 0}
            decimals={2}
            icon={Zap}
            gradient="purple"
            trend={historicalMetrics.length >= 2
              ? historicalMetrics[historicalMetrics.length - 2].energyIntensity - (realTimeMetrics?.energyIntensity || 0)
              : undefined}
          />
          <StatCard
            title="用户满意度"
            value={realTimeMetrics?.satisfactionScore || 0}
            decimals={2}
            icon={Star}
            gradient="green"
            trend={historicalMetrics.length >= 2
              ? (realTimeMetrics?.satisfactionScore || 0) - historicalMetrics[historicalMetrics.length - 2].satisfactionScore
              : undefined}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-1">
          <div className="flex flex-wrap gap-1">
            {tabOptions.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                    activeTab === tab.value
                      ? 'bg-primary text-white shadow-glow'
                      : 'text-text-secondary hover:bg-background-light hover:text-text-primary'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'traffic' && (
            <motion.div
              key="traffic"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="text-sm text-text-secondary">时间粒度</span>
                  </div>
                  <div className="flex gap-1">
                    {timeOptions.map(option => (
                      <button
                        key={option.value}
                        onClick={() => setTimeGranularity(option.value)}
                        className={cn(
                          'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                          timeGranularity === option.value
                            ? 'bg-primary text-white'
                            : 'text-text-secondary hover:bg-background-light hover:text-text-primary'
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <ReactECharts
                  option={trafficChartOption}
                  style={{ height: '400px' }}
                  theme="dark"
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'energy' && (
            <motion.div
              key="energy"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <div className="glass-card p-4">
                <ReactECharts
                  option={energyPieOption}
                  style={{ height: '400px' }}
                  theme="dark"
                />
              </div>
              <div className="glass-card p-4">
                <ReactECharts
                  option={energyBarOption}
                  style={{ height: '400px' }}
                  theme="dark"
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'equipment' && (
            <motion.div
              key="equipment"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              <div className="glass-card p-6 text-center">
                <div className="w-20 h-20 mx-auto mb-4 relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="rgba(148, 163, 184, 0.2)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="#10B981"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${(equipmentStats.onlineRate / 100) * 220} 220`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-accent-success" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gradient mb-2">
                  {formatPercent(equipmentStats.onlineRate / 100, 1)}
                </div>
                <div className="text-sm text-text-secondary mb-4">设备在线率</div>
                <div className="text-xs text-text-muted">
                  在线 {equipmentStats.totalDevices - equipmentStats.faultDevices} / {equipmentStats.totalDevices} 台
                </div>
              </div>

              <div className="glass-card p-6 text-center">
                <div className="w-20 h-20 mx-auto mb-4 relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="rgba(148, 163, 184, 0.2)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="#EF4444"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${(equipmentStats.faultDevices / equipmentStats.totalDevices) * 220} 220`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <XCircle className="w-8 h-8 text-accent-danger" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gradient mb-2">
                  {equipmentStats.faultCount}
                </div>
                <div className="text-sm text-text-secondary mb-4">故障设备数</div>
                <div className="text-xs text-text-muted">
                  故障率 {formatPercent(equipmentStats.faultDevices / equipmentStats.totalDevices, 2)}
                </div>
              </div>

              <div className="glass-card p-6 text-center">
                <div className="w-20 h-20 mx-auto mb-4 relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="rgba(148, 163, 184, 0.2)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      stroke="#8B5CF6"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${(equipmentStats.healthScore / 100) * 220} 220`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Cpu className="w-8 h-8 text-violet-400" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gradient mb-2">
                  {equipmentStats.healthScore.toFixed(1)}
                </div>
                <div className="text-sm text-text-secondary mb-4">健康评分</div>
                <div className="text-xs text-text-muted">
                  {equipmentStats.healthScore >= 90 ? '优秀' : equipmentStats.healthScore >= 80 ? '良好' : '需关注'}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'satisfaction' && (
            <motion.div
              key="satisfaction"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              <div className="glass-card p-4">
                <ReactECharts
                  option={satisfactionBarOption}
                  style={{ height: '350px' }}
                  theme="dark"
                />
              </div>

              <div className="glass-card p-6">
                <h3 className="section-title mb-4">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  反馈热词
                </h3>
                <div className="flex flex-wrap gap-2 justify-center items-center h-[280px] content-center">
                  {wordCloudWords.map((word, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="px-3 py-1.5 rounded-full bg-background-light"
                      style={{
                        fontSize: `${word.size}px`,
                        color: word.color,
                      }}
                    >
                      {word.text}
                    </motion.span>
                  ))}
                </div>
              </div>

              <div className="glass-card p-4">
                <h3 className="section-title mb-4 px-2">
                  <Star className="w-5 h-5 text-primary" />
                  最新评论
                </h3>
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2">
                  {feedbackData.slice(0, 8).map((feedback, index) => (
                    <motion.div
                      key={feedback.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="p-3 rounded-lg bg-background-light hover:bg-background-light/80 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                'w-3.5 h-3.5',
                                i < Math.floor(feedback.score)
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-text-muted'
                              )}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-text-muted">{feedback.category}</span>
                      </div>
                      <p className="text-sm text-text-secondary line-clamp-2">{feedback.comment}</p>
                      <p className="text-xs text-text-muted mt-2">{feedback.createdAt}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
