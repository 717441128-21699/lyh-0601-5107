import { useState, useMemo, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, TrendingDown, Minus, Filter, MapPin, Building, ArrowRight } from 'lucide-react';
import { useChartTheme } from '@/hooks/useChartTheme';
import { useVenueStore } from '@/store/useVenueStore';
import { formatEnergy, getVenueTypeLabel } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { Venue, EnergyRankingItem } from '@/types';

interface EnergyRankingProps {
  onVenueClick?: (venue: Venue) => void;
}

export default function EnergyRanking({ onVenueClick }: EnergyRankingProps) {
  const { getBarChartOption } = useChartTheme();
  const { energyRankings, venues, getFilteredVenues } = useVenueStore();
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const provinces = useMemo(() => {
    const unique = new Set(venues.map(v => v.province));
    return ['all', ...Array.from(unique)];
  }, [venues]);

  const types = ['all', 'stadium', 'arena', 'swimming', 'comprehensive'];

  const filteredRankings = useMemo(() => {
    let filtered = [...energyRankings];
    
    if (regionFilter !== 'all') {
      filtered = filtered.filter(r => r.province === regionFilter);
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(r => {
        const venue = venues.find(v => v.id === r.venueId);
        return venue?.type === typeFilter;
      });
    }
    
    return filtered.slice(0, 10);
  }, [energyRankings, regionFilter, typeFilter, venues]);

  const getVenueById = useCallback((id: string) => venues.find(v => v.id === id), [venues]);

  const chartOption = useMemo(() => {
    const names = filteredRankings.map(r => {
      const venue = getVenueById(r.venueId);
      const name = venue?.name || r.venueName;
      return name.length > 6 ? name.slice(0, 6) + '...' : name;
    });
    const values = filteredRankings.map(r => r.energyIntensity);

    return getBarChartOption('', names, [
      {
        name: '能耗强度',
        data: values,
        color: '#F59E0B',
      },
    ]);
  }, [filteredRankings, getVenueById, getBarChartOption]);

  const getTrendIcon = (trend: EnergyRankingItem['trend']) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3 text-accent-danger" />;
      case 'down':
        return <TrendingDown className="w-3 h-3 text-accent-success" />;
      default:
        return <Minus className="w-3 h-3 text-text-muted" />;
    }
  };

  const getTrendColor = (trend: EnergyRankingItem['trend'], changePercent: number) => {
    if (trend === 'up') return 'text-accent-danger';
    if (trend === 'down') return 'text-accent-success';
    return 'text-text-muted';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card p-6 col-span-1"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">
          <Zap className="w-5 h-5 text-accent-warning" />
          能耗强度排名 TOP10
        </h3>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="bg-background-light border border-border rounded-lg px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {provinces.map(p => (
              <option key={p} value={p}>
                {p === 'all' ? '全部区域' : p}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-background-light border border-border rounded-lg px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {types.map(t => (
              <option key={t} value={t}>
                {t === 'all' ? '全部类型' : getVenueTypeLabel(t)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="h-[200px] mb-4">
        <ReactECharts
          option={chartOption}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas' }}
        />
      </div>

      <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
        {filteredRankings.map((ranking, index) => {
          const venue = getVenueById(ranking.venueId);
          return (
            <motion.div
              key={ranking.venueId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => venue && onVenueClick?.(venue)}
              className="glass-card-hover p-3 cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                  index < 3
                    ? 'bg-accent-warning/20 text-accent-warning'
                    : 'bg-background-light text-text-muted'
                )}>
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-primary truncate">
                      {ranking.venueName}
                    </span>
                    {index < 3 && (
                      <span className="px-1.5 py-0.5 bg-accent-warning/20 text-accent-warning text-xs rounded">
                        高能耗
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {ranking.province}
                    </span>
                    <span className="flex items-center gap-1">
                      <Building className="w-3 h-3" />
                      {venue ? getVenueTypeLabel(venue.type) : '-'}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-semibold text-accent-warning">
                    {ranking.energyIntensity.toFixed(2)}
                    <span className="text-xs text-text-muted ml-1">kWh/㎡</span>
                  </div>
                  <div className={cn(
                    'flex items-center justify-end gap-1 text-xs',
                    getTrendColor(ranking.trend, ranking.changePercent)
                  )}>
                    {getTrendIcon(ranking.trend)}
                    {ranking.trend === 'up' ? '+' : ''}
                    {(ranking.changePercent * 100).toFixed(1)}%
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all" />
              </div>
              <div className="mt-2 h-1.5 bg-background-light rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-warning to-accent-danger transition-all duration-500"
                  style={{
                    width: `${Math.min((ranking.energyIntensity / 3) * 100, 100)}%`
                  }}
                />
              </div>
            </motion.div>
          );
        })}
        {filteredRankings.length === 0 && (
          <div className="text-center text-text-muted py-8">
            暂无符合条件的数据
          </div>
        )}
      </div>
    </motion.div>
  );
}
