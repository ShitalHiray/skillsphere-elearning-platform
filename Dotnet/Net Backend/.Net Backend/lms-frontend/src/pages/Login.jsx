import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  FaGraduationCap, FaEye, FaEyeSlash, FaGoogle, FaFacebook, FaLinkedin,
  FaEnvelope, FaLock, FaUserCheck, FaShieldAlt
} from 'react-icons/fa';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(formData);
      if (result?.success) {
        const role = result.user?.role;
        if (role === 'Admin') navigate('/admin-dashboard');
        else if (role === 'Instructor') navigate('/instructor/dashboard');
        else navigate('/student/dashboard');
      } else {
        setError(result?.error || 'Invalid email or password. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    // Placeholder for social login
    console.log(`${provider} login clicked`);
  };

  return (
    <div className="login-page">
      {/* Background Animation */}
      <div className="background-animation">
        <div className="floating-shapes">
          <div className="shape shape-1" />
          <div className="shape shape-2" />
          <div className="shape shape-3" />
          <div className="shape shape-4" />
          <div className="shape shape-5" />
        </div>
      </div>

      <Container fluid className="login-container">
        <Row className="justify-content-center align-items-center min-vh-100">
          <Col xs={12}>
            <div className="login-content">
              {/* Left Side - Branding */}
              <div className="login-branding">
                <div className="brand-content">
                  <div className="brand-logo">
                    <FaGraduationCap className="logo-icon" />
                    <h1 className="brand-title">Skill Sphere</h1>
                  </div>
                  <h2 className="brand-subtitle">Welcome Back!</h2>
                  <p className="brand-description">
                    Continue your learning journey with our comprehensive e-learning platform.
                    Access courses, track progress, and achieve your goals.
                  </p>

                  {/* Feature Highlights */}
                  <div className="feature-highlights">
                    <div className="feature-item">
                      <div className="feature-icon"><FaUserCheck /></div>
                      <div className="feature-text">
                        <h5>Personalized Learning</h5>
                        <p>Get course suggestions tailored to your path.</p>
                      </div>
                    </div>
                    <div className="feature-item">
                      <div className="feature-icon"><FaShieldAlt /></div>
                      <div className="feature-text">
                        <h5>Secure Access</h5>
                        <p>Industry-standard authentication and privacy.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Login Form */}
              <div className="login-form-container">
                <Card className="login-card">
                  <Card.Body className="p-4 p-md-5">
                    <div className="text-center mb-4">
                      <h3 className="login-title">Sign In</h3>
                      <p className="login-subtitle">Enter your credentials to access your account</p>
                    </div>

                    {error && (
                      <Alert variant="danger" className="mb-4">
                        <FaEnvelope className="me-2" />
                        {error}
                      </Alert>
                    )}

                    <Form onSubmit={handleSubmit} noValidate>
                      <Form.Group className="mb-3">
                        <Form.Label className="form-label">
                          <FaEnvelope className="me-2" />
                          Email Address
                        </Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="you@example.com"
                          className="form-control-custom"
                          autoComplete="email"
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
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
                            placeholder="Enter your password"
                            className="form-control-custom"
                            autoComplete="current-password"
                            required
                          />
                          <Button
                            type="button"
                            variant="link"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                          </Button>
                        </div>
                      </Form.Group>

                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <Form.Check
                          type="checkbox"
                          id="remember-me"
                          label="Remember me"
                          className="remember-checkbox"
                        />
                        
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        className="login-btn w-100 mb-3"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" />
                            Signing In...
                          </>
                        ) : (
                          <>
                            <FaEnvelope className="me-2" />
                            Sign In
                          </>
                        )}
                      </Button>

                     

                      <div className="text-center mt-3">
                        <p className="register-text">
                          Don&apos;t have an account?{' '}
                          <Link to="/register" className="register-link">Sign up here</Link>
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

export default Login;
