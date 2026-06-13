import type {
  Venue,
  User,
  RealTimeMetrics,
  HistoricalMetrics,
  Alert,
  HealthReport,
  EventPlan,
  ProvinceSummary,
  EnergyRankingItem,
  EnergyDistribution,
  FeedbackData,
  Notification,
} from '../types';
import { getDaysArray, getHoursArray, formatDate, formatDateTime } from '../utils/dateUtils';

const provinces = [
  '北京市', '上海市', '广东省', '江苏省', '浙江省', '山东省',
  '四川省', '湖北省', '湖南省', '河南省', '福建省', '陕西省',
  '辽宁省', '重庆市', '天津市', '安徽省', '江西省', '河北省',
];

const cities: Record<string, string[]> = {
  '北京市': ['北京市'],
  '上海市': ['上海市'],
  '广东省': ['广州市', '深圳市', '东莞市'],
  '江苏省': ['南京市', '苏州市', '无锡市'],
  '浙江省': ['杭州市', '宁波市', '温州市'],
  '山东省': ['济南市', '青岛市', '烟台市'],
  '四川省': ['成都市', '绵阳市', '德阳市'],
  '湖北省': ['武汉市', '宜昌市', '襄阳市'],
  '湖南省': ['长沙市', '株洲市', '湘潭市'],
  '河南省': ['郑州市', '洛阳市', '开封市'],
  '福建省': ['福州市', '厦门市', '泉州市'],
  '陕西省': ['西安市', '咸阳市', '宝鸡市'],
  '辽宁省': ['沈阳市', '大连市', '鞍山市'],
  '重庆市': ['重庆市'],
  '天津市': ['天津市'],
  '安徽省': ['合肥市', '芜湖市', '蚌埠市'],
  '江西省': ['南昌市', '九江市', '赣州市'],
  '河北省': ['石家庄市', '唐山市', '秦皇岛市'],
};

const venueTypes: Array<'stadium' | 'arena' | 'swimming' | 'comprehensive'> = [
  'stadium', 'arena', 'swimming', 'comprehensive'
];

const generateId = (): string => Math.random().toString(36).substring(2, 11);

const random = (min: number = 0, max: number = 1): number => Math.random() * (max - min) + min;
const randomInt = (min: number, max: number): number => Math.floor(random(min, max + 1));

export const generateVenues = (count: number = 30): Venue[] => {
  const venues: Venue[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < count; i++) {
    const province = provinces[randomInt(0, provinces.length - 1)];
    const cityList = cities[province] || [province];
    const city = cityList[randomInt(0, cityList.length - 1)];
    const type = venueTypes[randomInt(0, venueTypes.length - 1)];
    
    let name = `${city}${type === 'stadium' ? '体育场' : type === 'arena' ? '体育馆' : type === 'swimming' ? '游泳馆' : '综合馆'}`;
    let suffix = 1;
    while (usedNames.has(name)) {
      name = `${city}${suffix}号${type === 'stadium' ? '体育场' : type === 'arena' ? '体育馆' : type === 'swimming' ? '游泳馆' : '综合馆'}`;
      suffix++;
    }
    usedNames.add(name);

    const hasAlert = random() > 0.7;

    venues.push({
      id: `venue-${i + 1}`,
      name,
      province,
      city,
      type,
      capacity: randomInt(5000, 80000),
      area: randomInt(10000, 200000),
      status: hasAlert ? 'warning' : (random() > 0.9 ? 'maintenance' : 'normal'),
    });
  }

  return venues;
};

export const generateUsers = (): User[] => {
  return [
    {
      id: 'user-1',
      username: 'admin',
      role: 'headquarters',
      name: '张总监',
    },
    {
      id: 'user-2',
      username: 'region',
      role: 'region',
      region: '广东省',
      name: '李经理',
    },
    {
      id: 'user-3',
      username: 'venue',
      role: 'venue',
      venueId: 'venue-3',
      name: '王主管',
    },
  ];
};

export const generateRealTimeMetrics = (venueId: string): RealTimeMetrics => {
  return {
    venueId,
    attendanceRate: random(0.2, 0.95),
    faultRate: random(0.01, 0.08),
    energyIntensity: random(0.5, 2.5),
    satisfactionScore: random(3.5, 5),
    timestamp: Date.now(),
  };
};

