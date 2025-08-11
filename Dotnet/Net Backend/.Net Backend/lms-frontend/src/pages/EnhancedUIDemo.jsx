import React, { useState } from 'react';
import { Container, Row, Col, Form } from 'react-bootstrap';
import { 
  FaGraduationCap, FaUsers, FaChartLine, FaTrophy, FaStar, 
  FaPlay, FaHeart, FaShare, FaBookmark, FaPlus, FaBell,
  FaCode, FaPalette, FaChartBar, FaLanguage, FaMusic, FaCamera, FaCheck
} from 'react-icons/fa';
import {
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
} from '../components/EnhancedUI';

const EnhancedUIDemo = () => {
  const [progress, setProgress] = useState(65);
  const [showAlert, setShowAlert] = useState(true);

  // Sample data
  const sampleCourse = {
    id: 1,
    title: "Complete Web Development Bootcamp",
    description: "Learn HTML, CSS, JavaScript, React, Node.js and more to become a full-stack web developer.",
    instructor: "Dr. Angela Yu",
    price: 89.99,
    rating: 4.8,
    students: 125000,
    image: "https://via.placeholder.com/400x200/2563eb/ffffff?text=Web+Development",
    category: "Programming",
    duration: "44 hours",
    level: "Beginner"
  };

  const statsData = [
    {
      title: "Total Students",
      value: "50,000+",
      icon: <FaUsers />,
      trend: "up",
      trendValue: "+12%",
      variant: "primary"
    },
    {
      title: "Courses Available",
      value: "500+",
      icon: <FaGraduationCap />,
      trend: "up",
      trendValue: "+8%",
      variant: "success"
    },
    {
      title: "Success Rate",
      value: "95%",
      icon: <FaTrophy />,
      trend: "up",
      trendValue: "+3%",
      variant: "warning"
    },
    {
      title: "Average Rating",
      value: "4.8",
      icon: <FaStar />,
      trend: "up",
      trendValue: "+0.2",
      variant: "info"
    }
  ];

  const features = [
    {
      title: "Learn at Your Own Pace",
      description: "Access courses 24/7 and learn at your own speed with flexible, self-paced learning modules.",
      icon: <FaPlay />,
      variant: "primary"
    },
    {
      title: "Expert Instructors",
      description: "Learn from industry professionals and certified instructors with years of experience.",
      icon: <FaGraduationCap />,
      variant: "success"
    },
    {
      title: "Interactive Learning",
      description: "Engage with hands-on projects, quizzes, and real-world applications to reinforce your learning.",
      icon: <FaCode />,
      variant: "warning"
    }
  ];

  const testimonials = [
    {
      name: "Alex Thompson",
      role: "Software Developer",
      organization: "Tech Solutions Inc.",
      content: "SkillSphere transformed my career. The hands-on projects and expert guidance helped me land my dream job at a top tech company.",
      rating: 5,
      avatar: "https://via.placeholder.com/48x48/2563eb/ffffff?text=A"
    },
    {
      name: "Maria Garcia",
      role: "Digital Marketing Specialist",
      organization: "Creative Agency",
      content: "The quality of courses and the supportive community made learning enjoyable and effective. I've gained valuable skills that I use daily.",
      rating: 5,
      avatar: "https://via.placeholder.com/48x48/10b981/ffffff?text=M"
    },
    {
      name: "James Wilson",
      role: "Data Analyst",
      organization: "Finance Corp",
      content: "As a busy professional, I needed flexible learning. SkillSphere's self-paced courses were perfect for my schedule.",
      rating: 5,
      avatar: "https://via.placeholder.com/48x48/f59e0b/ffffff?text=J"
    }
  ];

  const handleEnroll = (courseId) => {
    console.log('Enrolling in course:', courseId);
    // Add enrollment logic here
  };

  const handleView = (courseId) => {
    console.log('Viewing course:', courseId);
    // Add view logic here
  };

  return (
    <div className="enhanced-ui-demo">
      <Container fluid className="py-5">
        {/* Header Section */}
        <Row className="mb-5">
          <Col>
            <div className="text-center">
              <h1 className="display-4 fw-bold text-gradient mb-3">
                Enhanced UI Components
              </h1>
              <p className="lead text-muted">
                Modern, responsive, and accessible UI components for your Skill Sphere E-Learning Platform
              </p>
            </div>
          </Col>
        </Row>

        {/* Alerts Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Enhanced Alerts</h2>
            <Row>
              <Col md={6} className="mb-3">
                <EnhancedAlert 
                  variant="success" 
                  dismissible 
                  onClose={() => setShowAlert(false)}
                >
                  Success! Your course has been successfully enrolled.
                </EnhancedAlert>
              </Col>
              <Col md={6} className="mb-3">
                <EnhancedAlert variant="info">
                  New features are available! Check out our latest updates.
                </EnhancedAlert>
              </Col>
              <Col md={6} className="mb-3">
                <EnhancedAlert variant="warning">
                  Please complete your profile to access all features.
                </EnhancedAlert>
              </Col>
              <Col md={6} className="mb-3">
                <EnhancedAlert variant="danger">
                  Error: Unable to save your progress. Please try again.
                </EnhancedAlert>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Stats Cards Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Stats Cards</h2>
            <ResponsiveGrid cols={{ xs: 1, sm: 2, md: 4 }}>
              {statsData.map((stat, index) => (
                <StatsCard
                  key={index}
                  title={stat.title}
                  value={stat.value}
                  icon={stat.icon}
                  trend={stat.trend}
                  trendValue={stat.trendValue}
                  variant={stat.variant}
                />
              ))}
            </ResponsiveGrid>
          </Col>
        </Row>

        {/* Enhanced Cards Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Enhanced Cards</h2>
            <Row>
              <Col lg={4} className="mb-4">
                <EnhancedCard variant="primary" hover>
                  <div className="p-4 text-center">
                    <FaGraduationCap className="display-4 text-primary mb-3" />
                    <h5>Primary Card</h5>
                    <p className="text-muted">This is a primary variant card with hover effects.</p>
                  </div>
                </EnhancedCard>
              </Col>
              <Col lg={4} className="mb-4">
                <EnhancedCard variant="success" hover>
                  <div className="p-4 text-center">
                    <FaTrophy className="display-4 text-success mb-3" />
                    <h5>Success Card</h5>
                    <p className="text-muted">This is a success variant card with hover effects.</p>
                  </div>
                </EnhancedCard>
              </Col>
              <Col lg={4} className="mb-4">
                <EnhancedCard glass hover>
                  <div className="p-4 text-center">
                    <FaStar className="display-4 text-warning mb-3" />
                    <h5>Glass Card</h5>
                    <p className="text-muted">This is a glass morphism card with backdrop blur.</p>
                  </div>
                </EnhancedCard>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Course Card Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Course Card</h2>
            <Row>
              <Col lg={6} className="mb-4">
                <CourseCard
                  course={sampleCourse}
                  onEnroll={handleEnroll}
                  onView={handleView}
                />
              </Col>
              <Col lg={6} className="mb-4">
                <LoadingSkeleton type="card" />
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Feature Cards Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Feature Cards</h2>
            <ResponsiveGrid cols={{ xs: 1, sm: 2, md: 3 }}>
              {features.map((feature, index) => (
                <FeatureCard
                  key={index}
                  title={feature.title}
                  description={feature.description}
                  icon={feature.icon}
                  variant={feature.variant}
                />
              ))}
            </ResponsiveGrid>
          </Col>
        </Row>

        {/* Testimonial Cards Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Testimonial Cards</h2>
            <ResponsiveGrid cols={{ xs: 1, sm: 2, md: 3 }}>
              {testimonials.map((testimonial, index) => (
                <TestimonialCard
                  key={index}
                  testimonial={testimonial}
                />
              ))}
            </ResponsiveGrid>
          </Col>
        </Row>

        {/* Enhanced Buttons Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Enhanced Buttons</h2>
            <div className="d-flex flex-wrap gap-3 mb-4">
              <EnhancedButton variant="primary" icon={<FaPlay />}>
                Primary Button
              </EnhancedButton>
              <EnhancedButton variant="success" icon={<FaCheck />}>
                Success Button
              </EnhancedButton>
              <EnhancedButton variant="warning" icon={<FaStar />}>
                Warning Button
              </EnhancedButton>
              <EnhancedButton variant="danger" icon={<FaHeart />}>
                Danger Button
              </EnhancedButton>
              <EnhancedButton variant="info" icon={<FaShare />}>
                Info Button
              </EnhancedButton>
            </div>
            
            <div className="d-flex flex-wrap gap-3 mb-4">
              <EnhancedButton variant="outline-primary" size="sm">
                Small Button
              </EnhancedButton>
              <EnhancedButton variant="outline-success" size="md">
                Medium Button
              </EnhancedButton>
              <EnhancedButton variant="outline-warning" size="lg">
                Large Button
              </EnhancedButton>
            </div>
            
            <div className="d-flex flex-wrap gap-3">
              <EnhancedButton glass icon={<FaBookmark />}>
                Glass Button
              </EnhancedButton>
              <EnhancedButton loading variant="primary">
                Loading Button
              </EnhancedButton>
            </div>
          </Col>
        </Row>

        {/* Enhanced Badges Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Enhanced Badges</h2>
            <div className="d-flex flex-wrap gap-3 mb-4">
              <EnhancedBadge variant="primary" icon={<FaCode />}>
                Programming
              </EnhancedBadge>
              <EnhancedBadge variant="success" icon={<FaPalette />}>
                Design
              </EnhancedBadge>
              <EnhancedBadge variant="warning" icon={<FaChartBar />}>
                Business
              </EnhancedBadge>
              <EnhancedBadge variant="danger" icon={<FaLanguage />}>
                Languages
              </EnhancedBadge>
              <EnhancedBadge variant="info" icon={<FaMusic />}>
                Music
              </EnhancedBadge>
              <EnhancedBadge variant="secondary" icon={<FaCamera />}>
                Photography
              </EnhancedBadge>
            </div>
          </Col>
        </Row>

        {/* Progress Bars Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Enhanced Progress Bars</h2>
            <Row>
              <Col md={6} className="mb-4">
                <h5>Course Progress</h5>
                <EnhancedProgress 
                  now={progress} 
                  variant="primary" 
                  animated 
                />
                <div className="mt-2">
                  <EnhancedButton 
                    size="sm" 
                    variant="outline-primary"
                    onClick={() => setProgress(Math.min(100, progress + 10))}
                  >
                    Increase Progress
                  </EnhancedButton>
                </div>
              </Col>
              <Col md={6} className="mb-4">
                <h5>Different Variants</h5>
                <EnhancedProgress now={75} variant="success" className="mb-3" />
                <EnhancedProgress now={45} variant="warning" className="mb-3" />
                <EnhancedProgress now={90} variant="danger" />
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Glass Container Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Glass Container</h2>
            <GlassContainer className="p-5 text-center">
              <h4 className="text-white mb-3">Glass Morphism Effect</h4>
              <p className="text-white-50 mb-4">
                This container uses backdrop blur and transparency for a modern glass effect.
              </p>
              <EnhancedButton variant="light" glass>
                Learn More
              </EnhancedButton>
            </GlassContainer>
          </Col>
        </Row>

        {/* Form Elements Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Enhanced Form Elements</h2>
            <Row>
              <Col md={6} className="mb-4">
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control 
                      type="email" 
                      placeholder="Enter your email"
                      className="form-control-lg"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Course Category</Form.Label>
                    <Form.Select className="form-select-lg">
                      <option>Select a category</option>
                      <option>Programming</option>
                      <option>Design</option>
                      <option>Business</option>
                      <option>Languages</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check 
                      type="checkbox" 
                      label="Subscribe to newsletter" 
                    />
                  </Form.Group>
                  <EnhancedButton type="submit" variant="primary">
                    Submit Form
                  </EnhancedButton>
                </Form>
              </Col>
              <Col md={6} className="mb-4">
                <EnhancedCard>
                  <div className="p-4">
                    <h5>Form Preview</h5>
                    <p className="text-muted">
                      The form elements above use enhanced styling with better focus states,
                      hover effects, and modern design patterns.
                    </p>
                    <div className="d-flex gap-2">
                      <EnhancedBadge variant="primary">Enhanced</EnhancedBadge>
                      <EnhancedBadge variant="success">Responsive</EnhancedBadge>
                      <EnhancedBadge variant="info">Accessible</EnhancedBadge>
                    </div>
                  </div>
                </EnhancedCard>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Loading States Section */}
        <Row className="mb-5">
          <Col>
            <h2 className="h3 mb-4">Loading States</h2>
            <Row>
              <Col md={4} className="mb-4">
                <LoadingSkeleton type="card" />
              </Col>
              <Col md={4} className="mb-4">
                <LoadingSkeleton type="list" />
              </Col>
              <Col md={4} className="mb-4">
                <LoadingSkeleton type="table" />
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>

      {/* Floating Action Button */}
      <FloatingActionButton
        icon={<FaPlus />}
        variant="primary"
        onClick={() => console.log('FAB clicked')}
      />

      {/* Notification FAB */}
      <FloatingActionButton
        icon={<FaBell />}
        variant="warning"
        size="sm"
        className="me-4"
        style={{ bottom: '120px' }}
        onClick={() => console.log('Notification clicked')}
      />
    </div>
  );
};

export default EnhancedUIDemo;
