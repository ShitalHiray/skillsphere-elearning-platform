import React from 'react';
import { Card, Button, Badge, ProgressBar, Alert, Spinner } from 'react-bootstrap';
import { 
  FaStar, FaHeart, FaShare, FaBookmark, FaPlay, FaPause, 
  FaCheck, FaTimes, FaInfo, FaExclamationTriangle, FaLightbulb,
  FaGraduationCap, FaTrophy, FaCertificate, FaUsers, FaChartLine, FaClock
} from 'react-icons/fa';

// Enhanced Card Component with Modern Design
export const EnhancedCard = ({ 
  children, 
  className = '', 
  variant = 'default',
  hover = true,
  glass = false,
  ...props 
}) => {
  const baseClass = 'enhanced-card';
  const variantClass = variant !== 'default' ? `${baseClass}--${variant}` : '';
  const hoverClass = hover ? `${baseClass}--hover` : '';
  const glassClass = glass ? `${baseClass}--glass` : '';
  
  return (
    <Card 
      className={`${baseClass} ${variantClass} ${hoverClass} ${glassClass} ${className}`}
      {...props}
    >
      {children}
    </Card>
  );
};

// Enhanced Button Component with Modern Design
export const EnhancedButton = ({ 
  children, 
  variant = 'primary',
  size = 'md',
  className = '',
  icon,
  iconPosition = 'left',
  loading = false,
  glass = false,
  ...props 
}) => {
  const baseClass = 'enhanced-btn';
  const variantClass = `${baseClass}--${variant}`;
  const sizeClass = `${baseClass}--${size}`;
  const glassClass = glass ? `${baseClass}--glass` : '';
  const loadingClass = loading ? `${baseClass}--loading` : '';
  
  return (
    <Button 
      className={`${baseClass} ${variantClass} ${sizeClass} ${glassClass} ${loadingClass} ${className}`}
      disabled={loading}
      {...props}
    >
      {loading && <Spinner animation="border" size="sm" className="me-2" />}
      {icon && iconPosition === 'left' && <span className="btn-icon-left">{icon}</span>}
      {children}
      {icon && iconPosition === 'right' && <span className="btn-icon-right">{icon}</span>}
    </Button>
  );
};

// Enhanced Badge Component
export const EnhancedBadge = ({ 
  children, 
  variant = 'primary',
  className = '',
  icon,
  ...props 
}) => {
  const baseClass = 'enhanced-badge';
  const variantClass = `${baseClass}--${variant}`;
  
  return (
    <Badge 
      className={`${baseClass} ${variantClass} ${className}`}
      {...props}
    >
      {icon && <span className="badge-icon">{icon}</span>}
      {children}
    </Badge>
  );
};

// Enhanced Progress Component
export const EnhancedProgress = ({ 
  now, 
  variant = 'primary',
  className = '',
  showLabel = true,
  animated = true,
  ...props 
}) => {
  const baseClass = 'enhanced-progress';
  const variantClass = `${baseClass}--${variant}`;
  const animatedClass = animated ? `${baseClass}--animated` : '';
  
  return (
    <div className={`${baseClass} ${variantClass} ${animatedClass} ${className}`}>
      <ProgressBar 
        now={now} 
        variant={variant}
        animated={animated}
        {...props}
      />
      {showLabel && (
        <div className="progress-label">
          {now}% Complete
        </div>
      )}
    </div>
  );
};

// Enhanced Alert Component
export const EnhancedAlert = ({ 
  children, 
  variant = 'info',
  className = '',
  icon,
  dismissible = false,
  onClose,
  ...props 
}) => {
  const baseClass = 'enhanced-alert';
  const variantClass = `${baseClass}--${variant}`;
  
  const getIcon = () => {
    if (icon) return icon;
    switch (variant) {
      case 'success': return <FaCheck />;
      case 'danger': return <FaTimes />;
      case 'warning': return <FaExclamationTriangle />;
      case 'info': return <FaInfo />;
      default: return <FaLightbulb />;
    }
  };
  
  return (
    <Alert 
      variant={variant}
      className={`${baseClass} ${variantClass} ${className}`}
      dismissible={dismissible}
      onClose={onClose}
      {...props}
    >
      <div className="alert-content">
        <div className="alert-icon">
          {getIcon()}
        </div>
        <div className="alert-body">
          {children}
        </div>
      </div>
    </Alert>
  );
};

