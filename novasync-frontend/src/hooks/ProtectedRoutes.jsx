import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth';

// Redirect before rendering, so a protected page never mounts (and never fires
// requests that would come back 401) for a logged-out visitor.
const ProtectedRoutes = ({ children }) => {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoutes;
