import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  LogIn,
  Building2,
  MapPin,
  Warehouse,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface RoleOption {
  value: UserRole;
  label: string;
  username: string;
  icon: typeof Building2;
  description: string;
}

const roleOptions: RoleOption[] = [
  {
    value: 'headquarters',
    label: '总部管理员',
    username: 'admin',
    icon: Building2,
    description: '管理全国所有场馆运营数据',
  },
  {
    value: 'region',
    label: '区域管理员',
    username: 'region',
    icon: MapPin,
    description: '管理指定区域内场馆运营',
  },
  {
    value: 'venue',
    label: '场馆主管',
    username: 'venue',
    icon: Warehouse,
    description: '管理单场馆日常运营事务',
  },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuthStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('headquarters');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string; general?: string }>({});
  const [showSuccess, setShowSuccess] = useState(false);

  const from = (location.state as { from?: string })?.from || '/dashboard';

  useEffect(() => {
    const role = roleOptions.find((r) => r.value === selectedRole);
    if (role) {
      setUsername(role.username);
    }
  }, [selectedRole]);

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!username.trim()) {
      newErrors.username = '请输入用户名';
    } else if (username.length < 3) {
      newErrors.username = '用户名至少3个字符';
    }

    if (!password) {
      newErrors.password = '请输入密码';
    } else if (password.length < 6) {
      newErrors.password = '密码至少6个字符';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const success = await login(username.trim(), password);

      if (success) {
        setShowSuccess(true);
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 800);
      } else {
        setErrors({
          general: '用户名或密码错误，请检查后重试',
        });
      }
    } catch (err) {
      setErrors({
        general: '登录失败，请稍后重试',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrors({});
  };

  const handleQuickFill = (roleUsername: string) => {
    setUsername(roleUsername);
    setPassword('123456');
    setErrors({});
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-background-dark">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent-info/10" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse-slow" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent-info/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 animate-pulse-slow" />
      <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-accent-success/10 rounded-full blur-3xl animate-float" />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-dark mb-4 shadow-glow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              <span className="text-gradient">智慧场馆</span>运营管理平台
            </h1>
            <p className="text-text-secondary">
              数字化场馆运营 · 智能化决策支持
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
            className="glass-card p-6 sm:p-8 shadow-glow"
          >
            <AnimatePresence mode="wait">
              {showSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  >
                    <CheckCircle2 className="w-16 h-16 text-accent-success mb-4" />
                  </motion.div>
                  <p className="text-xl font-semibold text-text-primary">登录成功</p>
                  <p className="text-text-secondary mt-1">正在跳转至控制台...</p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-3">
                      选择角色
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {roleOptions.map((role, index) => {
                        const Icon = role.icon;
                        const isSelected = selectedRole === role.value;
                        return (
                          <motion.button
                            key={role.value}
                            type="button"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                            onClick={() => handleRoleSelect(role.value)}
                            className={cn(
                              'flex flex-col items-center p-3 sm:p-4 rounded-xl border-2 transition-all duration-200',
                              isSelected
                                ? 'border-primary bg-primary/10 shadow-glow'
                                : 'border-border bg-background-light/50 hover:border-primary/40 hover:bg-background-light'
                            )}
                          >
                            <Icon
                              className={cn(
                                'w-6 h-6 mb-2 transition-colors',
                                isSelected ? 'text-primary' : 'text-text-muted'
                              )}
                            />
                            <span
                              className={cn(
                                'text-xs font-medium text-center',
                                isSelected ? 'text-primary' : 'text-text-secondary'
                              )}
                            >
                              {role.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs text-text-muted">
                      {roleOptions.find((r) => r.value === selectedRole)?.description}
                    </p>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 }}
                  >
                    <label htmlFor="username" className="block text-sm font-medium text-text-secondary mb-2">
                      用户名
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                      <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }));
                        }}
                        placeholder="请输入用户名"
                        className={cn(
                          'input-field pl-10',
                          errors.username && 'border-accent-danger/50 focus:ring-accent-danger/30 focus:border-accent-danger'
                        )}
                        autoComplete="username"
                      />
                    </div>
                    {errors.username && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-1 text-sm text-accent-danger flex items-center gap-1"
                      >
                        <AlertCircle className="w-4 h-4" />
                        {errors.username}
                      </motion.p>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 }}
                  >
                    <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-2">
                      密码
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                        }}
                        placeholder="请输入密码"
                        className={cn(
                          'input-field pl-10 pr-10',
                          errors.password && 'border-accent-danger/50 focus:ring-accent-danger/30 focus:border-accent-danger'
                        )}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-1 text-sm text-accent-danger flex items-center gap-1"
                      >
                        <AlertCircle className="w-4 h-4" />
                        {errors.password}
                      </motion.p>
                    )}
                  </motion.div>

                  <AnimatePresence>
                    {errors.general && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-3 rounded-lg bg-accent-danger/10 border border-accent-danger/30 flex items-center gap-2"
                      >
                        <AlertCircle className="w-5 h-5 text-accent-danger flex-shrink-0" />
                        <span className="text-sm text-accent-danger">{errors.general}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.7 }}
                    type="submit"
                    disabled={isLoading}
                    className={cn(
                      'w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2',
                      'bg-gradient-to-r from-primary to-primary-dark hover:shadow-glow-lg hover:scale-[1.02]',
                      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100'
                    )}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        登录中...
                      </>
                    ) : (
                      <>
                        <LogIn className="w-5 h-5" />
                        登 录
                      </>
                    )}
                  </motion.button>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.8 }}
                    className="pt-4 border-t border-border"
                  >
                    <p className="text-xs text-text-muted mb-3 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      测试账号（点击快速填充）
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {roleOptions.map((role) => (
                        <button
                          key={role.value}
                          type="button"
                          onClick={() => handleQuickFill(role.username)}
                          className="px-3 py-1.5 text-xs rounded-lg bg-background-light hover:bg-background-card border border-border hover:border-primary/40 text-text-secondary hover:text-primary transition-all duration-200"
                        >
                          {role.username} / 123456
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.9 }}
            className="text-center text-xs text-text-muted mt-6"
          >
            © 2026 智慧场馆运营管理平台 · 安全登录
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