// Course Card Component
export const CourseCard = ({ 
  course, 
  className = '',
  onEnroll,
  onView,
  ...props 
}) => {
  const {
    id,
    title,
    description,
    instructor,
    price,
    rating,
    students,
    image,
    category,
    duration,
    level
  } = course;
  
  return (
    <EnhancedCard className={`course-card ${className}`} hover glass {...props}>
      <div className="course-image-container">
        <img src={image} alt={title} className="course-image" />
        <div className="course-overlay">
          <EnhancedButton 
            variant="light" 
            size="sm" 
            icon={<FaPlay />}
            onClick={() => onView(id)}
            glass
          >
            Preview
          </EnhancedButton>
        </div>
        <div className="course-badges">
          <EnhancedBadge variant="primary" icon={<FaGraduationCap />}>
            {level}
          </EnhancedBadge>
          <EnhancedBadge variant="success" icon={<FaClock />}>
            {duration}
          </EnhancedBadge>
        </div>
      </div>
      
      <Card.Body className="course-body">
        <div className="course-category">
          <EnhancedBadge variant="secondary" size="sm">
            {category}
          </EnhancedBadge>
        </div>
        
        <Card.Title className="course-title">{title}</Card.Title>
        <Card.Text className="course-description">
          {description}
        </Card.Text>
        
        <div className="course-meta">
          <div className="course-instructor">
            <FaUsers className="meta-icon" />
            <span>{instructor}</span>
          </div>
          <div className="course-rating">
            <FaStar className="meta-icon text-warning" />
            <span>{rating}</span>
            <span className="text-muted">({students} students)</span>
          </div>
        </div>
        
        <div className="course-footer">
          <div className="course-price">
            <span className="price-amount">${price}</span>
            {price > 0 && <span className="price-original">$99</span>}
          </div>
          <div className="course-actions">
            <EnhancedButton 
              variant="outline-primary" 
              size="sm"
              onClick={() => onView(id)}
            >
              View Course
            </EnhancedButton>
            <EnhancedButton 
              variant="primary" 
              size="sm"
              onClick={() => onEnroll(id)}
            >
              Enroll Now
            </EnhancedButton>
          </div>
        </div>
      </Card.Body>
    </EnhancedCard>
  );
};

// Stats Card Component
export const StatsCard = ({ 
  title, 
  value, 
  icon, 
  trend, 
  trendValue, 
  variant = 'primary',
  className = '',
  ...props 
}) => {
  const baseClass = 'stats-card';
  const variantClass = `${baseClass}--${variant}`;
  
  return (
    <EnhancedCard className={`${baseClass} ${variantClass} ${className}`} hover {...props}>
      <Card.Body>
        <div className="stats-header">
          <div className="stats-icon">
            {icon}
          </div>
          <div className="stats-trend">
            {trend === 'up' && <FaChartLine className="trend-up" />}
            {trend === 'down' && <FaChartLine className="trend-down" />}
            <span className="trend-value">{trendValue}</span>
          </div>
        </div>
        
        <div className="stats-content">
          <h3 className="stats-value">{value}</h3>
          <p className="stats-title">{title}</p>
        </div>
      </Card.Body>
    </EnhancedCard>
  );
};

// Feature Card Component
export const FeatureCard = ({ 
  title, 
  description, 
  icon, 
  variant = 'primary',
  className = '',
  ...props 
}) => {
  const baseClass = 'feature-card';
  const variantClass = `${baseClass}--${variant}`;
  
  return (
    <EnhancedCard className={`${baseClass} ${variantClass} ${className}`} hover {...props}>
      <Card.Body className="text-center">
        <div className="feature-icon">
          {icon}
        </div>
        <Card.Title className="feature-title">{title}</Card.Title>
        <Card.Text className="feature-description">{description}</Card.Text>
      </Card.Body>
    </EnhancedCard>
  );
};

