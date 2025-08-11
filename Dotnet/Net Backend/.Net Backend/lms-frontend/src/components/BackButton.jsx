import React from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaArrowLeft, FaHome, FaCog } from 'react-icons/fa';

const BackButton = ({ 
  variant = 'outline-secondary', 
  size = 'sm',
  showHomeButton = true,
  showDashboardButton = true,
  className = '',
  children 
}) => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isInstructor, isStudent } = useAuth();

  const getDashboardLink = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isInstructor) return '/instructor/dashboard';
    if (isStudent) return '/student/dashboard';
    return '/';
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoDashboard = () => {
    navigate(getDashboardLink());
  };

  return (
    <div className={`d-flex gap-2 ${className}`}>
      <Button 
        variant={variant} 
        size={size} 
        onClick={handleGoBack}
        className="d-flex align-items-center"
      >
        <FaArrowLeft className="me-1" />
        {children || 'Back'}
      </Button>

      {showHomeButton && (
        <Button 
          variant={variant} 
          size={size} 
          onClick={handleGoHome}
          className="d-flex align-items-center"
        >
          <FaHome className="me-1" />
          Home
        </Button>
      )}

      {showDashboardButton && isAuthenticated && (
        <Button 
          variant={variant} 
          size={size} 
          onClick={handleGoDashboard}
          className="d-flex align-items-center"
        >
          <FaCog className="me-1" />
          Dashboard
        </Button>
      )}
    </div>
  );
};

export default BackButton; 