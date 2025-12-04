import React from 'react';
import { Navigate } from 'react-router-dom';
import { getUserFromToken } from './auth';

interface Props {
  children: JSX.Element;
  roles?: string[]; // e.g. ['admin'], ['agent', 'admin'], etc.
}

const ProtectedRoute = ({ children, roles }: Props) => {
  const user = getUserFromToken();
  console.log('🔒 ProtectedRoute check:', { user, roles, userRole: user?.role });
  
  if (!user) {
    console.log('❌ No user found, redirecting to login');
    return <Navigate to="/" />;
  }

  if (roles && !roles.includes(user.role)) {
    console.log('❌ Role mismatch:', { userRole: user.role, allowedRoles: roles });
    return <Navigate to="/dashboard" />; // Redirect if role not permitted
  }

  console.log('✅ Access granted');
  return children;
};

export default ProtectedRoute;