// Testimonial Card Component
export const TestimonialCard = ({ 
  testimonial, 
  className = '',
  ...props 
}) => {
  const { name, role, organization, content, rating, avatar } = testimonial;
  
  return (
    <EnhancedCard className={`testimonial-card ${className}`} hover glass {...props}>
      <Card.Body>
        <div className="testimonial-rating">
          {[...Array(5)].map((_, i) => (
            <FaStar 
              key={i} 
              className={i < rating ? 'text-warning' : 'text-muted'} 
            />
          ))}
        </div>
        
        <Card.Text className="testimonial-content">
          "{content}"
        </Card.Text>
        
        <div className="testimonial-author">
          {avatar && (
            <img src={avatar} alt={name} className="author-avatar" />
          )}
          <div className="author-info">
            <h6 className="author-name">{name}</h6>
            <p className="author-role">{role}</p>
            <small className="author-organization">{organization}</small>
          </div>
        </div>
      </Card.Body>
    </EnhancedCard>
  );
};

// Loading Skeleton Component
export const LoadingSkeleton = ({ 
  type = 'card',
  className = '',
  ...props 
}) => {
  const baseClass = 'loading-skeleton';
  const typeClass = `${baseClass}--${type}`;
  
  return (
    <div className={`${baseClass} ${typeClass} ${className}`} {...props}>
      {type === 'card' && (
        <>
          <div className="skeleton-image"></div>
          <div className="skeleton-content">
            <div className="skeleton-title"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text"></div>
          </div>
        </>
      )}
      
      {type === 'list' && (
        <>
          <div className="skeleton-avatar"></div>
          <div className="skeleton-content">
            <div className="skeleton-title"></div>
            <div className="skeleton-text"></div>
          </div>
        </>
      )}
      
      {type === 'table' && (
        <>
          <div className="skeleton-row">
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
          </div>
          <div className="skeleton-row">
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
          </div>
        </>
      )}
    </div>
  );
};

// Responsive Grid Component
export const ResponsiveGrid = ({ 
  children, 
  cols = { xs: 1, sm: 2, md: 3, lg: 4 },
  gap = 'lg',
  className = '',
  ...props 
}) => {
  const baseClass = 'responsive-grid';
  const gapClass = `gap-${gap}`;
  
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols.xs}, 1fr)`,
    gap: `var(--spacing-${gap})`,
    ...props.style
  };
  
  return (
    <div 
      className={`${baseClass} ${gapClass} ${className}`}
      style={gridStyle}
      {...props}
    >
      {children}
    </div>
  );
};

// Glass Container Component
export const GlassContainer = ({ 
  children, 
  className = '',
  blur = 10,
  ...props 
}) => {
  const baseClass = 'glass-container';
  
  return (
    <div 
      className={`${baseClass} ${className}`}
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: `blur(${blur}px)`,
        border: '1px solid var(--glass-border)',
        ...props.style
      }}
      {...props}
    >
      {children}
    </div>
  );
};

// Floating Action Button Component
export const FloatingActionButton = ({ 
  icon, 
  onClick, 
  variant = 'primary',
  size = 'lg',
  className = '',
  ...props 
}) => {
  const baseClass = 'fab';
  const variantClass = `${baseClass}--${variant}`;
  const sizeClass = `${baseClass}--${size}`;
  
  return (
    <Button
      className={`${baseClass} ${variantClass} ${sizeClass} ${className}`}
      onClick={onClick}
      {...props}
    >
      {icon}
    </Button>
  );
};

export default {
  EnhancedCard,
  EnhancedButton,
  EnhancedBadge,
  EnhancedProgress,
  EnhancedAlert,
  CourseCard,
  StatsCard,
  FeatureCard,
  TestimonialCard,
  LoadingSkeleton,
  ResponsiveGrid,
  GlassContainer,
  FloatingActionButton
};
