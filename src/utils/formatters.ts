export const formatPercent = (value: number, decimals: number = 1): string => {
  return `${(value * 100).toFixed(decimals)}%`;
};

export const formatNumber = (value: number, decimals: number = 0): string => {
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
  }).format(value);
};

export const formatEnergy = (value: number): string => {
  if (value >= 10000) {
    return `${(value / 10000).toFixed(2)} 万kWh`;
  }
  return `${value.toFixed(2)} kWh`;
};

export const formatTrend = (value: number): { text: string; positive: boolean } => {
  const percent = (value * 100).toFixed(1);
  if (value > 0) {
    return { text: `+${percent}%`, positive: true };
  }
  return { text: `${percent}%`, positive: value >= 0 };
};

export const getAttendanceLevel = (rate: number): 'excellent' | 'good' | 'normal' | 'low' => {
  if (rate >= 0.8) return 'excellent';
  if (rate >= 0.6) return 'good';
  if (rate >= 0.3) return 'normal';
  return 'low';
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    normal: 'text-accent-success',
    warning: 'text-accent-warning',
    maintenance: 'text-accent-danger',
    excellent: 'text-accent-success',
    good: 'text-accent-info',
    low: 'text-accent-danger',
  };
  return colorMap[status] || 'text-text-secondary';
};

export const getAlertTypeLabel = (type: string): string => {
  const labelMap: Record<string, string> = {
    attendance: '上座率预警',
    fault: '设备故障预警',
    energy: '能耗异常预警',
    safety: '安全预警',
  };
  return labelMap[type] || type;
};

export const getAlertLevelLabel = (level: number): string => {
  const labelMap: Record<number, string> = {
    1: '一级预警',
    2: '二级预警',
    3: '三级预警',
  };
  return labelMap[level] || `${level}级预警`;
};

export const getAlertStatusLabel = (status: string): string => {
  const labelMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    reviewed: '已复核',
    approved: '已批准',
    rejected: '已驳回',
    resolved: '已解决',
  };
  return labelMap[status] || status;
};

export const getStepLabel = (step: string): string => {
  const labelMap: Record<string, string> = {
    venue_confirm: '场馆主管确认',
    region_review: '区域管理员复核',
    headquarters_approve: '总部管理员批准',
  };
  return labelMap[step] || step;
};

export const getVenueTypeLabel = (type: string): string => {
  const labelMap: Record<string, string> = {
    stadium: '体育场',
    arena: '体育馆',
    swimming: '游泳馆',
    comprehensive: '综合馆',
  };
  return labelMap[type] || type;
};

export const getRoleLabel = (role: string): string => {
  const labelMap: Record<string, string> = {
    headquarters: '总部管理员',
    region: '区域管理员',
    venue: '场馆主管',
  };
  return labelMap[role] || role;
};

export const getPeriodLabel = (period: string): string => {
  const labelMap: Record<string, string> = {
    weekly: '周报',
    monthly: '月报',
    quarterly: '季报',
  };
  return labelMap[period] || period;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};
