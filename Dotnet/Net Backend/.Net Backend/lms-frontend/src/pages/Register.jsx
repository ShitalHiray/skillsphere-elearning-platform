import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaGraduationCap, FaEye, FaEyeSlash, FaGoogle, FaFacebook, FaLinkedin, FaEnvelope, FaLock, FaUser, FaUserGraduate, FaChalkboardTeacher, FaCrown, FaCheckCircle } from 'react-icons/fa';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Learner'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('First name and last name are required');
      return false;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      const result = await register(formData);
      if (result.success) {
        // Navigate based on user role
        const role = result.user.role;
        if (role === 'Admin') {
          navigate('/admin-dashboard');
        } else if (role === 'Instructor') {
          navigate('/instructor/dashboard');
        } else {
          navigate('/student/dashboard');
        }
      } else {
        setError(result.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialRegister = (provider) => {
    // Placeholder for social registration
    console.log(`${provider} registration clicked`);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Learner': return <FaUserGraduate />;
      case 'Instructor': return <FaChalkboardTeacher />;
      case 'Admin': return <FaCrown />;
      default: return <FaUser />;
    }
  };

  const getRoleDescription = (role) => {
    switch (role) {
      case 'Learner': return 'Access courses, track progress, and earn certificates';
      case 'Instructor': return 'Create courses, manage content, and teach students';
      case 'Admin': return 'Manage platform, users, and system settings';
      default: return '';
    }
  };

  return (
    <div className="register-page">
      {/* Background Animation */}
      <div className="background-animation">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
          <div className="shape shape-6"></div>
        </div>
      </div>

      <Container fluid className="register-container">
        <Row className="justify-content-center align-items-center min-vh-100">
          <Col lg={8} md={10} sm={12}>
            <div className="register-content">
              {/* Left Side - Branding */}
              <div className="register-branding">
                <div className="brand-content">
                  <div className="brand-logo">
                    <FaGraduationCap className="logo-icon" />
                    <h1 className="brand-title">Skill Sphere</h1>
                  </div>
                  <h2 className="brand-subtitle">Join Our Community!</h2>
                  <p className="brand-description">
                    Start your learning journey today. Choose your role and begin exploring 
                    our comprehensive e-learning platform designed for success.
                  </p>
                  
                  {/* Role Selection Preview */}
                  <div className="role-preview">
                    <h4>Choose Your Path</h4>
                    <div className="role-options">
                      <div className={`role-option ${formData.role === 'Learner' ? 'active' : ''}`}>
                        <div className="role-icon">
                          <FaUserGraduate />
                        </div>
                        <div className="role-info">
                          <h5>Learner</h5>
                          <p>Access courses, track progress, and earn certificates</p>
                        </div>
                      </div>
                      <div className={`role-option ${formData.role === 'Instructor' ? 'active' : ''}`}>
                        <div className="role-icon">
                          <FaChalkboardTeacher />
                        </div>
                        <div className="role-info">
                          <h5>Instructor</h5>
                          <p>Create courses, manage content, and teach students</p>
                        </div>
                      </div>
                      <div className={`role-option ${formData.role === 'Admin' ? 'active' : ''}`}>
                        <div className="role-icon">
                          <FaCrown />
                        </div>
                        <div className="role-info">
                          <h5>Admin</h5>
                          <p>Manage platform, users, and system settings</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  
                </div>
              </div>

              {/* Right Side - Registration Form */}
              <div className="register-form-container">
                <Card className="register-card">
                  <Card.Body className="p-5">
                    <div className="text-center mb-4">
                      <h3 className="register-title">Create Account</h3>
                      <p className="register-subtitle">Join thousands of learners worldwide</p>
                    </div>

                    {error && (
                      <Alert variant="danger" className="mb-4">
                        <FaEnvelope className="me-2" />
                        {error}
                      </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-4">
                            <Form.Label className="form-label">
                              <FaUser className="me-2" />
                              First Name
                            </Form.Label>
                            <Form.Control
                              type="text"
                              name="firstName"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              placeholder="Enter your first name"
                              className="form-control-custom"
                              required
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-4">
                            <Form.Label className="form-label">
                              <FaUser className="me-2" />
                              Last Name
                            </Form.Label>
                            <Form.Control
                              type="text"
                              name="lastName"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              placeholder="Enter your last name"
                              className="form-control-custom"
                              required
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Form.Group className="mb-4">
                        <Form.Label className="form-label">
                          <FaEnvelope className="me-2" />
                          Email Address
                        </Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Enter your email"
                          className="form-control-custom"
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="form-label">
                          {getRoleIcon(formData.role)}
                          <span className="ms-2">Role</span>
                        </Form.Label>
                        <Form.Select
                          name="role"
                          value={formData.role}
                          onChange={handleInputChange}
                          className="form-control-custom"
                        >
                          <option value="Learner">Learner</option>
                          <option value="Instructor">Instructor</option>
                         
                        </Form.Select>
                        <small className="text-muted mt-2 d-block">
                          {getRoleDescription(formData.role)}
                        </small>
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="form-label">
                          <FaLock className="me-2" />
                          Password
                        </Form.Label>
                        <div className="password-input-group">
                          <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="Create a password"
                            className="form-control-custom"
                            required
                          />
                          <Button
                            type="button"
                            variant="link"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                          </Button>
                        </div>
                        <small className="text-muted">
                          Password must be at least 6 characters long
                        </small>
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="form-label">
                          <FaLock className="me-2" />
                          Confirm Password
                        </Form.Label>
                        <div className="password-input-group">
                          <Form.Control
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="Confirm your password"
                            className="form-control-custom"
                            required
                          />
                          <Button
                            type="button"
                            variant="link"
                            className="password-toggle"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                          </Button>
                        </div>
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Check
                          type="checkbox"
                          id="terms"
                          label="I agree to the Terms of Service and Privacy Policy"
                          className="terms-checkbox"
                          required
                        />
                      </Form.Group>

                      <Button
                        type="submit"
                        variant="primary"
                        className="register-btn w-100 mb-4"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <div className="spinner-border spinner-border-sm me-2" role="status">
                              <span className="visually-hidden">Loading...</span>
                            </div>
                            Creating Account...
                          </>
                        ) : (
                          <>
                            <FaUser className="me-2" />
                            Create Account
                          </>
                        )}
                      </Button>

                      

                      <div className="text-center mt-4">
                        <p className="login-text">
                          Already have an account?{' '}
                          <Link to="/login" className="login-link">
                            Sign in here
                          </Link>
                        </p>
                      </div>
                    </Form>
                  </Card.Body>
                </Card>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Register; 