import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  FileBarChart,
  Building2,
  Calendar,
  Clock,
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  DollarSign,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Star,
  Target,
  Ticket,
} from 'lucide-react';
import { useReportStore } from '@/store/useReportStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAlertStore } from '@/store/useAlertStore';
import { useChartTheme } from '@/hooks/useChartTheme';
import { cn } from '@/lib/utils';
import { formatPercent, formatCurrency, getPeriodLabel } from '@/utils/formatters';
import StatCard from '@/components/common/StatCard';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import type { ReportMetrics } from '@/types';

interface MetricConfig {
  key: keyof ReportMetrics;
  title: string;
  icon: React.ElementType;
  format: 'percent' | 'number' | 'currency';
  decimals: number;
  gradient: 'cyan' | 'green' | 'purple' | 'orange' | 'blue';
  inverse: boolean;
  momKey: keyof ReportMetrics;
  yoyKey: keyof ReportMetrics;
}

const metricConfigs: MetricConfig[] = [
  {
    key: 'avgAttendanceRate',
    title: '平均上座率',
    icon: Users,
    format: 'percent',
    decimals: 1,
    gradient: 'cyan',
    inverse: false,
    momKey: 'momAttendance',
    yoyKey: 'yoyAttendance',
  },
  {
    key: 'avgFaultRate',
    title: '平均故障率',
    icon: Activity,
    format: 'percent',
    decimals: 2,
    gradient: 'orange',
    inverse: true,
    momKey: 'momEnergy',
    yoyKey: 'yoyEnergy',
  },
  {
    key: 'avgEnergyIntensity',
    title: '能耗强度',
    icon: Zap,
    format: 'number',
    decimals: 2,
    gradient: 'purple',
    inverse: true,
    momKey: 'momEnergy',
    yoyKey: 'yoyEnergy',
  },
  {
    key: 'avgSatisfaction',
    title: '满意度评分',
    icon: Star,
    format: 'number',
    decimals: 2,
    gradient: 'green',
    inverse: false,
    momKey: 'momSatisfaction',
    yoyKey: 'yoySatisfaction',
  },
  {
    key: 'totalEvents',
    title: '赛事活动数',
    icon: Ticket,
    format: 'number',
    decimals: 0,
    gradient: 'blue',
    inverse: false,
    momKey: 'momAttendance',
    yoyKey: 'yoyAttendance',
  },
  {
    key: 'totalRevenue',
    title: '总营收',
    icon: DollarSign,
    format: 'currency',
    decimals: 0,
    gradient: 'green',
    inverse: false,
    momKey: 'momAttendance',
    yoyKey: 'yoyAttendance',
  },
];