export const generateHistoricalMetrics = (venueId: string, days: number = 30): HistoricalMetrics[] => {
  const dates = getDaysArray(days);
  return dates.map(date => {
    const attendanceRate = random(0.25, 0.9);
    const capacity = randomInt(5000, 80000);
    const totalTickets = capacity;
    const soldTickets = Math.floor(capacity * attendanceRate);
    const totalDevices = randomInt(100, 500);
    const faultDevices = Math.floor(totalDevices * random(0.01, 0.07));

    return {
      venueId,
      date,
      attendanceRate,
      faultRate: faultDevices / totalDevices,
      energyIntensity: random(0.5, 2.5),
      satisfactionScore: random(3.5, 5),
      totalTickets,
      soldTickets,
      totalEnergy: random(1000, 10000),
      totalDevices,
      faultDevices,
    };
  });
};

export const generateHourlyData = (venueId: string): Array<{ time: string; attendance: number; energy: number }> => {
  const hours = getHoursArray();
  return hours.map(time => {
    const hour = parseInt(time);
    const baseAttendance = hour >= 9 && hour <= 21 ? random(0.3, 0.9) : random(0.05, 0.2);
    const baseEnergy = hour >= 8 && hour <= 22 ? random(0.6, 1) : random(0.2, 0.4);
    return {
      time,
      attendance: baseAttendance,
      energy: baseEnergy,
    };
  });
};

export const generateAlerts = (venues: Venue[]): Alert[] => {
  const alerts: Alert[] = [];
  const alertTypes: Array<'attendance' | 'fault' | 'energy' | 'safety'> = ['attendance', 'fault', 'energy', 'safety'];
  const steps: Array<'venue_confirm' | 'region_review' | 'headquarters_approve'> = ['venue_confirm', 'region_review', 'headquarters_approve'];
  const statuses: Array<'pending' | 'confirmed' | 'reviewed' | 'approved' | 'rejected' | 'resolved'> = ['pending', 'confirmed', 'reviewed', 'approved', 'rejected', 'resolved'];

  for (let i = 0; i < 8; i++) {
    const venue = venues[randomInt(0, venues.length - 1)];
    const type = alertTypes[randomInt(0, alertTypes.length - 1)];
    const level = randomInt(1, 3) as 1 | 2 | 3;
    const statusIndex = randomInt(0, 4);
    const status = statuses[statusIndex];
    const step = steps[Math.min(statusIndex, 2)];

    const attendanceData = type === 'attendance' ? Array.from({ length: 7 }, () => random(0.15, 0.28)) : undefined;

    alerts.push({
      id: `alert-${i + 1}`,
      venueId: venue.id,
      venueName: venue.name,
      type,
      level,
      status,
      triggeredAt: formatDateTime(new Date(Date.now() - randomInt(1, 72) * 3600000)),
      description: type === 'attendance' 
        ? `连续7天上座率低于30%，平均上座率${((attendanceData?.reduce((a, b) => a + b, 0) || 0) / 7 * 100).toFixed(1)}%`
        : type === 'fault'
        ? `设备故障率超过5%，当前故障率${random(5.1, 8).toFixed(1)}%`
        : type === 'energy'
        ? `能耗强度异常偏高，较上周增长${random(10, 30).toFixed(1)}%`
        : '安防系统检测到异常事件，需立即处理',
      currentStep: step,
      approvalHistory: statusIndex > 0 ? [
        {
          id: generateId(),
          alertId: `alert-${i + 1}`,
          userId: 'user-3',
          userName: '王主管',
          step: 'venue_confirm',
          decision: 'confirm',
          comment: '情况属实，已安排初步排查',
          createdAt: formatDateTime(new Date(Date.now() - randomInt(20, 48) * 3600000)),
        },
      ] : [],
      triggerData: {
        attendanceRate: attendanceData,
        faultRate: type === 'fault' ? random(0.051, 0.08) : undefined,
        consecutiveDays: type === 'attendance' ? 7 : undefined,
      },
    });
  }

  return alerts;
};

