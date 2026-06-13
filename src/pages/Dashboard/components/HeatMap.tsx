import { useEffect, useRef, useState, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { motion } from 'framer-motion';
import { MapPin, Building2, AlertTriangle, TrendingUp, Users, Zap, ThumbsUp } from 'lucide-react';
import { useChartTheme } from '@/hooks/useChartTheme';
import { useVenueStore } from '@/store/useVenueStore';
import { formatPercent } from '@/utils/formatters';
import type { ProvinceSummary, Venue } from '@/types';
import { cn } from '@/lib/utils';

interface HeatMapProps {
  onVenueClick?: (venue: Venue) => void;
}

export default function HeatMap({ onVenueClick }: HeatMapProps) {
  const chartRef = useRef<ReactECharts>(null);
  const { getMapOption } = useChartTheme();
  const { provinceSummaries, getFilteredVenues, venues } = useVenueStore();
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [provinceVenues, setProvinceVenues] = useState<Venue[]>([]);

  useEffect(() => {
    fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
      .then(response => response.json())
      .then(data => {
        echarts.registerMap('china', data as any);
        if (chartRef.current) {
          chartRef.current.getEchartsInstance().setOption(getOption());
        }
      })
      .catch(() => {
        console.warn('加载中国地图数据失败');
      });
  }, []);

  const mapData = provinceSummaries.map((summary: ProvinceSummary) => ({
    name: summary.province,
    value: Math.round(summary.avgSatisfaction * 20),
    summary,
  }));

  const getOption = useCallback(() => {
    const baseOption = getMapOption(mapData);
    return {
      ...baseOption,
      geo: {
        ...baseOption.geo,
        zoom: 1.2,
        center: [105, 36],
      },
      series: [
        {
          ...baseOption.series[0],
          emphasis: {
            itemStyle: {
              areaColor: '#06B6D4',
              shadowBlur: 20,
              shadowColor: 'rgba(6, 182, 212, 0.5)',
            },
            label: {
              show: true,
              color: '#F1F5F9',
              fontWeight: 600,
            },
          },
        },
      ],
    };
  }, [mapData, getMapOption]);

  const onChartClick = (params: { name: string }) => {
    const province = params.name;
    if (selectedProvince === province) {
      setSelectedProvince(null);
      setProvinceVenues([]);
    } else {
      setSelectedProvince(province);
      const filtered = getFilteredVenues({ province });
      setProvinceVenues(filtered);
    }
  };

  const onEvents = {
    click: onChartClick,
  };

  const selectedSummary = provinceSummaries.find(s => s.province === selectedProvince);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'glass-card p-6',
        selectedProvince ? 'col-span-2' : 'col-span-2'
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">
          <MapPin className="w-5 h-5 text-primary" />
          全国运营热力图
        </h3>
        {selectedProvince && (
          <button
            onClick={() => {
              setSelectedProvince(null);
              setProvinceVenues([]);
            }}
            className="btn-secondary text-sm py-1"
          >
            返回全国
          </button>
        )}
      </div>

      <div className="flex gap-4">
        <div className="flex-1 h-[480px]">
          <ReactECharts
            ref={chartRef}
            option={getOption()}
            style={{ height: '100%', width: '100%' }}
            onEvents={onEvents}
            opts={{ renderer: 'canvas' }}
          />
        </div>

        {selectedProvince && selectedSummary && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-80 border-l border-border pl-4"
          >
            <div className="mb-4">
              <h4 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                {selectedProvince}
              </h4>
              <p className="text-text-secondary text-sm">
                共 {selectedSummary.venueCount} 个场馆
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-background-light rounded-lg p-3">
                <div className="flex items-center gap-1 text-text-muted text-xs mb-1">
                  <Users className="w-3 h-3" />
                  平均上座率
                </div>
                <div className="stat-value text-lg">
                  {formatPercent(selectedSummary.avgAttendanceRate)}
                </div>
              </div>
              <div className="bg-background-light rounded-lg p-3">
                <div className="flex items-center gap-1 text-text-muted text-xs mb-1">
                  <AlertTriangle className="w-3 h-3" />
                  设备故障率
                </div>
                <div className="stat-value text-lg">
                  {formatPercent(selectedSummary.avgFaultRate)}
                </div>
              </div>
              <div className="bg-background-light rounded-lg p-3">
                <div className="flex items-center gap-1 text-text-muted text-xs mb-1">
                  <Zap className="w-3 h-3" />
                  能耗强度
                </div>
                <div className="stat-value text-lg">
                  {selectedSummary.avgEnergyIntensity.toFixed(2)}
                </div>
              </div>
              <div className="bg-background-light rounded-lg p-3">
                <div className="flex items-center gap-1 text-text-muted text-xs mb-1">
                  <ThumbsUp className="w-3 h-3" />
                  满意度
                </div>
                <div className="stat-value text-lg">
                  {selectedSummary.avgSatisfaction.toFixed(1)}
                </div>
              </div>
            </div>

            <div className="text-sm font-medium text-text-primary mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              场馆列表
            </div>

            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2">
              {provinceVenues.map((venue, index) => (
                <motion.div
                  key={venue.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onVenueClick?.(venue)}
                  className="glass-card-hover p-3 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-text-primary">
                        {venue.name}
                      </div>
                      <div className="text-xs text-text-muted">
                        {venue.city} · {venue.type === 'stadium' ? '体育场' : venue.type === 'arena' ? '体育馆' : venue.type === 'swimming' ? '游泳馆' : '综合馆'}
                      </div>
                    </div>
                    <span className={cn(
                      'status-badge text-xs',
                      venue.status === 'normal' ? 'status-success' :
                      venue.status === 'warning' ? 'status-warning' : 'status-danger'
                    )}>
                      {venue.status === 'normal' ? '正常' : venue.status === 'warning' ? '预警' : '维护'}
                    </span>
                  </div>
                </motion.div>
              ))}
              {provinceVenues.length === 0 && (
                <div className="text-center text-text-muted py-8">
                  暂无场馆数据
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
