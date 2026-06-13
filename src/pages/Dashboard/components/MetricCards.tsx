import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, Cpu, Zap, ThumbsUp, TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react';
import { useVenueStore } from '@/store/useVenueStore';
import { formatPercent, formatTrend } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}

function AnimatedNumber({ value, decimals = 1, suffix = '', prefix = '' }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  useEffect(() => {
    setPrevValue(displayValue);
    const startValue = displayValue;
    const endValue = value;
    const duration = 1000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (endValue - startValue) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  const hasChanged = Math.abs(value - prevValue) > 0.001;

  return (
    <span className={cn('number-scroll transition-colors duration-300', hasChanged && 'text-primary')}>
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </span>
  );
}

interface MetricCardProps {
  title: string;
  icon: React.ReactNode;
  value: number;
  format: (value: number) => string;
  trend: number;
  yoy: number;
  mom: number;
  color: string;
  inverseTrend?: boolean;
  delay: number;
}

function MetricCard({ title, icon, value, format, trend, yoy, mom, color, inverseTrend = false, delay }: MetricCardProps) {
  const trendData = formatTrend(trend);
  const yoyData = formatTrend(yoy);
  const momData = formatTrend(mom);

  const isTrendPositive = inverseTrend ? !trendData.positive : trendData.positive;

  const TrendIcon = trend > 0.001 ? TrendingUp : trend < -0.001 ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-card-hover p-5 relative overflow-hidden"
    >
      <div
        className="absolute top-0 left-0 w-1 h-full"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10"
        style={{ backgroundColor: color }}
      />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {icon}
          </div>
          <div>
            <h4 className="text-text-secondary text-sm font-medium">{title}</h4>
            <div className="flex items-center gap-1 mt-0.5">
              <Activity className="w-3 h-3 text-accent-success animate-pulse" />
              <span className="text-xs text-text-muted">实时更新</span>
            </div>
          </div>
        </div>
        <div className={cn(
          'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
          isTrendPositive
            ? 'bg-accent-success/20 text-accent-success'
            : 'bg-accent-danger/20 text-accent-danger'
        )}>
          <TrendIcon className="w-3 h-3" />
          {trendData.text}
        </div>
      </div>

      <div className="stat-value text-3xl mb-4" style={{ color }}>
        <AnimatedNumber
          value={value}
          decimals={1}
          suffix={format(value).includes('%') ? '' : format(value).replace(/[\d.]/g, '')}
          prefix={format(value).includes('%') ? '' : ''}
        />
        {format(value).includes('%') ? '%' : format(value).replace(/[\d.]/g, '')}
      </div>

      <div className="flex gap-4 pt-3 border-t border-border/50">
        <div>
          <span className="text-xs text-text-muted">同比</span>
          <div className={cn(
            'text-sm font-medium mt-0.5',
            (inverseTrend ? !yoyData.positive : yoyData.positive)
              ? 'text-accent-success'
              : 'text-accent-danger'
          )}>
            {yoyData.text}
          </div>
        </div>
        <div>
          <span className="text-xs text-text-muted">环比</span>
          <div className={cn(
            'text-sm font-medium mt-0.5',
            (inverseTrend ? !momData.positive : momData.positive)
              ? 'text-accent-success'
              : 'text-accent-danger'
          )}>
            {momData.text}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function MetricCards() {
  const { venues, realTimeMetrics, getHistoricalMetrics } = useVenueStore();

  const metrics = useMemo(() => {
    if (venues.length === 0) {
      return {
        avgAttendance: 0,
        avgFaultRate: 0,
        avgEnergyIntensity: 0,
        avgSatisfaction: 0,
        attendanceTrend: 0,
        faultTrend: 0,
        energyTrend: 0,
        satisfactionTrend: 0,
        attendanceYoy: 0,
        attendanceMom: 0,
        faultYoy: 0,
        faultMom: 0,
        energyYoy: 0,
        energyMom: 0,
        satisfactionYoy: 0,
        satisfactionMom: 0,
      };
    }

    const allMetrics = Array.from(realTimeMetrics.values());
    const avgAttendance = allMetrics.reduce((sum, m) => sum + m.attendanceRate, 0) / allMetrics.length;
    const avgFaultRate = allMetrics.reduce((sum, m) => sum + m.faultRate, 0) / allMetrics.length;
    const avgEnergyIntensity = allMetrics.reduce((sum, m) => sum + m.energyIntensity, 0) / allMetrics.length;
    const avgSatisfaction = allMetrics.reduce((sum, m) => sum + m.satisfactionScore, 0) / allMetrics.length;

    const historicalData = venues.map(v => getHistoricalMetrics(v.id)).flat();
    const recentData = historicalData.slice(-7);
    const earlierData = historicalData.slice(-14, -7);

    const calcTrend = (recent: number[], earlier: number[]) => {
      if (earlier.length === 0) return 0;
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const earlierAvg = earlier.reduce((a, b) => a + b, 0) / earlier.length;
      return earlierAvg === 0 ? 0 : (recentAvg - earlierAvg) / earlierAvg;
    };

    const attendanceTrend = calcTrend(
      recentData.map(d => d.attendanceRate),
      earlierData.map(d => d.attendanceRate)
    );
    const faultTrend = calcTrend(
      recentData.map(d => d.faultRate),
      earlierData.map(d => d.faultRate)
    );
    const energyTrend = calcTrend(
      recentData.map(d => d.energyIntensity),
      earlierData.map(d => d.energyIntensity)
    );
    const satisfactionTrend = calcTrend(
      recentData.map(d => d.satisfactionScore),
      earlierData.map(d => d.satisfactionScore)
    );

    const monthAgoData = historicalData.slice(-30, -23);
    const attendanceYoy = calcTrend(recentData.map(d => d.attendanceRate), monthAgoData.map(d => d.attendanceRate));
    const faultYoy = calcTrend(recentData.map(d => d.faultRate), monthAgoData.map(d => d.faultRate));
    const energyYoy = calcTrend(recentData.map(d => d.energyIntensity), monthAgoData.map(d => d.energyIntensity));
    const satisfactionYoy = calcTrend(recentData.map(d => d.satisfactionScore), monthAgoData.map(d => d.satisfactionScore));

    const lastWeekData = historicalData.slice(-14, -7);
    const attendanceMom = calcTrend(recentData.map(d => d.attendanceRate), lastWeekData.map(d => d.attendanceRate));
    const faultMom = calcTrend(recentData.map(d => d.faultRate), lastWeekData.map(d => d.faultRate));
    const energyMom = calcTrend(recentData.map(d => d.energyIntensity), lastWeekData.map(d => d.energyIntensity));
    const satisfactionMom = calcTrend(recentData.map(d => d.satisfactionScore), lastWeekData.map(d => d.satisfactionScore));

    return {
      avgAttendance,
      avgFaultRate,
      avgEnergyIntensity,
      avgSatisfaction,
      attendanceTrend,
      faultTrend,
      energyTrend,
      satisfactionTrend,
      attendanceYoy,
      attendanceMom,
      faultYoy,
      faultMom,
      energyYoy,
      energyMom,
      satisfactionYoy,
      satisfactionMom,
    };
  }, [venues, realTimeMetrics, getHistoricalMetrics]);

  const cardData = [
    {
      title: '平均上座率',
      icon: <Users className="w-5 h-5" />,
      value: metrics.avgAttendance,
      format: formatPercent,
      trend: metrics.attendanceTrend,
      yoy: metrics.attendanceYoy,
      mom: metrics.attendanceMom,
      color: '#06B6D4',
    },
    {
      title: '设备故障率',
      icon: <Cpu className="w-5 h-5" />,
      value: metrics.avgFaultRate,
      format: formatPercent,
      trend: metrics.faultTrend,
      yoy: metrics.faultYoy,
      mom: metrics.faultMom,
      color: '#EF4444',
      inverseTrend: true,
    },
    {
      title: '能耗强度',
      icon: <Zap className="w-5 h-5" />,
      value: metrics.avgEnergyIntensity,
      format: (v) => `${v.toFixed(2)} kWh/㎡`,
      trend: metrics.energyTrend,
      yoy: metrics.energyYoy,
      mom: metrics.energyMom,
      color: '#F59E0B',
      inverseTrend: true,
    },
    {
      title: '满意度指数',
      icon: <ThumbsUp className="w-5 h-5" />,
      value: metrics.avgSatisfaction,
      format: (v) => v.toFixed(1),
      trend: metrics.satisfactionTrend,
      yoy: metrics.satisfactionYoy,
      mom: metrics.satisfactionMom,
      color: '#10B981',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cardData.map((card, index) => (
        <MetricCard
          key={card.title}
          {...card}
          delay={index * 0.1}
        />
      ))}
    </div>
  );
}