export const generateProvinceSummaries = (venues: Venue[]): ProvinceSummary[] => {
  const provinceMap = new Map<string, ProvinceSummary>();

  venues.forEach(venue => {
    const existing = provinceMap.get(venue.province) || {
      province: venue.province,
      venueCount: 0,
      avgAttendanceRate: 0,
      avgFaultRate: 0,
      avgEnergyIntensity: 0,
      avgSatisfaction: 0,
      alertCount: 0,
    };

    existing.venueCount++;
    existing.avgAttendanceRate += random(0.4, 0.85);
    existing.avgFaultRate += random(0.02, 0.06);
    existing.avgEnergyIntensity += random(0.8, 2);
    existing.avgSatisfaction += random(4, 4.8);
    if (venue.status === 'warning') existing.alertCount++;

    provinceMap.set(venue.province, existing);
  });

  return Array.from(provinceMap.values()).map(summary => ({
    ...summary,
    avgAttendanceRate: summary.avgAttendanceRate / summary.venueCount,
    avgFaultRate: summary.avgFaultRate / summary.venueCount,
    avgEnergyIntensity: summary.avgEnergyIntensity / summary.venueCount,
    avgSatisfaction: summary.avgSatisfaction / summary.venueCount,
  }));
};

export const generateEnergyRankings = (venues: Venue[]): EnergyRankingItem[] => {
  return venues
    .map(venue => ({
      venueId: venue.id,
      venueName: venue.name,
      province: venue.province,
      energyIntensity: random(0.5, 3),
      totalEnergy: random(5000, 50000),
      trend: (['up', 'down', 'stable'] as const)[randomInt(0, 2)],
      changePercent: random(-0.15, 0.15),
    }))
    .sort((a, b) => b.energyIntensity - a.energyIntensity)
    .slice(0, 10);
};

export const generateEnergyDistribution = (): EnergyDistribution[] => {
  const systems = ['空调系统', '照明系统', '动力系统', '给排水系统', '弱电系统', '其他'];
  const values = systems.map(() => random(10, 35));
  const total = values.reduce((a, b) => a + b, 0);

  return systems.map((system, index) => ({
    systemType: system,
    consumption: values[index],
    percentage: (values[index] / total) * 100,
    cost: values[index] * random(1.2, 2),
  }));
};

export const generateFeedbackData = (venueId: string, count: number = 20): FeedbackData[] => {
  const categories = ['场馆环境', '座椅舒适度', '音响效果', '卫生间', '餐饮服务', '停车服务', '工作人员态度'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: `feedback-${i + 1}`,
    venueId,
    score: random(3, 5),
    category: categories[randomInt(0, categories.length - 1)],
    comment: [
      '整体体验不错，希望能增加更多饮水点。',
      '音响效果很好，观看体验很棒。',
      '卫生间有些味道，需要加强清洁。',
      '停车位不够，建议增加引导。',
      '工作人员很热情，服务态度好。',
      '座椅有些老旧，建议更换。',
    ][randomInt(0, 5)],
    createdAt: formatDateTime(new Date(Date.now() - randomInt(1, 168) * 3600000)),
  }));
};

export const generateHealthReports = (venues: Venue[]): HealthReport[] => {
  const reports: HealthReport[] = [];
  const periods: Array<'weekly' | 'monthly' | 'quarterly'> = ['weekly', 'monthly', 'quarterly'];

  venues.slice(0, 5).forEach((venue, vi) => {
    periods.forEach((period, pi) => {
      reports.push({
        id: `report-${vi}-${pi}`,
        venueId: venue.id,
        venueName: venue.name,
        period,
        startDate: formatDate(new Date(Date.now() - (period === 'weekly' ? 7 : period === 'monthly' ? 30 : 90) * 86400000)),
        endDate: formatDate(new Date()),
        metrics: {
          avgAttendanceRate: random(0.4, 0.85),
          avgFaultRate: random(0.02, 0.06),
          avgEnergyIntensity: random(0.8, 2),
          avgSatisfaction: random(4, 4.8),
          totalEvents: randomInt(5, 30),
          totalRevenue: random(100000, 5000000),
          yoyAttendance: random(-0.1, 0.2),
          momAttendance: random(-0.05, 0.1),
          yoyEnergy: random(-0.15, 0.05),
          momEnergy: random(-0.1, 0.05),
          yoySatisfaction: random(-0.05, 0.1),
          momSatisfaction: random(-0.03, 0.05),
        },
        recommendations: [
          '建议增加周末赛事活动，提升上座率',
          '空调系统能效偏低，建议进行节能改造',
          '增加观众互动环节，提升满意度',
          '优化设备巡检周期，降低故障率',
        ].slice(0, randomInt(2, 4)),
        generatedAt: formatDateTime(new Date(Date.now() - randomInt(1, 24) * 3600000)),
      });
    });
  });

  return reports;
};

