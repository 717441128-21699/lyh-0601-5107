import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactECharts from 'echarts-for-react';
import {
  ArrowLeft,
  AlertTriangle,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Send,
  User,
  Calendar,
  MessageSquare,
  Activity,
  Lightbulb,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAlertStore } from '@/store/useAlertStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useChartTheme } from '@/hooks/useChartTheme';
import { canApproveStep } from '@/utils/permission';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Empty from '@/components/Empty';
import { cn } from '@/lib/utils';
import {
  getAlertTypeLabel,
  getAlertLevelLabel,
  getAlertStatusLabel,
  getStepLabel,
  formatPercent,
} from '@/utils/formatters';
import { getDaysArray } from '@/utils/dateUtils';
import type { Alert, ApprovalStep, ApprovalRecord } from '@/types';

const levelColors: Record<number, { bg: string; text: string; border: string; glow: string }> = {
  1: {
    bg: 'bg-accent-danger/20',
    text: 'text-accent-danger',
    border: 'border-accent-danger/50',
    glow: 'shadow-[0_0_30px_rgba(239,68,68,0.5)]',
  },
  2: {
    bg: 'bg-accent-warning/20',
    text: 'text-accent-warning',
    border: 'border-accent-warning/50',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.5)]',
  },
  3: {
    bg: 'bg-accent-info/20',
    text: 'text-accent-info',
    border: 'border-accent-info/50',
    glow: 'shadow-[0_0_30px_rgba(59,130,246,0.5)]',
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

const stepOrder: ApprovalStep[] = ['venue_confirm', 'region_review', 'headquarters_approve'];

const suggestions: Record<string, string[]> = {
  attendance: [
    '建议增加周末赛事活动，提升场馆利用率',
    '推出会员优惠套餐，吸引长期客户',
    '加强社交媒体宣传，提高场馆知名度',
    '与周边企业合作，开展团体活动',
    '优化票价策略，实行分时段定价',
  ],
  fault: [
    '立即安排技术人员对故障设备进行检修',
    '建立设备定期巡检制度，预防故障发生',
    '备齐关键设备的备用零部件',
    '考虑对老旧设备进行升级换代',
    '建立设备维护档案，跟踪维护记录',
  ],
  energy: [
    '进行能源审计，找出高能耗环节',
    '更换节能照明设备，降低照明能耗',
    '优化空调系统运行策略，实行分区域控制',
    '建立能耗监控系统，实时跟踪能耗数据',
    '考虑引入可再生能源，降低能源成本',
  ],
  safety: [
    '立即增派安保人员，加强现场巡逻',
    '检查安防监控系统，确保正常运行',
    '完善应急预案，组织应急演练',
    '加强出入口管理，严格人员登记',
    '与当地警方建立联动机制，保障安全',
  ],
};

export default function AlertDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { getAlertById, approveAlert, rejectAlert, loading, fetchAlerts } = useAlertStore();
  const { getLineChartOption } = useChartTheme();

  const [alert, setAlert] = useState<Alert | undefined>(undefined);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      fetchAlerts(user);
    }
  }, [user, fetchAlerts]);

  useEffect(() => {
    if (id) {
      const found = getAlertById(id);
      setAlert(found);
    }
  }, [id, getAlertById]);

  const canApprove = useMemo(() => {
    if (!user || !alert) return false;
    if (alert.status === 'rejected' || alert.status === 'resolved' || alert.status === 'approved') {
      return false;
    }
    return canApproveStep(user, alert.currentStep);
  }, [user, alert]);

  const attendance7DaysOption = useMemo(() => {
    if (!alert?.triggerData?.attendanceRate) return null;
    const days = getDaysArray(7);
    const labels = days.map((d) => d.slice(5));
    const data = alert.triggerData.attendanceRate.map((v) => Number((v * 100).toFixed(1)));

    return getLineChartOption('连续7天上座率趋势', labels, [
      {
        name: '上座率',
        data,
        color: '#EF4444',
      },
    ]);
  }, [alert, getLineChartOption]);

  const historical30DaysOption = useMemo(() => {
    if (!alert) return null;
    const days = getDaysArray(30);
    const labels = days.filter((_, i) => i % 5 === 0).map((d) => d.slice(5));

    const attendanceData = Array.from({ length: 7 }, (_, i) => {
      if (i < 6) return Math.random() * 20 + 50;
      return (alert.triggerData.attendanceRate?.[6] || 0.25) * 100;
    });

    const fullAttendanceData = Array.from({ length: 30 }, () => Math.random() * 20 + 50);
    fullAttendanceData.splice(23, 7, ...attendanceData);

    const filteredData = fullAttendanceData.filter((_, i) => i % 5 === 0);

    return getLineChartOption('近30天上座率趋势', labels, [
      {
        name: '上座率',
        data: filteredData,
        color: '#06B6D4',
      },
      {
        name: '预警阈值',
        data: filteredData.map(() => 30),
        color: '#EF4444',
      },
    ]);
  }, [alert, getLineChartOption]);

  const getStepApproval = (step: ApprovalStep): ApprovalRecord | undefined => {
    if (!alert) return undefined;
    return alert.approvalHistory.find((h) => h.step === step);
  };

  const isStepCompleted = (step: ApprovalStep): boolean => {
    if (!alert) return false;
    const stepIndex = stepOrder.indexOf(step);
    const currentIndex = stepOrder.indexOf(alert.currentStep);
    return stepIndex < currentIndex || alert.status === 'approved' || alert.status === 'resolved';
  };

  const isStepCurrent = (step: ApprovalStep): boolean => {
    if (!alert) return false;
    return alert.currentStep === step && alert.status !== 'rejected' && alert.status !== 'resolved' && alert.status !== 'approved';
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleApprove = async () => {
    if (!id || !user || !comment.trim()) {
      showNotification('error', '请填写审批意见');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const success = approveAlert(id, user, comment);
      if (success) {
        showNotification('success', '审批通过');
        setComment('');
        const updated = getAlertById(id);
        setAlert(updated);
      } else {
        showNotification('error', '审批失败，您可能没有权限或预警已处理');
      }
    } catch (error) {
      showNotification('error', '审批失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!id || !user || !comment.trim()) {
      showNotification('error', '请填写审批意见');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const success = rejectAlert(id, user, comment);
      if (success) {
        showNotification('success', '已驳回');
        setComment('');
        const updated = getAlertById(id);
        setAlert(updated);
      } else {
        showNotification('error', '驳回失败，您可能没有权限或预警已处理');
      }
    } catch (error) {
      showNotification('error', '驳回失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container min-h-screen bg-grid flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="page-container min-h-screen bg-grid flex items-center justify-center">
        <Empty message="预警不存在或已被删除" />
      </div>
    );
  }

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
    show: { opacity: 1, y: 0 },
  };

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
        className="flex items-center gap-4 mb-6 relative z-10"
      >
        <button
          onClick={() => navigate('/alerts')}
          className="btn-secondary text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          返回列表
        </button>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-gradient">预警详情</h1>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border',
                levelColors[alert.level].bg,
                levelColors[alert.level].text,
                levelColors[alert.level].border,
                levelColors[alert.level].glow
              )}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {getAlertLevelLabel(alert.level)}
            </span>
            <span className={statusColors[alert.status] || 'status-info'}>
              {getAlertStatusLabel(alert.status)}
            </span>
          </div>
          <p className="text-text-secondary text-sm">
            预警编号: {alert.id}
          </p>
        </div>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10"
      >
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <motion.div variants={itemVariants} className="glass-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary" />
              预警基本信息
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className={cn('w-5 h-5', levelColors[alert.level].text)} />
                </div>
                <div>
                  <p className="text-sm text-text-muted mb-1">预警级别</p>
                  <p className={cn('font-medium', levelColors[alert.level].text)}>
                    {getAlertLevelLabel(alert.level)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-text-muted mb-1">预警类型</p>
                  <p className="font-medium text-text-primary">
                    {getAlertTypeLabel(alert.type)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-text-muted mb-1">场馆名称</p>
                  <p className="font-medium text-text-primary">{alert.venueName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-text-muted mb-1">触发时间</p>
                  <p className="font-medium text-text-primary font-mono">{alert.triggeredAt}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-background-light/50 rounded-lg border border-border/50">
              <p className="text-sm text-text-muted mb-2">预警描述</p>
              <p className="text-text-primary">{alert.description}</p>
              {alert.triggerData.consecutiveDays && (
                <p className="text-sm text-accent-warning mt-2">
                  连续 {alert.triggerData.consecutiveDays} 天触发预警条件
                </p>
              )}
              {alert.triggerData.faultRate && (
                <p className="text-sm text-accent-warning mt-2">
                  当前故障率: {formatPercent(alert.triggerData.faultRate)}
                </p>
              )}
            </div>
          </motion.div>

          {attendance7DaysOption && (
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                触发条件分析
              </h2>
              <ReactECharts
                option={attendance7DaysOption}
                style={{ height: '300px' }}
                opts={{ renderer: 'canvas' }}
              />
            </motion.div>
          )}

          <motion.div variants={itemVariants} className="glass-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              历史数据对比
            </h2>
            {historical30DaysOption && (
              <ReactECharts
                option={historical30DaysOption}
                style={{ height: '300px' }}
                opts={{ renderer: 'canvas' }}
              />
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="glass-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-accent-warning" />
              建议措施
            </h2>
            <div className="space-y-3">
              {suggestions[alert.type]?.map((suggestion, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 p-4 bg-background-light/30 rounded-lg border border-border/30 hover:border-primary/30 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-accent-warning/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-accent-warning">{index + 1}</span>
                  </div>
                  <p className="text-text-secondary">{suggestion}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-6">
          <motion.div variants={itemVariants} className="glass-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              审批流程
            </h2>

            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

              {stepOrder.map((step, index) => {
                const approval = getStepApproval(step);
                const completed = isStepCompleted(step);
                const current = isStepCurrent(step);

                return (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.15 }}
                    className="relative mb-8 last:mb-0"
                  >
                    <div
                      className={cn(
                        'absolute left-0 w-10 h-10 rounded-full flex items-center justify-center border-2 z-10',
                        completed
                          ? 'bg-accent-success border-accent-success'
                          : current
                          ? 'bg-primary border-primary shadow-[0_0_20px_rgba(6,182,212,0.5)]'
                          : 'bg-background-light border-border'
                      )}
                    >
                      {completed ? (
                        <CheckCircle className="w-5 h-5 text-white" />
                      ) : current ? (
                        <div className="w-3 h-3 rounded-full bg-white animate-ping absolute" />
                      ) : (
                        <span className="text-sm font-medium text-text-muted">{index + 1}</span>
                      )}
                    </div>

                    <div className="ml-16">
                      <div className="flex items-center gap-2 mb-1">
                        <h3
                          className={cn(
                            'font-semibold',
                            completed
                              ? 'text-accent-success'
                              : current
                              ? 'text-primary'
                              : 'text-text-muted'
                          )}
                        >
                          {getStepLabel(step)}
                        </h3>
                        {current && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                            当前步骤
                          </span>
                        )}
                      </div>

                      {approval ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-text-secondary">
                            <User className="w-3.5 h-3.5" />
                            <span>{approval.userName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-text-muted">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{approval.createdAt}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded text-xs font-medium',
                                approval.decision === 'reject'
                                  ? 'bg-accent-danger/20 text-accent-danger'
                                  : 'bg-accent-success/20 text-accent-success'
                              )}
                            >
                              {approval.decision === 'reject' ? '驳回' : '通过'}
                            </span>
                          </div>
                          {approval.comment && (
                            <div className="p-3 bg-background-light/50 rounded-lg border border-border/30">
                              <div className="flex items-start gap-2">
                                <MessageSquare className="w-4 h-4 text-text-muted mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-text-secondary">{approval.comment}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-text-muted">
                          {current ? '等待审批...' : '未开始'}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {canApprove && (
            <motion.div
              variants={itemVariants}
              className="glass-card p-6 border-2 border-primary/30"
            >
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-primary" />
                审批操作
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-text-secondary mb-2">
                    审批意见 <span className="text-accent-danger">*</span>
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="请输入审批意见..."
                    rows={4}
                    className="input-field resize-none"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleApprove}
                    disabled={isSubmitting || !comment.trim()}
                    className="btn-primary flex-1 justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        处理中...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        {alert.currentStep === 'venue_confirm' ? '确认' : '批准'}
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={isSubmitting || !comment.trim()}
                    className="btn-danger flex-1 justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        处理中...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        驳回
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-text-muted text-center">
                  当前身份: {user?.name} ({user?.role === 'venue' ? '场馆主管' : user?.role === 'region' ? '区域管理员' : '总部管理员'})
                </p>
              </div>
            </motion.div>
          )}

          {alert.approvalHistory.length > 0 && (
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                操作记录
              </h2>

              <div className="relative">
                <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />

                <div className="space-y-4">
                  {[...alert.approvalHistory]
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((record, index) => (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative pl-8"
                      >
                        <div
                          className={cn(
                            'absolute left-0 w-6 h-6 rounded-full flex items-center justify-center',
                            record.decision === 'reject'
                              ? 'bg-accent-danger/20'
                              : 'bg-accent-success/20'
                          )}
                        >
                          {record.decision === 'reject' ? (
                            <XCircle className="w-3 h-3 text-accent-danger" />
                          ) : (
                            <CheckCircle className="w-3 h-3 text-accent-success" />
                          )}
                        </div>

                        <div className="p-3 bg-background-light/30 rounded-lg border border-border/30">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-text-muted" />
                              <span className="text-sm font-medium text-text-primary">
                                {record.userName}
                              </span>
                              <span
                                className={cn(
                                  'text-xs px-1.5 py-0.5 rounded',
                                  record.decision === 'reject'
                                    ? 'bg-accent-danger/20 text-accent-danger'
                                    : 'bg-accent-success/20 text-accent-success'
                                )}
                              >
                                {record.decision === 'reject' ? '驳回' : '通过'}
                              </span>
                            </div>
                            <span className="text-xs text-text-muted font-mono">
                              {record.createdAt}
                            </span>
                          </div>
                          <p className="text-xs text-text-secondary mb-1">
                            {getStepLabel(record.step)}
                          </p>
                          {record.comment && (
                            <p className="text-sm text-text-secondary">{record.comment}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
