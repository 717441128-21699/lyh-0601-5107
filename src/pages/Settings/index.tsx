import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Users,
  Sliders,
  PlusCircle,
  Edit2,
  Trash2,
  X,
  Save,
  Bell,
  RefreshCw,
  Shield,
  Building2,
  MapPin,
  AlertTriangle,
  Clock,
  Mail,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useAlertStore } from '@/store/useAlertStore';
import { usePermission } from '@/hooks/usePermission';
import { cn } from '@/lib/utils';
import { getRoleLabel } from '@/utils/formatters';
import { mockVenues } from '@/services/mockData';
import type { User, UserRole } from '@/types';
import LoadingSpinner from '@/components/common/LoadingSpinner';

interface SystemUser extends User {
  email?: string;
  phone?: string;
  status: 'active' | 'inactive';
}

interface AlertThreshold {
  id: string;
  name: string;
  type: 'attendance' | 'fault' | 'energy' | 'safety';
  level: 1 | 2 | 3;
  threshold: number;
  unit: string;
  enabled: boolean;
}

interface NotificationSetting {
  id: string;
  name: string;
  description: string;
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

const tabItems = [
  { id: 'users', label: '用户管理', icon: Users },
  { id: 'system', label: '系统配置', icon: Sliders },
];

const initialUsers: SystemUser[] = [
  {
    id: 'user-1',
    username: 'admin',
    role: 'headquarters',
    name: '张总监',
    email: 'zhang@venue.com',
    phone: '13800138001',
    status: 'active',
  },
  {
    id: 'user-2',
    username: 'region_gd',
    role: 'region',
    region: '广东省',
    name: '李经理',
    email: 'li@venue.com',
    phone: '13800138002',
    status: 'active',
  },
  {
    id: 'user-3',
    username: 'venue_001',
    role: 'venue',
    venueId: 'venue-3',
    name: '王主管',
    email: 'wang@venue.com',
    phone: '13800138003',
    status: 'active',
  },
  {
    id: 'user-4',
    username: 'region_js',
    role: 'region',
    region: '江苏省',
    name: '赵经理',
    email: 'zhao@venue.com',
    phone: '13800138004',
    status: 'active',
  },
  {
    id: 'user-5',
    username: 'venue_002',
    role: 'venue',
    venueId: 'venue-7',
    name: '刘主管',
    email: 'liu@venue.com',
    phone: '13800138005',
    status: 'inactive',
  },
];

const initialThresholds: AlertThreshold[] = [
  { id: 't1', name: '上座率低预警', type: 'attendance', level: 1, threshold: 30, unit: '%', enabled: true },
  { id: 't2', name: '上座率极低预警', type: 'attendance', level: 2, threshold: 20, unit: '%', enabled: true },
  { id: 't3', name: '设备故障预警', type: 'fault', level: 1, threshold: 5, unit: '%', enabled: true },
  { id: 't4', name: '设备严重故障', type: 'fault', level: 2, threshold: 10, unit: '%', enabled: true },
  { id: 't5', name: '能耗异常预警', type: 'energy', level: 1, threshold: 50, unit: '%', enabled: true },
  { id: 't6', name: '安全事件预警', type: 'safety', level: 1, threshold: 1, unit: '次', enabled: true },
];

const initialNotifications: NotificationSetting[] = [
  { id: 'n1', name: '一级预警通知', description: '一级预警发生时立即通知', email: true, sms: true, inApp: true },
  { id: 'n2', name: '二级预警通知', description: '二级预警发生时通知', email: true, sms: false, inApp: true },
  { id: 'n3', name: '三级预警通知', description: '三级预警发生时通知', email: false, sms: false, inApp: true },
  { id: 'n4', name: '报告生成通知', description: '健康报告生成完成通知', email: true, sms: false, inApp: true },
  { id: 'n5', name: '系统维护通知', description: '系统维护升级通知', email: true, sms: true, inApp: true },
];

export default function SettingsPage() {
  const { isHeadquarters } = usePermission();
  const user = useAuthStore(state => state.user);
  const { fetchAlerts } = useAlertStore();
  const [activeTab, setActiveTab] = useState<'users' | 'system'>('users');
  const [users, setUsers] = useState<SystemUser[]>(initialUsers);
  const [thresholds, setThresholds] = useState<AlertThreshold[]>(initialThresholds);
  const [notifications, setNotifications] = useState<NotificationSetting[]>(initialNotifications);
  const [refreshInterval, setRefreshInterval] = useState(5);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'venue' as UserRole,
    region: '',
    venueId: '',
    email: '',
    phone: '',
    status: 'active' as 'active' | 'inactive',
  });

  useEffect(() => {
    if (user) {
      fetchAlerts(user);
    }
  }, [user, fetchAlerts]);

  useEffect(() => {
    if (editingUser) {
      setFormData({
        username: editingUser.username,
        name: editingUser.name,
        role: editingUser.role,
        region: editingUser.region || '',
        venueId: editingUser.venueId || '',
        email: editingUser.email || '',
        phone: editingUser.phone || '',
        status: editingUser.status,
      });
    } else {
      setFormData({
        username: '',
        name: '',
        role: 'venue',
        region: '',
        venueId: '',
        email: '',
        phone: '',
        status: 'active',
      });
    }
  }, [editingUser]);

  if (!isHeadquarters) {
    return (
      <div className="page-container min-h-screen bg-grid flex flex-col items-center justify-center">
        <Shield className="w-16 h-16 text-accent-danger mb-4 opacity-50" />
        <h2 className="text-xl font-bold text-text-primary mb-2">权限不足</h2>
        <p className="text-text-secondary">只有总部管理员可以访问系统设置页面</p>
      </div>
    );
  }

  const handleAddUser = () => {
    setEditingUser(null);
    setShowUserModal(true);
  };

  const handleEditUser = (user: SystemUser) => {
    setEditingUser(user);
    setShowUserModal(true);
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('确定要删除该用户吗？')) {
      setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  const handleSaveUser = () => {
    setSaving(true);
    setTimeout(() => {
      if (editingUser) {
        setUsers(prev => prev.map(u =>
          u.id === editingUser.id ? { ...u, ...formData } : u
        ));
      } else {
        const newUser: SystemUser = {
          id: `user-${Date.now()}`,
          ...formData,
        };
        setUsers(prev => [...prev, newUser]);
      }
      setSaving(false);
      setShowUserModal(false);
    }, 800);
  };

  const handleThresholdChange = (id: string, field: keyof AlertThreshold, value: number | boolean) => {
    setThresholds(prev => prev.map(t =>
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  const handleNotificationChange = (id: string, channel: 'email' | 'sms' | 'inApp', value: boolean) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, [channel]: value } : n
    ));
  };

  const handleSaveSettings = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert('设置已保存');
    }, 800);
  };

  const getRegionOptions = () => [...new Set(mockVenues.map(v => v.province))];
  const getVenueOptions = (region?: string) => {
    if (!region) return mockVenues;
    return mockVenues.filter(v => v.province === region);
  };

  const levelColors = {
    1: 'bg-accent-danger/20 text-accent-danger',
    2: 'bg-accent-warning/20 text-accent-warning',
    3: 'bg-accent-info/20 text-accent-info',
  };

  const levelLabels = { 1: '一级', 2: '二级', 3: '三级' };

  const UserModal = () => (
    <AnimatePresence>
      {showUserModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowUserModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card w-full max-w-lg max-h-[90vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                  <Users className="w-6 h-6 text-primary" />
                  {editingUser ? '编辑用户' : '新增用户'}
                </h2>
                <button
                  onClick={() => setShowUserModal(false)}
                  className="p-2 hover:bg-background-light rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-text-secondary block mb-2">用户名</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={e => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    className="input-field"
                    placeholder="请输入用户名"
                  />
                </div>
                <div>
                  <label className="text-sm text-text-secondary block mb-2">姓名</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="请输入姓名"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-text-secondary block mb-2">角色</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['headquarters', 'region', 'venue'] as UserRole[]).map(role => (
                    <button
                      key={role}
                      onClick={() => setFormData(prev => ({ ...prev, role, region: '', venueId: '' }))}
                      className={cn(
                        'py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                        formData.role === role
                          ? 'bg-primary/20 border-primary text-primary'
                          : 'border-border text-text-secondary hover:border-primary/50'
                      )}
                    >
                      {getRoleLabel(role)}
                    </button>
                  ))}
                </div>
              </div>

              {formData.role === 'region' && (
                <div>
                  <label className="text-sm text-text-secondary block mb-2">管辖区域</label>
                  <select
                    value={formData.region}
                    onChange={e => setFormData(prev => ({ ...prev, region: e.target.value }))}
                    className="input-field"
                  >
                    <option value="">请选择区域</option>
                    {getRegionOptions().map(region => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
              )}

              {formData.role === 'venue' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-text-secondary block mb-2">所属省份</label>
                    <select
                      value={formData.region}
                      onChange={e => setFormData(prev => ({ ...prev, region: e.target.value, venueId: '' }))}
                      className="input-field"
                    >
                      <option value="">请选择省份</option>
                      {getRegionOptions().map(region => (
                        <option key={region} value={region}>{region}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-text-secondary block mb-2">管辖场馆</label>
                    <select
                      value={formData.venueId}
                      onChange={e => setFormData(prev => ({ ...prev, venueId: e.target.value }))}
                      className="input-field"
                      disabled={!formData.region}
                    >
                      <option value="">请选择场馆</option>
                      {getVenueOptions(formData.region).map(venue => (
                        <option key={venue.id} value={venue.id}>{venue.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-text-secondary block mb-2">邮箱</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="input-field"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div>
                  <label className="text-sm text-text-secondary block mb-2">手机号</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="input-field"
                    placeholder="请输入手机号"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-text-secondary block mb-2">状态</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={formData.status === 'active'}
                      onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                      className="w-4 h-4 text-primary"
                    />
                    <span className="text-text-primary">启用</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={formData.status === 'inactive'}
                      onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                      className="w-4 h-4 text-primary"
                    />
                    <span className="text-text-primary">禁用</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border flex justify-end gap-3">
              <button
                onClick={() => setShowUserModal(false)}
                className="btn-secondary"
                disabled={saving}
              >
                取消
              </button>
              <button
                onClick={handleSaveUser}
                className="btn-primary"
                disabled={saving || !formData.username || !formData.name}
              >
                {saving ? (
                  <>
                    <LoadingSpinner size="sm" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    保存
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="page-container min-h-screen bg-grid">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10"
      >
        <div className="flex items-center gap-3 mb-2">
          <Settings className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-gradient">系统设置</h1>
        </div>
        <p className="text-text-secondary text-sm">
          管理系统用户和配置系统参数
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card relative z-10"
      >
        <div className="flex border-b border-border">
          {tabItems.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'users' | 'system')}
                className={cn(
                  'flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative',
                  isActive
                    ? 'text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="settingsTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    用户列表
                    <span className="text-text-muted text-sm font-normal">共 {users.length} 人</span>
                  </h2>
                  <button onClick={handleAddUser} className="btn-primary">
                    <PlusCircle className="w-4 h-4" />
                    新增用户
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-background-light/50">
                        <th className="text-left p-4 text-sm font-medium text-text-secondary">用户信息</th>
                        <th className="text-left p-4 text-sm font-medium text-text-secondary">角色</th>
                        <th className="text-left p-4 text-sm font-medium text-text-secondary">管辖范围</th>
                        <th className="text-left p-4 text-sm font-medium text-text-secondary">联系方式</th>
                        <th className="text-left p-4 text-sm font-medium text-text-secondary">状态</th>
                        <th className="text-left p-4 text-sm font-medium text-text-secondary">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u, idx) => (
                        <motion.tr
                          key={u.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-b border-border/50 hover:bg-background-light/30 transition-colors"
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent-info flex items-center justify-center text-white font-bold">
                                {u.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-text-primary">{u.name}</p>
                                <p className="text-sm text-text-muted">@{u.username}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={cn(
                              'px-2 py-1 rounded text-xs font-medium',
                              u.role === 'headquarters' ? 'bg-purple-500/20 text-purple-400' :
                              u.role === 'region' ? 'bg-accent-info/20 text-accent-info' :
                              'bg-accent-success/20 text-accent-success'
                            )}>
                              {getRoleLabel(u.role)}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1">
                              {u.region && (
                                <div className="flex items-center gap-1 text-sm text-text-secondary">
                                  <MapPin className="w-3 h-3" />
                                  {u.region}
                                </div>
                              )}
                              {u.venueId && (
                                <div className="flex items-center gap-1 text-sm text-text-secondary">
                                  <Building2 className="w-3 h-3" />
                                  {mockVenues.find(v => v.id === u.venueId)?.name}
                                </div>
                              )}
                              {!u.region && !u.venueId && (
                                <span className="text-sm text-text-muted">全国</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1 text-sm">
                              {u.email && (
                                <div className="flex items-center gap-1 text-text-secondary">
                                  <Mail className="w-3 h-3" />
                                  {u.email}
                                </div>
                              )}
                              {u.phone && (
                                <div className="flex items-center gap-1 text-text-secondary">
                                  <Smartphone className="w-3 h-3" />
                                  {u.phone}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={cn(
                              'status-badge',
                              u.status === 'active' ? 'status-success' : 'bg-text-muted/20 text-text-muted'
                            )}>
                              {u.status === 'active' ? (
                                <><CheckCircle2 className="w-3 h-3" /> 启用</>
                              ) : (
                                <><X className="w-3 h-3" /> 禁用</>
                              )}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditUser(u)}
                                className="p-2 hover:bg-background-light rounded-lg transition-colors text-text-secondary hover:text-primary"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-2 hover:bg-accent-danger/10 rounded-lg transition-colors text-text-secondary hover:text-accent-danger"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'system' && (
              <motion.div
                key="system"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="section-title mb-4">
                    <AlertTriangle className="w-5 h-5 text-primary" />
                    预警阈值配置
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {thresholds.map(threshold => (
                      <motion.div
                        key={threshold.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-4"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-medium text-text-primary">{threshold.name}</h4>
                            <span className={cn('px-2 py-0.5 rounded text-xs font-medium', levelColors[threshold.level])}>
                              {levelLabels[threshold.level]}
                            </span>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={threshold.enabled}
                              onChange={e => handleThresholdChange(threshold.id, 'enabled', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-background-light rounded-full peer peer-checked:bg-primary transition-colors" />
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                          </label>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={threshold.type === 'safety' ? 0 : 1}
                            max={threshold.type === 'safety' ? 10 : 100}
                            value={threshold.threshold}
                            onChange={e => handleThresholdChange(threshold.id, 'threshold', parseInt(e.target.value))}
                            disabled={!threshold.enabled}
                            className="flex-1 h-2 bg-background-light rounded-lg appearance-none cursor-pointer accent-primary disabled:opacity-50"
                          />
                          <span className="w-16 text-right font-mono text-primary font-bold">
                            {threshold.threshold}{threshold.unit}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="section-title mb-4">
                    <Bell className="w-5 h-5 text-primary" />
                    通知设置
                  </h3>
                  <div className="glass-card">
                    <div className="grid grid-cols-4 gap-4 p-4 border-b border-border text-sm font-medium text-text-secondary">
                      <div className="col-span-2">通知类型</div>
                      <div className="text-center">邮件</div>
                      <div className="text-center">短信</div>
                    </div>
                    {notifications.map((notif, idx) => (
                      <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="grid grid-cols-4 gap-4 p-4 border-b border-border/50 items-center hover:bg-background-light/30 transition-colors"
                      >
                        <div className="col-span-2">
                          <p className="font-medium text-text-primary">{notif.name}</p>
                          <p className="text-sm text-text-muted">{notif.description}</p>
                        </div>
                        <div className="text-center">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notif.email}
                              onChange={e => handleNotificationChange(notif.id, 'email', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-background-light rounded-full peer peer-checked:bg-primary transition-colors" />
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                          </label>
                        </div>
                        <div className="text-center">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notif.sms}
                              onChange={e => handleNotificationChange(notif.id, 'sms', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-background-light rounded-full peer peer-checked:bg-primary transition-colors" />
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                          </label>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="section-title mb-4">
                    <RefreshCw className="w-5 h-5 text-primary" />
                    数据刷新间隔
                  </h3>
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-6">
                      <Clock className="w-6 h-6 text-text-muted" />
                      <div className="flex-1">
                        <p className="font-medium text-text-primary mb-2">实时数据刷新间隔</p>
                        <p className="text-sm text-text-muted">设置实时监控数据的自动刷新频率</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="1"
                          max="30"
                          value={refreshInterval}
                          onChange={e => setRefreshInterval(parseInt(e.target.value))}
                          className="w-48 h-2 bg-background-light rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <span className="w-16 text-right font-mono text-primary font-bold text-lg">
                          {refreshInterval}s
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleSaveSettings}
                    className="btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <LoadingSpinner size="sm" />
                        保存中...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        保存设置
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <UserModal />
    </div>
  );
}
