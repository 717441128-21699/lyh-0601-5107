import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.locale('zh-cn');
dayjs.extend(relativeTime);

export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

export const formatRelativeTime = (date: string | Date): string => {
  return dayjs(date).fromNow();
};

export const getDateRange = (days: number): { start: string; end: string } => {
  const end = dayjs();
  const start = end.subtract(days - 1, 'day');
  return {
    start: start.format('YYYY-MM-DD'),
    end: end.format('YYYY-MM-DD'),
  };
};

export const getDaysArray = (days: number): string[] => {
  const result: string[] = [];
  const today = dayjs();
  for (let i = days - 1; i >= 0; i--) {
    result.push(today.subtract(i, 'day').format('YYYY-MM-DD'));
  }
  return result;
};

export const getHoursArray = (): string[] => {
  return Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);
};

export const getMonthsArray = (months: number = 12): string[] => {
  const result: string[] = [];
  const today = dayjs();
  for (let i = months - 1; i >= 0; i--) {
    result.push(today.subtract(i, 'month').format('YYYY-MM'));
  }
  return result;
};

export const isToday = (date: string | Date): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

export const getWeekRange = (): { start: string; end: string } => {
  const end = dayjs();
  const start = end.startOf('week');
  return {
    start: start.format('YYYY-MM-DD'),
    end: end.format('YYYY-MM-DD'),
  };
};

export const getMonthRange = (): { start: string; end: string } => {
  const end = dayjs();
  const start = end.startOf('month');
  return {
    start: start.format('YYYY-MM-DD'),
    end: end.format('YYYY-MM-DD'),
  };
};

export const getQuarterRange = (): { start: string; end: string } => {
  const end = dayjs();
  const start = end.startOf('quarter' as any);
  return {
    start: start.format('YYYY-MM-DD'),
    end: end.format('YYYY-MM-DD'),
  };
};

export const generateTimeLabels = (type: 'hourly' | 'daily' | 'monthly'): string[] => {
  switch (type) {
    case 'hourly':
      return getHoursArray();
    case 'daily':
      return getDaysArray(7);
    case 'monthly':
      return getMonthsArray(12);
    default:
      return getDaysArray(7);
  }
};

export const getCurrentSeason = (): string => {
  const month = dayjs().month();
  if (month >= 2 && month <= 4) return '春季';
  if (month >= 5 && month <= 7) return '夏季';
  if (month >= 8 && month <= 10) return '秋季';
  return '冬季';
};
