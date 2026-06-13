import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatNumber, formatPercent, formatTrend } from '@/utils/formatters';

type GradientType = 'cyan' | 'green' | 'purple' | 'orange' | 'blue';

interface StatCardProps {
  title: string;
  value: number;
  icon?: React.ElementType;
  format?: 'number' | 'percent' | 'currency';
  decimals?: number;
  trend?: number;
  mom?: number;
  yoy?: number;
  gradient?: GradientType;
  className?: string;
  showAnimation?: boolean;
}

const gradientStyles: Record<GradientType, { border: string; glow: string; text: string }> = {
  cyan: {
    border: 'from-cyan-400 to-cyan-600',
    glow: 'shadow-[0_0_30px_rgba(6,182,212,0.3)]',
    text: 'text-cyan-400',
  },
  green: {
    border: 'from-emerald-400 to-emerald-600',
    glow: 'shadow-[0_0_30px_rgba(16,185,129,0.3)]',
    text: 'text-emerald-400',
  },
  purple: {
    border: 'from-violet-400 to-violet-600',
    glow: 'shadow-[0_0_30px_rgba(139,92,246,0.3)]',
    text: 'text-violet-400',
  },
  orange: {
    border: 'from-amber-400 to-amber-600',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.3)]',
    text: 'text-amber-400',
  },
  blue: {
    border: 'from-blue-400 to-blue-600',
    glow: 'shadow-[0_0_30px_rgba(59,130,246,0.3)]',
    text: 'text-blue-400',
  },
};

const useCountUp = (target: number, duration: number = 1000, decimals: number = 0) => {
  const [count, setCount] = useState(0);
  const countRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    countRef.current = 0;
    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = target * easeProgress;
      countRef.current = currentValue;
      setCount(currentValue);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [target, duration]);

  return count.toFixed(decimals);
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  format = 'number',
  decimals = 0,
  trend,
  mom,
  yoy,
  gradient = 'cyan',
  className,
  showAnimation = true,
}: StatCardProps) {
  const animatedValue = useCountUp(value, 1500, decimals);
  const displayValue = showAnimation ? parseFloat(animatedValue) : value;

  const formatValue = (val: number) => {
    switch (format) {
      case 'percent':
        return formatPercent(val, decimals);
      case 'currency':
        return `¥${formatNumber(val, decimals)}`;
      default:
        return formatNumber(val, decimals);
    }
  };

  const gradientStyle = gradientStyles[gradient];

  const renderTrendIcon = (trendValue: number | undefined) => {
    if (trendValue === undefined) return null;
    if (trendValue > 0) {
      return <TrendingUp className="w-3.5 h-3.5" />;
    }
    if (trendValue < 0) {
      return <TrendingDown className="w-3.5 h-3.5" />;
    }
    return <Minus className="w-3.5 h-3.5" />;
  };

  const getTrendColor = (trendValue: number | undefined, inverse: boolean = false) => {
    if (trendValue === undefined) return 'text-text-muted';
    const isPositive = trendValue > 0;
    const isNegative = trendValue < 0;
    if (inverse) {
      if (isPositive) return 'text-accent-danger';
      if (isNegative) return 'text-accent-success';
    }
    if (isPositive) return 'text-accent-success';
    if (isNegative) return 'text-accent-danger';
    return 'text-text-muted';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'relative p-5 rounded-xl glass-card-hover overflow-hidden',
        gradientStyle.glow,
        className
      )}
    >
      <div
        className={cn(
          'absolute inset-0 rounded-xl pointer-events-none',
          'bg-gradient-to-br opacity-5',
          gradientStyle.border
        )}
      />
      <div
        className={cn(
          'absolute inset-0 rounded-xl pointer-events-none',
          'p-[1px] bg-gradient-to-br',
          gradientStyle.border
        )}
        style={{
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <div
                className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  'bg-background-light border border-border',
                  gradientStyle.text
                )}
              >
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
              {trend !== undefined && (
                <div className={cn('flex items-center gap-1 mt-1', getTrendColor(trend))}>
                  {renderTrendIcon(trend)}
                  <span className="text-xs font-medium">
                    {formatTrend(trend).text}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className={cn(
            'font-mono font-bold number-scroll',
            'bg-clip-text text-transparent bg-gradient-to-r',
            gradientStyle.border
          )}
          style={{
            fontSize: '2rem',
            lineHeight: 1.2,
          }}
        >
          {formatValue(displayValue)}
        </div>

        {(mom !== undefined || yoy !== undefined) && (
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
            {mom !== undefined && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-text-muted">环比:</span>
                <div
                  className={cn(
                    'flex items-center gap-0.5 text-xs font-medium',
                    getTrendColor(mom, format === 'percent' && value > 0.5)
                  )}
                >
                  {renderTrendIcon(mom)}
                  <span>{formatTrend(mom).text}</span>
                </div>
              </div>
            )}
            {yoy !== undefined && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-text-muted">同比:</span>
                <div
                  className={cn(
                    'flex items-center gap-0.5 text-xs font-medium',
                    getTrendColor(yoy, format === 'percent' && value > 0.5)
                  )}
                >
                  {renderTrendIcon(yoy)}
                  <span>{formatTrend(yoy).text}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute top-0 right-0 w-32 h-32 opacity-10 pointer-events-none">
        <div
          className={cn(
            'w-full h-full rounded-full blur-3xl',
            `bg-gradient-to-br ${gradientStyle.border}`
          )}
          style={{ transform: 'translate(30%, -30%)' }}
        />
      </div>
    </motion.div>
  );
}