const priorityConfig = {
  high: { label: '高优先级', className: 'bg-accent-danger/20 text-accent-danger' },
  medium: { label: '中优先级', className: 'bg-accent-warning/20 text-accent-warning' },
  low: { label: '低优先级', className: 'bg-accent-info/20 text-accent-info' },
};

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { getReportById, fetchReports, loading } = useReportStore();
  const { fetchAlerts } = useAlertStore();
  const { getLineChartOption } = useChartTheme();
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (user) {
      fetchReports(user);
      fetchAlerts(user);
    }
  }, [user, fetchReports, fetchAlerts]);

  const report = getReportById(id || '');

  const trendData = useMemo(() => {
    if (!report) return null;

    const count = report.period === 'weekly' ? 12 : report.period === 'monthly' ? 12 : 12;
    const labels: string[] = [];
    const attendanceData: number[] = [];
    const energyData: number[] = [];
    const faultData: number[] = [];
    const revenueData: number[] = [];

    for (let i = count - 1; i >= 0; i--) {
      const date = new Date();
      if (report.period === 'weekly') {
        date.setDate(date.getDate() - i * 7);
        labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
      } else if (report.period === 'monthly') {
        date.setMonth(date.getMonth() - i);
        labels.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
      } else {
        date.setMonth(date.getMonth() - i * 3);
        labels.push(`${date.getFullYear()}Q${Math.floor(date.getMonth() / 3) + 1}`);
      }

      const baseAttendance = report.metrics.avgAttendanceRate;
      const baseEnergy = report.metrics.avgEnergyIntensity;
      const baseFault = report.metrics.avgFaultRate;
      const baseRevenue = report.metrics.totalRevenue;

      const variance = 0.15;
      attendanceData.push(baseAttendance * (1 + (Math.random() - 0.5) * variance));
      energyData.push(baseEnergy * (1 + (Math.random() - 0.5) * variance));
      faultData.push(baseFault * (1 + (Math.random() - 0.5) * variance));
      revenueData.push(baseRevenue * (1 + (Math.random() - 0.5) * variance) / 10000);
    }

    return { labels, attendanceData, energyData, faultData, revenueData };
  }, [report]);

  const attendanceChartOption = trendData ? getLineChartOption(
    '上座率趋势',
    trendData.labels,
    [{ name: '上座率', data: trendData.attendanceData.map(v => v * 100), color: '#06B6D4' }]
  ) : null;

  const energyChartOption = trendData ? getLineChartOption(
    '能耗强度趋势',
    trendData.labels,
    [{ name: '能耗强度', data: trendData.energyData, color: '#F59E0B' }]
  ) : null;

  const faultChartOption = trendData ? getLineChartOption(
    '故障率趋势',
    trendData.labels,
    [{ name: '故障率', data: trendData.faultData.map(v => v * 100), color: '#EF4444' }]
  ) : null;

  const revenueChartOption = trendData ? getLineChartOption(
    '营收趋势（万元）',
    trendData.labels,
    [{ name: '营收', data: trendData.revenueData, color: '#10B981' }]
  ) : null;

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      console.log('Export report:', id);
    }, 1500);
  };

  const getDiagnosisProblems = () => {
    if (!report) return [];
    const problems = [];
    
    if (report.metrics.avgAttendanceRate < 0.5) {
      problems.push({
        title: '上座率偏低',
        description: `本期平均上座率为 ${formatPercent(report.metrics.avgAttendanceRate, 1)}，低于行业平均水平 60%，建议增加赛事活动推广力度。`,
        severity: 'high' as const,
        metric: 'avgAttendanceRate',
      });
    }
    
    if (report.metrics.avgFaultRate > 0.04) {
      problems.push({
        title: '设备故障率偏高',
        description: `本期平均故障率为 ${formatPercent(report.metrics.avgFaultRate, 2)}，超过预警阈值 4%，建议加强设备巡检和维护。`,
        severity: 'high' as const,
        metric: 'avgFaultRate',
      });
    }
    
    if (report.metrics.avgEnergyIntensity > 1.5) {
      problems.push({
        title: '能耗强度偏高',
        description: `本期平均能耗强度为 ${report.metrics.avgEnergyIntensity.toFixed(2)} kWh/㎡，建议实施节能改造措施。`,
        severity: 'medium' as const,
        metric: 'avgEnergyIntensity',
      });
    }
    
    if (report.metrics.avgSatisfaction < 4.2) {
      problems.push({
        title: '观众满意度待提升',
        description: `本期平均满意度为 ${report.metrics.avgSatisfaction.toFixed(2)} 分，建议优化场馆服务质量。`,
        severity: 'medium' as const,
        metric: 'avgSatisfaction',
      });
    }
    
    if (report.metrics.momAttendance < -0.05) {
      problems.push({
        title: '上座率环比下降',
        description: `上座率环比下降 ${formatPercent(Math.abs(report.metrics.momAttendance), 1)}，需关注赛事内容吸引力。`,
        severity: 'low' as const,
        metric: 'momAttendance',
      });
    }

    return problems;
  };

  const getRecommendationsWithPriority = () => {
    if (!report?.recommendations) return [];
    
    const priorities: Array<'high' | 'medium' | 'low'> = ['high', 'medium', 'low', 'medium'];
    
    return report.recommendations.map((rec, idx) => ({
      content: rec,
      priority: priorities[idx % priorities.length],
    }));
  };

  if (loading) {
    return (
      <div className="page-container min-h-screen bg-grid flex items-center justify-center">
        <LoadingSpinner />
        <p className="text-text-secondary ml-3">加载报告中...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="page-container min-h-screen bg-grid flex flex-col items-center justify-center">
        <FileBarChart className="w-16 h-16 text-text-muted mb-4 opacity-50" />
        <p className="text-text-secondary text-lg mb-4">报告不存在或已被删除</p>
        <button onClick={() => navigate('/reports')} className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          返回报告列表
        </button>
      </div>
    );
  }

  const problems = getDiagnosisProblems();
  const recommendations = getRecommendationsWithPriority();

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/reports')}
              className="p-2 hover:bg-background-light rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-secondary" />
            </button>
            <div className="flex items-center gap-3">
              <FileBarChart className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-gradient">健康报告详情</h1>
                <p className="text-text-secondary text-sm">
                  {report.venueName} · {getPeriodLabel(report.period)}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={handleExport}
            className="btn-primary"
            disabled={isExporting}
          >
            {isExporting ? (
              <>
                <LoadingSpinner size="sm" />
                导出中...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                导出报告
              </>
            )}
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-5 relative z-10"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-text-muted">场馆名称</p>
              <p className="text-text-primary font-medium">{report.venueName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-success/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-accent-success" />
            </div>
            <div>
              <p className="text-xs text-text-muted">报告周期</p>
              <p className="text-text-primary font-medium">{getPeriodLabel(report.period)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-info/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-accent-info" />
            </div>
            <div>
              <p className="text-xs text-text-muted">日期范围</p>
              <p className="text-text-primary font-medium font-mono text-sm">
                {report.startDate} ~ {report.endDate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-text-muted">生成时间</p>
              <p className="text-text-primary font-medium font-mono text-sm">{report.generatedAt}</p>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="relative z-10"
      >
        <h2 className="section-title">
          <Activity className="w-5 h-5 text-primary" />
          核心指标分析
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metricConfigs.map((config, idx) => {
            const value = report.metrics[config.key] as number;
            const mom = report.metrics[config.momKey] as number;
            const yoy = report.metrics[config.yoyKey] as number;
            
            return (
              <motion.div
                key={config.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.05 }}
              >
                <StatCard
                  title={config.title}
                  value={value}
                  icon={config.icon}
                  format={config.format}
                  decimals={config.decimals}
                  gradient={config.gradient}
                  mom={mom}
                  yoy={yoy}
                />
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="relative z-10"
      >
        <h2 className="section-title">
          <TrendingUp className="w-5 h-5 text-primary" />
          趋势分析（近12{report.period === 'weekly' ? '周' : report.period === 'monthly' ? '月' : '季度'}）
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-4"
          >
            {attendanceChartOption && (
              <ReactECharts option={attendanceChartOption} style={{ height: '280px' }} />
            )}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55 }}
            className="glass-card p-4"
          >
            {energyChartOption && (
              <ReactECharts option={energyChartOption} style={{ height: '280px' }} />
            )}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card p-4"
          >
            {faultChartOption && (
              <ReactECharts option={faultChartOption} style={{ height: '280px' }} />
            )}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.65 }}
            className="glass-card p-4"
          >
            {revenueChartOption && (
              <ReactECharts option={revenueChartOption} style={{ height: '280px' }} />
            )}
          </motion.div>
        </div>
      </motion.div>

      {problems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="relative z-10"
        >
          <h2 className="section-title">
            <AlertTriangle className="w-5 h-5 text-accent-warning" />
            问题诊断
            <span className="ml-2 px-2 py-0.5 rounded-full bg-accent-danger/20 text-accent-danger text-xs font-medium">
              {problems.length} 项问题
            </span>
          </h2>
          <div className="space-y-3">
            {problems.map((problem, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.75 + idx * 0.1 }}
                className={cn(
                  'glass-card p-4 border-l-4',
                  problem.severity === 'high' ? 'border-accent-danger' :
                  problem.severity === 'medium' ? 'border-accent-warning' :
                  'border-accent-info'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                    problem.severity === 'high' ? 'bg-accent-danger/20' :
                    problem.severity === 'medium' ? 'bg-accent-warning/20' :
                    'bg-accent-info/20'
                  )}>
                    <AlertTriangle className={cn(
                      'w-4 h-4',
                      problem.severity === 'high' ? 'text-accent-danger' :
                      problem.severity === 'medium' ? 'text-accent-warning' :
                      'text-accent-info'
                    )} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-text-primary">{problem.title}</h3>
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs font-medium',
                        problem.severity === 'high' ? 'bg-accent-danger/20 text-accent-danger' :
                        problem.severity === 'medium' ? 'bg-accent-warning/20 text-accent-warning' :
                        'bg-accent-info/20 text-accent-info'
                      )}>
                        {problem.severity === 'high' ? '严重' : problem.severity === 'medium' ? '中等' : '轻微'}
                      </span>
                    </div>
                    <p className="text-text-secondary text-sm">{problem.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="relative z-10"
        >
          <h2 className="section-title">
            <Lightbulb className="w-5 h-5 text-primary" />
            优化建议
          </h2>
          <div className="space-y-3">
            {recommendations.map((rec, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.85 + idx * 0.1 }}
                className="glass-card p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs font-medium',
                        priorityConfig[rec.priority].className
                      )}>
                        {priorityConfig[rec.priority].label}
                      </span>
                    </div>
                    <p className="text-text-primary">{rec.content}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
