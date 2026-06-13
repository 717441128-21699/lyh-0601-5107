import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Upload,
  Download,
  FileSpreadsheet,
  TrendingUp,
  Lightbulb,
  Zap,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Eye,
  PlayCircle,
  X,
  Users,
  Shield,
  Headphones,
  Wrench,
  Ticket,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useReportStore } from '@/store/useReportStore';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { formatNumber, formatCurrency, formatPercent } from '@/utils/formatters';
import type { EventPlan, EventAnalysis } from '@/types';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const statusConfig = {
  draft: { label: '待分析', className: 'status-warning', icon: Clock },
  analyzed: { label: '已分析', className: 'status-info', icon: CheckCircle2 },
  confirmed: { label: '已确认', className: 'status-success', icon: CheckCircle2 },
};

export default function Events() {
  const user = useAuthStore(state => state.user);
  const { events, loading, fetchEvents, analyzeEvent, confirmEvent, getFilteredEvents } = useReportStore();
  const [isDragOver, setIsDragOver] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventPlan | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterVenue, setFilterVenue] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    if (user) {
      fetchEvents(user);
    }
  }, [user, fetchEvents]);

  const filteredEvents = getFilteredEvents({ venueId: filterVenue, status: filterStatus }).filter(e =>
    e.eventName.toLowerCase().includes(searchText.toLowerCase()) ||
    e.venueName.toLowerCase().includes(searchText.toLowerCase())
  );

  const venueOptions = [...new Set(events.map(e => e.venueName))].map(name => ({
    value: events.find(e => e.venueName === name)?.venueId || '',
    label: name,
  }));

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      parseExcel(files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      parseExcel(files[0]);
    }
  };

  const parseExcel = async (file: File) => {
    setIsParsing(true);
    setParseProgress(0);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet);

      const totalRows = jsonData.length;
      for (let i = 0; i < totalRows; i++) {
        await new Promise(resolve => setTimeout(resolve, 50));
        setParseProgress(Math.round(((i + 1) / totalRows) * 100));
      }

      console.log('Parsed data:', jsonData);
    } catch (error) {
      console.error('Parse error:', error);
    } finally {
      setIsParsing(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        '赛事名称': '示例赛事',
        '场馆': '示例场馆',
        '类型': '体育赛事',
        '开始日期': '2024-01-01',
        '结束日期': '2024-01-02',
        '预计观众': 10000,
      },
    ];
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '赛事计划');
    XLSX.writeFile(wb, '赛事计划模板.xlsx');
  };

  const handleAnalyze = (event: EventPlan) => {
    setSelectedEvent(event);
    const success = analyzeEvent(event.id);
    if (success) {
      const updatedEvent = events.find(e => e.id === event.id);
      if (updatedEvent?.analysis) {
        setSelectedEvent(updatedEvent);
      }
    }
    setShowAnalysisModal(true);
  };

  const handleConfirm = (eventId: string) => {
    confirmEvent(eventId);
  };

  const handleViewDetail = (event: EventPlan) => {
    setSelectedEvent(event);
    setShowDetailModal(true);
  };

  const AnalysisModal = () => {
    if (!selectedEvent?.analysis) return null;
    const analysis = selectedEvent.analysis;

    return (
      <AnimatePresence>
        {showAnalysisModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAnalysisModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                      <Lightbulb className="w-6 h-6 text-primary" />
                      智能分析结果
                    </h2>
                    <p className="text-text-secondary text-sm mt-1">
                      {selectedEvent.eventName} · {selectedEvent.venueName}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAnalysisModal(false)}
                    className="p-2 hover:bg-background-light rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-text-primary">客流预测</h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-text-secondary text-sm">预测观众</span>
                        <span className="text-text-primary font-mono font-bold">{formatNumber(analysis.predictedAudience)} 人</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary text-sm">观众缺口</span>
                        <span className={cn(
                          'font-mono font-bold',
                          analysis.audienceGap >= 0 ? 'text-accent-success' : 'text-accent-danger'
                        )}>
                          {analysis.audienceGap >= 0 ? '+' : ''}{formatNumber(analysis.audienceGap)} 人
                        </span>
                      </div>
                      <div className="w-full bg-background-light rounded-full h-2 mt-2">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-accent-info"
                          style={{ width: `${Math.min((analysis.predictedAudience / selectedEvent.expectedAudience) * 100, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-text-muted mt-1">
                        预期上座率: {formatPercent(Math.min(analysis.predictedAudience / selectedEvent.expectedAudience, 1))}
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <DollarSign className="w-5 h-5 text-accent-success" />
                      <h3 className="font-semibold text-text-primary">预期收益</h3>
                    </div>
                    <div className="text-3xl font-bold text-gradient font-mono">
                      {formatCurrency(analysis.expectedRevenue)}
                    </div>
                    <div className="flex items-center gap-1 mt-2 text-accent-success text-sm">
                      <TrendingUp className="w-4 h-4" />
                      <span>较同类赛事提升 12.5%</span>
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card p-4"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Ticket className="w-5 h-5 text-purple-400" />
                    <h3 className="font-semibold text-text-primary">开放策略推荐</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-text-secondary mb-2">推荐开放区域</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.openStrategy.recommendedAreas.map((area, idx) => (
                          <span key={idx} className="px-2 py-1 bg-primary/20 text-primary rounded text-sm">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary mb-2">人员配置</p>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-accent-info" />
                          <span className="text-text-secondary text-sm">安保:</span>
                          <span className="text-text-primary font-mono">{analysis.openStrategy.staffAllocation.security} 人</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Headphones className="w-4 h-4 text-accent-success" />
                          <span className="text-text-secondary text-sm">服务:</span>
                          <span className="text-text-primary font-mono">{analysis.openStrategy.staffAllocation.service} 人</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Wrench className="w-4 h-4 text-accent-warning" />
                          <span className="text-text-secondary text-sm">技术:</span>
                          <span className="text-text-primary font-mono">{analysis.openStrategy.staffAllocation.technical} 人</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary mb-2">票价建议</p>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-text-secondary text-sm">VIP:</span>
                          <span className="text-text-primary font-mono">¥{formatNumber(analysis.openStrategy.ticketPricing.vip)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary text-sm">标准:</span>
                          <span className="text-text-primary font-mono">¥{formatNumber(analysis.openStrategy.ticketPricing.standard)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary text-sm">经济:</span>
                          <span className="text-text-primary font-mono">¥{formatNumber(analysis.openStrategy.ticketPricing.economy)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="glass-card p-4"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Zap className="w-5 h-5 text-accent-warning" />
                    <h3 className="font-semibold text-text-primary">能耗优化方案</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-text-secondary text-sm">预计能耗</span>
                        <span className="text-text-primary font-mono font-bold">{formatNumber(analysis.energyPlan.estimatedConsumption)} kWh</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary text-sm">峰值负荷</span>
                        <span className="text-text-primary font-mono font-bold">{formatNumber(analysis.energyPlan.peakLoad)} kW</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary text-sm">预计费用</span>
                        <span className="text-text-primary font-mono font-bold">{formatCurrency(analysis.energyPlan.estimatedCost)}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary mb-2">优化措施</p>
                      <ul className="space-y-2">
                        {analysis.energyPlan.optimizationMeasures.map((measure, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-text-primary">
                            <CheckCircle2 className="w-4 h-4 text-accent-success flex-shrink-0 mt-0.5" />
                            {measure}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="glass-card p-4 border-l-4 border-accent-warning"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-accent-warning" />
                    <h3 className="font-semibold text-text-primary">风险因素</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis.riskFactors.map((risk, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-text-secondary">
                        <span className="w-5 h-5 rounded-full bg-accent-warning/20 text-accent-warning flex items-center justify-center flex-shrink-0 text-xs font-bold">
                          {idx + 1}
                        </span>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>

              <div className="p-6 border-t border-border flex justify-end gap-3">
                <button
                  onClick={() => setShowAnalysisModal(false)}
                  className="btn-secondary"
                >
                  关闭
                </button>
                {selectedEvent.status === 'analyzed' && (
                  <button
                    onClick={() => {
                      handleConfirm(selectedEvent.id);
                      setShowAnalysisModal(false);
                    }}
                    className="btn-primary"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    确认赛事
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  const DetailModal = () => {
    if (!selectedEvent) return null;

    return (
      <AnimatePresence>
        {showDetailModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-primary" />
                    赛事详情
                  </h2>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="p-2 hover:bg-background-light rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-text-secondary mb-1">赛事名称</p>
                    <p className="text-text-primary font-medium">{selectedEvent.eventName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">赛事类型</p>
                    <p className="text-text-primary font-medium">{selectedEvent.eventType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">举办场馆</p>
                    <p className="text-text-primary font-medium">{selectedEvent.venueName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">当前状态</p>
                    {(() => {
                      const config = statusConfig[selectedEvent.status];
                      const Icon = config.icon;
                      return (
                        <span className={config.className}>
                          <Icon className="w-3 h-3" />
                          {config.label}
                        </span>
                      );
                    })()}
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">开始日期</p>
                    <p className="text-text-primary font-medium font-mono">{selectedEvent.startDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">结束日期</p>
                    <p className="text-text-primary font-medium font-mono">{selectedEvent.endDate}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-text-secondary mb-1">预计观众</p>
                    <p className="text-text-primary font-medium font-mono">{formatNumber(selectedEvent.expectedAudience)} 人</p>
                  </div>
                </div>

                {selectedEvent.analysis && (
                  <div className="mt-6 pt-4 border-t border-border">
                    <h3 className="font-semibold text-text-primary mb-3">分析结果摘要</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">预测观众</span>
                        <span className="text-text-primary font-mono">{formatNumber(selectedEvent.analysis.predictedAudience)} 人</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">预期收益</span>
                        <span className="text-text-primary font-mono">{formatCurrency(selectedEvent.analysis.expectedRevenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">预计能耗</span>
                        <span className="text-text-primary font-mono">{formatNumber(selectedEvent.analysis.energyPlan.estimatedConsumption)} kWh</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">风险数量</span>
                        <span className="text-text-primary font-mono">{selectedEvent.analysis.riskFactors.length} 项</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-border flex justify-end gap-3">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="btn-secondary"
                >
                  关闭
                </button>
                {selectedEvent.status === 'draft' && (
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      handleAnalyze(selectedEvent);
                    }}
                    className="btn-primary"
                  >
                    <PlayCircle className="w-4 h-4" />
                    开始分析
                  </button>
                )}
                {selectedEvent.status === 'analyzed' && (
                  <button
                    onClick={() => {
                      handleConfirm(selectedEvent.id);
                      setShowDetailModal(false);
                    }}
                    className="btn-primary"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    确认赛事
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10"
      >
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-gradient">赛事计划管理</h1>
        </div>
        <p className="text-text-secondary text-sm">
          批量导入赛事计划，智能分析赛事运营方案
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1 space-y-4"
        >
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              数据导入
            </h2>

            <div
              className={cn(
                'relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer',
                isDragOver
                  ? 'border-primary bg-primary/10 shadow-glow'
                  : 'border-border hover:border-primary/50 hover:bg-background-light/50',
                isParsing && 'opacity-50 pointer-events-none'
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <input
                id="file-upload"
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFileSelect}
                disabled={isParsing}
              />
              <motion.div
                animate={isDragOver ? { scale: 1.1 } : { scale: 1 }}
                className="mb-4"
              >
                <Upload className={cn(
                  'w-12 h-12 mx-auto mb-2 transition-colors',
                  isDragOver ? 'text-primary' : 'text-text-muted'
                )} />
              </motion.div>
              <p className="text-text-primary font-medium mb-1">
                {isDragOver ? '释放文件以上传' : '拖拽 Excel 文件到此处'}
              </p>
              <p className="text-text-muted text-sm mb-4">
                或点击选择文件，支持 .xlsx / .xls 格式
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  document.getElementById('file-upload')?.click();
                }}
                className="btn-primary mx-auto"
                disabled={isParsing}
              >
                <FileSpreadsheet className="w-4 h-4" />
                选择文件
              </button>
            </div>

            {isParsing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4"
              >
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-text-secondary flex items-center gap-2">
                    <LoadingSpinner size="sm" />
                    正在解析...
                  </span>
                  <span className="text-primary font-mono">{parseProgress}%</span>
                </div>
                <div className="w-full bg-background-light rounded-full h-2">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent-info"
                    initial={{ width: 0 }}
                    animate={{ width: `${parseProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            )}

            <div className="mt-4 pt-4 border-t border-border">
              <button
                onClick={downloadTemplate}
                className="btn-secondary w-full"
              >
                <Download className="w-4 h-4" />
                下载导入模板
              </button>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-semibold text-text-primary mb-4">筛选条件</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-text-secondary block mb-2">场馆</label>
                <select
                  value={filterVenue}
                  onChange={e => setFilterVenue(e.target.value)}
                  className="input-field"
                >
                  <option value="all">全部场馆</option>
                  {venueOptions.map(v => (
                    <option key={v.value} value={v.value}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-text-secondary block mb-2">状态</label>
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="input-field"
                >
                  <option value="all">全部状态</option>
                  <option value="draft">待分析</option>
                  <option value="analyzed">已分析</option>
                  <option value="confirmed">已确认</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="glass-card">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">
                赛事列表
                <span className="text-text-muted text-sm ml-2 font-normal">
                  共 {filteredEvents.length} 条
                </span>
              </h2>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  placeholder="搜索赛事名称或场馆..."
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  className="input-field pl-9 w-64"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-background-light/50">
                    <th className="text-left p-4 text-sm font-medium text-text-secondary">赛事名称</th>
                    <th className="text-left p-4 text-sm font-medium text-text-secondary">场馆</th>
                    <th className="text-left p-4 text-sm font-medium text-text-secondary">类型</th>
                    <th className="text-left p-4 text-sm font-medium text-text-secondary">日期</th>
                    <th className="text-left p-4 text-sm font-medium text-text-secondary">状态</th>
                    <th className="text-left p-4 text-sm font-medium text-text-secondary">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center">
                        <LoadingSpinner />
                        <p className="text-text-secondary mt-2">加载中...</p>
                      </td>
                    </tr>
                  ) : filteredEvents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center">
                        <Calendar className="w-12 h-12 text-text-muted mx-auto mb-2 opacity-50" />
                        <p className="text-text-secondary">暂无赛事数据</p>
                      </td>
                    </tr>
                  ) : (
                    filteredEvents.map((event, idx) => {
                      const config = statusConfig[event.status];
                      const StatusIcon = config.icon;
                      return (
                        <motion.tr
                          key={event.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-b border-border/50 hover:bg-background-light/30 transition-colors"
                        >
                          <td className="p-4">
                            <p className="font-medium text-text-primary">{event.eventName}</p>
                          </td>
                          <td className="p-4">
                            <p className="text-text-secondary text-sm">{event.venueName}</p>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-1 bg-background-light rounded text-sm text-text-secondary">
                              {event.eventType}
                            </span>
                          </td>
                          <td className="p-4">
                            <p className="text-text-secondary text-sm font-mono">
                              {event.startDate}
                              {event.endDate !== event.startDate && (
                                <><br />~ {event.endDate}</>
                              )}
                            </p>
                          </td>
                          <td className="p-4">
                            <span className={config.className}>
                              <StatusIcon className="w-3 h-3" />
                              {config.label}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              {event.status === 'draft' && (
                                <button
                                  onClick={() => handleAnalyze(event)}
                                  className="btn-primary text-xs px-2.5 py-1.5"
                                >
                                  <PlayCircle className="w-3 h-3" />
                                  分析
                                </button>
                              )}
                              <button
                                onClick={() => handleViewDetail(event)}
                                className="btn-secondary text-xs px-2.5 py-1.5"
                              >
                                <Eye className="w-3 h-3" />
                                详情
                              </button>
                              {event.status === 'analyzed' && (
                                <button
                                  onClick={() => handleConfirm(event.id)}
                                  className="text-xs px-2.5 py-1.5 bg-accent-success/20 hover:bg-accent-success/30 text-accent-success rounded-lg transition-colors flex items-center gap-1"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  确认
                                </button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>

      <AnalysisModal />
      <DetailModal />
    </div>
  );
}
