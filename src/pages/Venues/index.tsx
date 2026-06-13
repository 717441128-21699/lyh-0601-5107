import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Users,
  Maximize2,
  Activity,
} from 'lucide-react';
import { useVenueStore } from '@/store/useVenueStore';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermission } from '@/hooks/usePermission';
import { cn } from '@/lib/utils';
import {
  formatNumber,
  getVenueTypeLabel,
  getStatusColor,
} from '@/utils/formatters';
import type { Venue, VenueType, VenueStatus } from '@/types';

const provinces = [
  '全部', '北京市', '上海市', '广东省', '江苏省', '浙江省', '山东省',
  '四川省', '湖北省', '湖南省', '河南省', '福建省', '陕西省',
  '辽宁省', '重庆市', '天津市', '安徽省', '江西省', '河北省',
];

const venueTypes: Array<{ value: string; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'stadium', label: '体育场' },
  { value: 'arena', label: '体育馆' },
  { value: 'swimming', label: '游泳馆' },
  { value: 'comprehensive', label: '综合馆' },
];

const statusOptions: Array<{ value: string; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'normal', label: '正常' },
  { value: 'warning', label: '告警' },
  { value: 'maintenance', label: '维护中' },
];

export default function VenueList() {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const { isHeadquarters, isRegion } = usePermission();
  const { venues, loading, fetchVenues, getFilteredVenues } = useVenueStore();

  const [searchText, setSearchText] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    if (user) {
      fetchVenues(user);
    }
  }, [user, fetchVenues]);

  const filteredVenues = useMemo(() => {
    let result = getFilteredVenues({
      province: selectedProvince,
      type: selectedType,
      status: selectedStatus,
    });

    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      result = result.filter(v =>
        v.name.toLowerCase().includes(searchLower) ||
        v.city.toLowerCase().includes(searchLower)
      );
    }

    return result;
  }, [venues, searchText, selectedProvince, selectedType, selectedStatus, getFilteredVenues]);

  const totalPages = Math.ceil(filteredVenues.length / pageSize);
  const paginatedVenues = filteredVenues.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleVenueClick = (venue: Venue) => {
    navigate(`/venues/${venue.id}`);
  };

  const getStatusBadgeClass = (status: VenueStatus) => {
    switch (status) {
      case 'normal':
        return 'status-success';
      case 'warning':
        return 'status-warning';
      case 'maintenance':
        return 'status-danger';
      default:
        return 'status-info';
    }
  };

  const getStatusLabel = (status: VenueStatus) => {
    switch (status) {
      case 'normal':
        return '正常';
      case 'warning':
        return '告警';
      case 'maintenance':
        return '维护中';
      default:
        return status;
    }
  };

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
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6 relative z-10"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gradient">场馆管理</h1>
          </div>
          <p className="text-text-secondary text-sm">
            {isHeadquarters
              ? '管理全国所有场馆信息，查看运营状态'
              : isRegion
              ? `管理${user?.region}区域场馆信息`
              : '查看所属场馆信息'}
          </p>
        </div>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6 relative z-10"
      >
        <motion.div
          variants={itemVariants}
          className="glass-card p-4"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px] max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="搜索场馆名称或城市..."
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-text-secondary">
              <Filter className="w-4 h-4" />
              <span className="text-sm">筛选：</span>
            </div>

            <select
              value={selectedProvince}
              onChange={(e) => {
                setSelectedProvince(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field w-auto min-w-[120px]"
            >
              {provinces.map(province => (
                <option key={province} value={province === '全部' ? 'all' : province}>
                  {province}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field w-auto min-w-[120px]"
            >
              {venueTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field w-auto min-w-[120px]"
            >
              {statusOptions.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <div className="text-sm text-text-muted">
              共 {filteredVenues.length} 个场馆
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4 text-sm font-medium text-text-secondary">
                    场馆名称
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-text-secondary">
                    城市
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-text-secondary">
                    类型
                  </th>
                  <th className="text-right py-4 px-4 text-sm font-medium text-text-secondary">
                    容量
                  </th>
                  <th className="text-right py-4 px-4 text-sm font-medium text-text-secondary">
                    面积
                  </th>
                  <th className="text-center py-4 px-4 text-sm font-medium text-text-secondary">
                    状态
                  </th>
                  <th className="text-center py-4 px-4 text-sm font-medium text-text-secondary">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-text-muted">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        加载中...
                      </div>
                    </td>
                  </tr>
                ) : paginatedVenues.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-text-muted">
                      暂无符合条件的场馆
                    </td>
                  </tr>
                ) : (
                  paginatedVenues.map((venue, index) => (
                    <motion.tr
                      key={venue.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="border-b border-border/50 hover:bg-background-light/50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleVenueClick(venue)}
                          className="flex items-center gap-2 text-left hover:text-primary transition-colors group"
                        >
                          <Building2 className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                          <span className="font-medium text-text-primary group-hover:text-primary transition-colors">
                            {venue.name}
                          </span>
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-text-secondary">
                          <MapPin className="w-4 h-4 text-text-muted" />
                          {venue.province} · {venue.city}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background-light text-sm text-text-secondary">
                          <Activity className="w-3.5 h-3.5 text-primary" />
                          {getVenueTypeLabel(venue.type)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 text-text-primary">
                          <Users className="w-4 h-4 text-text-muted" />
                          <span className="font-mono">{formatNumber(venue.capacity)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 text-text-primary">
                          <Maximize2 className="w-4 h-4 text-text-muted" />
                          <span className="font-mono">{formatNumber(venue.area)} m²</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={getStatusBadgeClass(venue.status)}>
                          {getStatusLabel(venue.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleVenueClick(venue)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-medium"
                        >
                          <Eye className="w-4 h-4" />
                          查看详情
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-border/50">
              <div className="text-sm text-text-muted">
                第 {currentPage} / {totalPages} 页，共 {filteredVenues.length} 条记录
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    currentPage === 1
                      ? 'text-text-muted cursor-not-allowed'
                      : 'text-text-secondary hover:bg-background-light hover:text-text-primary'
                  )}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={cn(
                          'w-9 h-9 rounded-lg text-sm font-medium transition-all',
                          currentPage === pageNum
                            ? 'bg-primary text-white shadow-glow'
                            : 'text-text-secondary hover:bg-background-light hover:text-text-primary'
                        )}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={cn(
                    'p-2 rounded-lg transition-colors',
                    currentPage === totalPages
                      ? 'text-text-muted cursor-not-allowed'
                      : 'text-text-secondary hover:bg-background-light hover:text-text-primary'
                  )}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
