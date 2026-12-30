import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/useAuthStore';
import { useThemeStore } from './store/useThemeStore';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const CollectionPage = lazy(() => import('./pages/CollectionPage'));
const LearningHubPage = lazy(() => import('./pages/LearningHubPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const FocusPage = lazy(() => import('./pages/FocusPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
export default function App() {
  const check = useAuthStore((s) => s.checkAuth),
    init = useThemeStore((s) => s.init);
  useEffect(() => {
    init();
    check();
  }, []);
  return (
    <>
      <Suspense fallback={<div className="page-loading">Loading your workspace?</div>}>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="hub" element={<LearningHubPage />} />
              <Route path="learning" element={<CollectionPage type="learning" />} />
              <Route path="roadmaps" element={<CollectionPage type="roadmaps" />} />
              <Route path="planner" element={<CollectionPage type="planner" />} />
              <Route path="focus" element={<FocusPage />} />
              <Route path="notes" element={<CollectionPage type="notes" />} />
              <Route path="revisions" element={<CollectionPage type="revisions" />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="profile" element={<AccountPage />} />
              <Route path="settings" element={<AccountPage settings />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </Suspense>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--surface)',
            color: 'var(--ink)',
            border: '1px solid var(--line)',
            fontFamily: 'inherit',
            fontSize: '13px',
          },
        }}
      />
    </>
  );
}
