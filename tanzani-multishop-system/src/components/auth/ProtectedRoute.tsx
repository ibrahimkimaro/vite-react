import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingScreen from '../ui/LoadingScreen';

interface ProtectedRouteProps {
    allowedRoles: ('OWNER' | 'MANAGER' | 'WORKER')[];
    requireVerification?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    allowedRoles,
    requireVerification = false
}) => {
    const { user, isLoading, } = useAuth();

    if (isLoading) return <LoadingScreen />;
    if (!user) return <Navigate to="/login" replace />;
    if (requireVerification && !user.is_verified) {
        return <Navigate to="/verify-email" replace />;
    }
    // if (!membership || !allowedRoles.includes(membership.membership)) {
    //     return <Navigate to="/unauthorized" replace />;
    // }
    // if (!membership.membership.is_active) {
    //     return <Navigate to="/account-suspended" replace />;
    // }

    return <Outlet />;
};

export default ProtectedRoute;