import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/store/useAuthStore";
import { useAlertStore } from "@/store/useAlertStore";
import { useReportStore } from "@/store/useReportStore";
import { usePermission } from "@/hooks/usePermission";
import MainLayout from "@/components/layout/MainLayout";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Venues from "@/pages/Venues";
import VenueDetail from "@/pages/Venues/[id]";
import Alerts from "@/pages/Alerts";
import AlertDetail from "@/pages/Alerts/[id]";
import Events from "@/pages/Events";
import Reports from "@/pages/Reports";
import ReportDetail from "@/pages/Reports/[id]";
import Settings from "@/pages/Settings";

function PrivateRoute({ children, requiredRoles }: { children: React.ReactNode; requiredRoles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  const { canAccess } = usePermission();

  useEffect(() => {
    if (isAuthenticated && user) {
      useAlertStore.getState().fetchAlerts(user);
      useReportStore.getState().fetchReports(user);
      useReportStore.getState().fetchEvents(user);
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requiredRoles && user && !requiredRoles.includes(user.role)) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen flex items-center justify-center bg-background"
      >
        <div className="glass-card p-8 text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-danger/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-accent-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-12V5m0 0V3m0 2h2m-2 0H10m10 7a8 8 0 11-16 0 8 8 0 0116 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">无访问权限</h2>
          <p className="text-text-secondary mb-4">
            抱歉，您没有权限访问此页面。如需访问，请联系系统管理员。
          </p>
          <button
            onClick={() => window.history.back()}
            className="btn-primary mx-auto"
          >
            返回上一页
          </button>
        </div>
      </motion.div>
    );
  }

  if (!canAccess(location.pathname)) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen flex items-center justify-center bg-background"
      >
        <div className="glass-card p-8 text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-warning/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-accent-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">权限不足</h2>
          <p className="text-text-secondary mb-4">
            此功能需要更高权限才能访问。
          </p>
          <button
            onClick={() => window.history.back()}
            className="btn-secondary mx-auto"
          >
            返回上一页
          </button>
        </div>
      </motion.div>
    );
  }

  return <MainLayout />;
}

function AppRoutes() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingSpinner fullscreen text="加载中..." />;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        
        <Route path="/venues" element={
          <PrivateRoute requiredRoles={['headquarters', 'region']}>
            <Venues />
          </PrivateRoute>
        } />
        
        <Route path="/venues/:id" element={
          <PrivateRoute requiredRoles={['headquarters', 'region', 'venue']}>
            <VenueDetail />
          </PrivateRoute>
        } />
        
        <Route path="/alerts" element={
          <PrivateRoute requiredRoles={['headquarters', 'region', 'venue']}>
            <Alerts />
          </PrivateRoute>
        } />
        
        <Route path="/alerts/:id" element={
          <PrivateRoute requiredRoles={['headquarters', 'region', 'venue']}>
            <AlertDetail />
          </PrivateRoute>
        } />
        
        <Route path="/events" element={
          <PrivateRoute requiredRoles={['headquarters', 'region']}>
            <Events />
          </PrivateRoute>
        } />
        
        <Route path="/reports" element={
          <PrivateRoute requiredRoles={['headquarters', 'region', 'venue']}>
            <Reports />
          </PrivateRoute>
        } />
        
        <Route path="/reports/:id" element={
          <PrivateRoute requiredRoles={['headquarters', 'region', 'venue']}>
            <ReportDetail />
          </PrivateRoute>
        } />
        
        <Route path="/settings" element={
          <PrivateRoute requiredRoles={['headquarters']}>
            <Settings />
          </PrivateRoute>
        } />
        
        <Route path="/403" element={
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-h-screen flex items-center justify-center bg-background"
          >
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gradient mb-4">403</h1>
              <p className="text-xl text-text-secondary mb-6">无访问权限</p>
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="btn-primary mx-auto"
              >
                返回首页
              </button>
            </div>
          </motion.div>
        } />
        
        <Route path="*" element={
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-h-screen flex items-center justify-center bg-background"
          >
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gradient mb-4">404</h1>
              <p className="text-xl text-text-secondary mb-6">页面不存在</p>
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="btn-primary mx-auto"
              >
                返回首页
              </button>
            </div>
          </motion.div>
        } />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
