import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export function ProtectedRoute({ children, roles }) {
  const { user, token } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const redirectMap = {
      customer: '/customer',
      restaurant: '/restaurant',
      delivery: '/delivery',
      admin: '/admin',
    };
    return <Navigate to={redirectMap[user.role] || '/'} replace />;
  }

  return children;
}

export function PublicRoute({ children }) {
  const { user, token } = useSelector((state) => state.auth);

  if (token && user) {
    const redirectMap = {
      customer: '/customer',
      restaurant: '/restaurant',
      delivery: '/delivery',
      admin: '/admin',
    };
    return <Navigate to={redirectMap[user.role] || '/customer'} replace />;
  }

  return children;
}
