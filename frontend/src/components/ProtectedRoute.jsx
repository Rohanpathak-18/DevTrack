import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
export default function ProtectedRoute() {
  const { user, loading } = useAuthStore();
  if (loading)
    return (
      <div className="page-loading">
        <span className="spinner" />
        Loading your workspace
      </div>
    );
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
