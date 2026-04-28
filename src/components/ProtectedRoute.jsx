import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ProtectedRoute = ({ children, role }) => {
  const { token, user } = useAuthStore();

  if (!token) return <Navigate to="/login" replace />;
  
  // If role is specified, check if user has that role
  if (role && user?.role !== role) {
    // Redirect customers to customer dashboard, others to admin dashboard
    if (user?.role === 'Customer') {
      return <Navigate to="/customer/dashboard" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;