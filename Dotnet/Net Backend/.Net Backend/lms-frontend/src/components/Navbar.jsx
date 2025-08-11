import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Button, Dropdown, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaBook, 
  FaUser, 
  FaSignOutAlt, 
  FaCog, 
  FaGraduationCap, 
  FaChalkboardTeacher, 
  FaUsersCog,
  FaHome,
  FaInfoCircle,
  FaQuestionCircle
} from 'react-icons/fa';
import './Navbar.css';

const NavigationBar = () => {
  const { user, logout, isStudent, isInstructor, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavLinkClass = (path) => {
    return location.pathname === path ? 'nav-link active' : 'nav-link';
  };

  const getDashboardLink = () => {
    if (isStudent) return '/student/dashboard';
    if (isInstructor) return '/instructor/dashboard';
    if (isAdmin) return '/admin-dashboard';
    return '/';
  };

  const getDashboardText = () => {
    if (isStudent) return 'Student Dashboard';
    if (isInstructor) return 'Instructor Dashboard';
    if (isAdmin) return 'Admin Dashboard';
    return 'Dashboard';
  };

  const getDashboardIcon = () => {
    if (isStudent) return <FaGraduationCap />;
    if (isInstructor) return <FaChalkboardTeacher />;
    if (isAdmin) return <FaUsersCog />;
    return <FaUser />;
  };

  return (
    <Navbar 
      bg="light" 
      variant="light" 
      expand="lg" 
      className="navbar-custom"
      expanded={expanded}
      onToggle={() => setExpanded(!expanded)}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="navbar-brand-custom">
          <FaBook className="me-2" />
                          Skill Sphere E-Learning Platform
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link 
              as={Link} 
              to="/" 
              className={getNavLinkClass('/')}
              onClick={() => setExpanded(false)}
            >
              <FaHome className="me-1" />
              Home
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/courses" 
              className={getNavLinkClass('/courses')}
              onClick={() => setExpanded(false)}
            >
              <FaBook className="me-1" />
              Courses
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/about" 
              className={getNavLinkClass('/about')}
              onClick={() => setExpanded(false)}
            >
              <FaInfoCircle className="me-1" />
              About
            </Nav.Link>
          </Nav>

          <Nav className="ms-auto">
            {user ? (
              <>
                {/* Dashboard Link */}
                <Nav.Link 
                  as={Link} 
                  to={getDashboardLink()} 
                  className={getNavLinkClass(getDashboardLink())}
                  onClick={() => setExpanded(false)}
                >
                  {getDashboardIcon()}
                  <span className="ms-1 d-none d-lg-inline">{getDashboardText()}</span>
                </Nav.Link>

                {/* User Dropdown */}
                <Dropdown align="end">
                  <Dropdown.Toggle variant="outline-primary" id="dropdown-basic" className="user-dropdown">
                    <FaUser className="me-1" />
                    <span className="d-none d-lg-inline">
                      {user.firstName} {user.lastName}
                    </span>
                    <Badge 
                      bg={isStudent ? 'success' : isInstructor ? 'warning' : 'danger'} 
                      className="ms-1"
                    >
                      {isStudent ? 'Student' : isInstructor ? 'Instructor' : 'Admin'}
                    </Badge>
                  </Dropdown.Toggle>

                  <Dropdown.Menu>
                    <Dropdown.Header>
                      <strong>{user.firstName} {user.lastName}</strong>
                      <br />
                      <small className="text-muted">{user.email}</small>
                    </Dropdown.Header>
                    <Dropdown.Divider />
                    
                    <Dropdown.Item as={Link} to="/profile" onClick={() => setExpanded(false)}>
                      <FaCog className="me-2" />
                      Profile Settings
                    </Dropdown.Item>
                    
                    {isStudent && (
                      <>
                        <Dropdown.Item as={Link} to="/my-enrollments" onClick={() => setExpanded(false)}>
                          <FaGraduationCap className="me-2" />
                          My Enrollments
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/my-quizzes" onClick={() => setExpanded(false)}>
                          <FaBook className="me-2" />
                          My Quizzes
                        </Dropdown.Item>
                      </>
                    )}
                    
                    {isInstructor && (
                      <>
                        <Dropdown.Item as={Link} to="/create-course" onClick={() => setExpanded(false)}>
                          <FaBook className="me-2" />
                          Create Course
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/create-quiz" onClick={() => setExpanded(false)}>
                          <FaGraduationCap className="me-2" />
                          Create Quiz
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/upload-content" onClick={() => setExpanded(false)}>
                          <FaBook className="me-2" />
                          Upload Content
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/manage-content" onClick={() => setExpanded(false)}>
                          <FaCog className="me-2" />
                          Manage Content
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/manage-courses" onClick={() => setExpanded(false)}>
                          <FaChalkboardTeacher className="me-2" />
                          Manage Courses
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/manage-quizzes" onClick={() => setExpanded(false)}>
                          <FaQuestionCircle className="me-2" />
                          Manage Quizzes
                        </Dropdown.Item>
                      </>
                    )}
                    
                    {isAdmin && (
                      <>
                        <Dropdown.Item as={Link} to="/admin/users" onClick={() => setExpanded(false)}>
                          <FaUsersCog className="me-2" />
                          Manage Users
                        </Dropdown.Item>
                        <Dropdown.Item as={Link} to="/admin/courses" onClick={() => setExpanded(false)}>
                          <FaBook className="me-2" />
                          Manage Courses
                        </Dropdown.Item>
                        
                      </>
                    )}
                    
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={handleLogout} className="text-danger">
                      <FaSignOutAlt className="me-2" />
                      Logout
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="me-2">
                  <Button variant="outline-primary" size="sm">
                    Login
                  </Button>
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;
