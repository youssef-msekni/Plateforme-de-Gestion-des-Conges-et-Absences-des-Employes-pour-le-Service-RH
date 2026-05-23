import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

interface Props {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

/** Protège une route — redirige vers /login si non authentifié */
const PrivateRoute = ({ children, allowedRoles }: Props) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirige vers le dashboard approprié selon le rôle
    if (user.role === 'ADMIN_RH')  return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'MANAGER')   return <Navigate to="/manager/dashboard" replace />;
    return <Navigate to="/employe/dashboard" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
