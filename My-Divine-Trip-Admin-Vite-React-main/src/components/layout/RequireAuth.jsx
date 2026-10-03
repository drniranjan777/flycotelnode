import { Navigate, useLocation } from 'react-router-dom';
import { clearSession, isTokenValid } from '../../api/auth';

export default function RequireAuth({ children }) {
  const location = useLocation();
  if (!isTokenValid()) {
    clearSession();
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
