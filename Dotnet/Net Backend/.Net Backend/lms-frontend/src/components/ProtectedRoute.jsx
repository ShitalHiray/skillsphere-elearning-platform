import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  console.log('ProtectedRoute: Checking access...', {
    user,
    userRole: user?.role,
    allowedRoles,
    isAuthenticated,
    loading
  });

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute: User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Role checking: allow access if ANY allowed role matches the user role.
  // Treat 'Learner' as equivalent to 'Student'.
  const userRole = user?.role;
  const hasAccess = allowedRoles.some((role) => {
    if (role === 'Student') {
      return userRole === 'Student' || userRole === 'Learner';
    }
    return userRole === role;
  });
  
  console.log('ProtectedRoute: Access check result:', {
    userRole: user?.role,
    allowedRoles,
    hasAccess,
    studentAccess: allowedRoles.includes('Student') && (userRole === 'Student' || userRole === 'Learner')
  });

  if (!hasAccess) {
    console.log('ProtectedRoute: Access denied, redirecting to unauthorized');
    console.log('ProtectedRoute: User role does not match any allowed roles');
    return <Navigate to="/unauthorized" replace />;
  }

  console.log('ProtectedRoute: Access granted');
  return children;
};

export default ProtectedRoute; 