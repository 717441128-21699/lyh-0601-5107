import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileBarChart,
  Building2,
  Calendar,
  Clock,
  Eye,
  Download,
  PlusCircle,
  X,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  DollarSign,
  Activity,
  AlertTriangle,
  Filter,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useReportStore } from '@/store/useReportStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAlertStore } from '@/store/useAlertStore';
import { cn } from '@/lib/utils';
import { formatPercent, formatNumber, formatCurrency, getPeriodLabel } from '@/utils/formatters';
import type { HealthReport, ReportPeriod } from '@/types';
import LoadingSpinner from '@/components/common/LoadingSpinner';

export default function ReportsList() {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { reports, loading, fetchReports, getFilteredReports, generateReport } = useReportStore();
  const { fetchAlerts } = useAlertStore();
  const [filterVenue, setFilterVenue] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [newReportVenue, setNewReportVenue] = useState('');
  const [newReportPeriod, setNewReportPeriod] = useState<ReportPeriod>('weekly');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (user) {
      fetchReports(user);
      fetchAlerts(user);
    }
  }, [user, fetchReports, fetchAlerts]);

  const filteredReports = getFilteredReports({ venueId: filterVenue, period: filterPeriod });

  const venueOptions = [...new Set(reports.map(r => r.venueName))].map(name => ({
    value: reports.find(r => r.venueName === name)?.venueId || '',
    label: name,
  }));

  const handleGenerateReport = () => {
    if (!newReportVenue) return;
    setIsGenerating(true);
    
    setTimeout(() => {
      const newReport = generateReport(newReportVenue, newReportPeriod);
      setIsGenerating(false);
      setShowGenerateModal(false);
      navigate(`/reports/${newReport.id}`);
    }, 1500);
  };

  const handleExport = (report: HealthReport, e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Export report:', report.id);
  };

  const MetricPreview = ({ icon: Icon, value, label, trend, gradient, inverse }: {
    icon: React.ElementType;
    value: number;
    label: string;
    trend?: number;
    gradient: string;
    inverse?: boolean;
  }) => {
    const getTrendColor = (t: number | undefined) => {
      if (t === undefined) return 'text-text-muted';
      const positive = t > 0;
      if (inverse) {
        return positive ? 'text-accent-danger' : 'text-accent-success';
      }
      return positive ? 'text-accent-success' : 'text-accent-danger';
    };

    return (
      <div className="flex items-center gap-2">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', gradient)}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-text-primary font-mono">{formatPercent(value, 1)}</p>
          {trend !== undefined && (
            <div className={cn('flex items-center gap-0.5 text-xs', getTrendColor(trend))}>
              {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{trend > 0 ? '+' : ''}{(trend * 100).toFixed(1)}%</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const GenerateModal = () => (
    <AnimatePresence>
      {showGenerateModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowGenerateModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card w-full max-w-md"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                  <PlusCircle className="w-6 h-6 text-primary" />
                  生成新报告
                </h2>
                <button
                  onClick={() => setShowGenerateModal(false)}
                  className="p-2 hover:bg-background-light rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm text-text-secondary block mb-2">选择场馆</label>
                <select
                  value={newReportVenue}
                  onChange={e => setNewReportVenue(e.target.value)}
                  className="input-field"
                >
                  <option value="">请选择场馆</option>
                  {venueOptions.map(v => (
                    <option key={v.value} value={v.value}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-text-secondary block mb-2">报告周期</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['weekly', 'monthly', 'quarterly'] as ReportPeriod[]).map(period => (
                    <button
                      key={period}
                      onClick={() => setNewReportPeriod(period)}
                      className={cn(
                        'py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                        newReportPeriod === period
                          ? 'bg-primary/20 border-primary text-primary'
                          : 'border-border text-text-secondary hover:border-primary/50'
                      )}
                    >
                      {getPeriodLabel(period)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex justify-end gap-3">
              <button
                onClick={() => setShowGenerateModal(false)}
                className="btn-secondary"
                disabled={isGenerating}
              >
                取消
              </button>
              <button
                onClick={handleGenerateReport}
                className="btn-primary"
                disabled={isGenerating || !newReportVenue}
              >
                {isGenerating ? (
                  <>
                    <LoadingSpinner size="sm" />
                    生成中...
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    生成报告
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <FileBarChart className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gradient">健康报告</h1>
          </div>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="btn-primary"
          >
            <PlusCircle className="w-4 h-4" />
            生成新报告
          </button>
        </div>
        <p className="text-text-secondary text-sm">
          查看和分析各场馆运营健康报告
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4 relative z-10"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-text-muted" />
            <span className="text-sm text-text-secondary">筛选:</span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-text-muted" />
            <select
              value={filterVenue}
              onChange={e => setFilterVenue(e.target.value)}
              className="input-field w-48"
            >
              <option value="all">全部场馆</option>
              {venueOptions.map(v => (
                <option key={v.value} value={v.value}>{v.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-text-muted" />
            <select
              value={filterPeriod}
              onChange={e => setFilterPeriod(e.target.value)}
              className="input-field w-32"
            >
              <option value="all">全部周期</option>
              <option value="weekly">周报</option>
              <option value="monthly">月报</option>
              <option value="quarterly">季报</option>
            </select>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner />
          <p className="text-text-secondary ml-3">加载报告中...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 text-center"
        >
          <FileBarChart className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
          <p className="text-text-secondary text-lg">暂无健康报告</p>
          <p className="text-text-muted text-sm mt-2">点击右上角"生成新报告"按钮创建报告</p>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10"
        >
          {filteredReports.map(report => (
            <motion.div
              key={report.id}
              variants={cardVariants}
              onClick={() => navigate(`/reports/${report.id}`)}
              className="glass-card-hover p-5 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Building2 className="w-4 h-4 text-primary" />
                    <h3 className="font-semibold text-text-primary group-hover:text-primary transition-colors">
                      {report.venueName}
                    </h3>
                  </div>
                  <span className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                    report.period === 'weekly' ? 'bg-accent-info/20 text-accent-info' :
                    report.period === 'monthly' ? 'bg-accent-success/20 text-accent-success' :
                    'bg-purple-500/20 text-purple-400'
                  )}>
                    <Calendar className="w-3 h-3" />
                    {getPeriodLabel(report.period)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">报告周期</span>
                  <span className="text-text-primary font-mono">
                    {report.startDate} ~ {report.endDate}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">生成时间</span>
                  <span className="text-text-primary font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {report.generatedAt}
                  </span>
                </div>
              </div>

              <div className="border-t border-border/50 pt-4 mb-4">
                <p className="text-xs text-text-muted mb-3">核心指标概览</p>
                <div className="grid grid-cols-2 gap-3">
                  <MetricPreview
                    icon={Users}
                    value={report.metrics.avgAttendanceRate}
                    label="平均上座率"
                    trend={report.metrics.momAttendance}
                    gradient="bg-gradient-to-br from-cyan-500 to-cyan-600"
                  />
                  <MetricPreview
                    icon={Activity}
                    value={report.metrics.avgFaultRate}
                    label="平均故障率"
                    trend={report.metrics.momEnergy}
                    gradient="bg-gradient-to-br from-red-500 to-red-600"
                    inverse
                  />
                  <MetricPreview
                    icon={Zap}
                    value={report.metrics.avgEnergyIntensity}
                    label="能耗强度"
                    trend={report.metrics.momEnergy}
                    gradient="bg-gradient-to-br from-amber-500 to-amber-600"
                    inverse
                  />
                  <MetricPreview
                    icon={DollarSign}
                    value={report.metrics.avgSatisfaction / 5}
                    label="满意度"
                    trend={report.metrics.momSatisfaction}
                    gradient="bg-gradient-to-br from-emerald-500 to-emerald-600"
                  />
                </div>
              </div>

              <div className="border-t border-border/50 pt-4">
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center">
                    <p className="text-xs text-text-muted">赛事活动</p>
                    <p className="text-lg font-bold text-text-primary font-mono">{report.metrics.totalEvents}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-text-muted">总营收</p>
                    <p className="text-lg font-bold text-accent-success font-mono">
                      {(report.metrics.totalRevenue / 10000).toFixed(1)}万
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
                <button
                  onClick={() => navigate(`/reports/${report.id}`)}
                  className="btn-primary flex-1 text-sm justify-center"
                >
                  <Eye className="w-4 h-4" />
                  查看详情
                </button>
                <button
                  onClick={(e) => handleExport(report, e)}
                  className="btn-secondary flex-1 text-sm justify-center"
                >
                  <Download className="w-4 h-4" />
                  导出
                </button>
              </div>

              {report.recommendations && report.recommendations.length > 0 && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-accent-warning flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-text-secondary line-clamp-2">
                      {report.recommendations[0]}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      )}

      <GenerateModal />
    </div>
  );
}
