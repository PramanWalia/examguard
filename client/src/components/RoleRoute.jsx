import { Navigate, Outlet, useOutletContext } from 'react-router-dom';

import { useAuthStore } from '../store/authStore';

export const RoleRoute = ({ allowedRoles }) => {
  const context = useOutletContext();
  const user = useAuthStore((state) => state.user);

  return allowedRoles.includes(user?.role) ? <Outlet context={context} /> : <Navigate replace to="/dashboard" />;
};
