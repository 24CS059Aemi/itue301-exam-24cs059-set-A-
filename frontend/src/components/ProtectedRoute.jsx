import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'agent') return <Navigate to="/agent" replace />;
    if (role === 'customer') return <Navigate to="/my-parcels" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
}
