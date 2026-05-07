import React from 'react';
import { useAuthStore } from '../../stores/authStore';

export const RoleGuard = ({ children, allowedRoles }) => {
  const { user } = useAuthStore();

  if (!user) return null;

  const hasRole = allowedRoles.some(role => user.roles?.includes(role));

  if (!hasRole) return null;

  return <>{children}</>;
};

// Alternative for route protection (redirects if no permission)
export const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuthStore();

  if (!user) return null;

  const hasRole = allowedRoles.some(role => user.roles?.includes(role));

  if (!hasRole) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-midnight-abyss text-ghost-white p-4">
        <h1 className="text-4xl font-display font-bold text-neon-violet mb-4">403</h1>
        <p className="text-xl text-arctic-mist">No tienes permiso para acceder a esta página.</p>
      </div>
    );
  }

  return children;
};