export const generateEventPlans = (venues: Venue[]): EventPlan[] => {
  const eventTypes = ['足球联赛', '篮球联赛', '演唱会', '综艺节目录制', '企业年会', '体育赛事'];
  
  return venues.slice(0, 8).map((venue, i) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + randomInt(7, 90));
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + randomInt(0, 2));
    const hasAnalysis = random() > 0.5;

    return {
      id: `event-${i + 1}`,
      venueId: venue.id,
      venueName: venue.name,
      eventName: `${eventTypes[randomInt(0, eventTypes.length - 1)]}${i + 1}`,
      eventType: ['体育赛事', '文艺演出', '商业活动'][randomInt(0, 2)],
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      expectedAudience: randomInt(5000, venue.capacity),
      status: hasAnalysis ? (random() > 0.5 ? 'analyzed' : 'confirmed') : 'draft',
      analysis: hasAnalysis ? {
        predictedAudience: randomInt(5000, venue.capacity),
        audienceGap: randomInt(-2000, 2000),
        openStrategy: {
          recommendedAreas: ['A区', 'B区', 'C区'].slice(0, randomInt(2, 4)),
          staffAllocation: {
            security: randomInt(20, 50),
            service: randomInt(15, 40),
            technical: randomInt(10, 25),
          },
          ticketPricing: {
            vip: randomInt(800, 2000),
            standard: randomInt(300, 800),
            economy: randomInt(100, 300),
          },
        },
        energyPlan: {
          estimatedConsumption: random(5000, 20000),
          peakLoad: random(500, 2000),
          optimizationMeasures: [
            '采用LED节能照明',
            '空调分段控制',
            '非活动区域断电',
          ].slice(0, randomInt(2, 4)),
          estimatedCost: random(5000, 20000),
        },
        expectedRevenue: random(100000, 5000000),
        riskFactors: [
          '天气因素影响',
          '同期竞品活动分流',
          '交通拥堵风险',
        ].slice(0, randomInt(1, 3)),
      } : undefined,
    };
  });
};

export const generateNotifications = (alerts: Alert[]): Notification[] => {
  const notifications: Notification[] = [];

  alerts.slice(0, 3).forEach((alert, i) => {
    notifications.push({
      id: `notif-${i + 1}`,
      type: 'alert',
      title: `新的${['一级', '二级', '三级'][alert.level - 1]}预警`,
      message: `${alert.venueName}触发${alert.type === 'attendance' ? '上座率' : '设备故障'}预警`,
      read: i > 1,
      createdAt: alert.triggeredAt,
      relatedId: alert.id,
    });
  });

  notifications.push({
    id: 'notif-4',
    type: 'report',
    title: '周报已生成',
    message: '本周全国场馆运营健康报告已生成，请查阅。',
    read: false,
    createdAt: formatDateTime(new Date(Date.now() - 3600000)),
  });

  notifications.push({
    id: 'notif-5',
    type: 'system',
    title: '系统维护通知',
    message: '系统将于本周日凌晨2:00-4:00进行维护升级。',
    read: true,
    createdAt: formatDateTime(new Date(Date.now() - 86400000)),
  });

  return notifications;
};

export const mockVenues = generateVenues(30);
export const mockUsers = generateUsers();
export const mockAlerts = generateAlerts(mockVenues);
export const mockReports = generateHealthReports(mockVenues);
export const mockEvents = generateEventPlans(mockVenues);
export const mockProvinceSummaries = generateProvinceSummaries(mockVenues);
export const mockEnergyRankings = generateEnergyRankings(mockVenues);
export const mockNotifications = generateNotifications(mockAlerts);
