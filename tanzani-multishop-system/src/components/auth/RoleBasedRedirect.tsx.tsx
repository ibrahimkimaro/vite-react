import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingScreen from '../ui/LoadingScreen';

export const RoleBasedRedirect: React.FC = () => {
  const { shopId } = useParams<{ shopId: string }>();
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  const roleRoutes: Record<string, string> = {
    OWNER: `/shopOwner/shop/${shopId}/dashboard`,
    MANAGER: `/manager/shop/${shopId}/dashboard`,
    WORKER: `/worker/shop/${shopId}/dashboard`,
  };

  return (
    <Navigate
      to={roleRoutes[user.role]}
      replace
    />
  );
};

export default RoleBasedRedirect;
