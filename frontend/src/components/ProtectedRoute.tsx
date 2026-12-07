import { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { RootState } from '../store';
import { UserRole } from '../types';

export function roleHomePath(role?: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'BRANCH_MANAGER':
      return '/branch';
    case 'OPERATIONS_STAFF':
      return '/staff';
    default:
      return '/customer/bookings';
  }
}

export function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: UserRole[] }) {
  const user = useSelector((s: RootState) => s.auth.user);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHomePath(user.role)} replace />;
  return <>{children}</>;
}
