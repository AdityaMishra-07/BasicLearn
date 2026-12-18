import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'

/**
 * Wraps protected routes. Redirects unauthenticated visitors to /admin/login
 * while preserving the intended destination in router state.
 */
export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <p>Checking authentication...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/admin/login" replace state={{ from: location }} />;
    }

    return children;
}
