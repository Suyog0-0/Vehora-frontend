import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ProtectedRoute = ({ children, role }) => {
  const { token, user } = useAuthStore();

  if (!token) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/dashboard" replace />;

  // Redirect customers away from staff dashboard
  if (user?.role === 'Customer' && window.location.pathname === '/dashboard') {
    return <Navigate to="/my-dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;