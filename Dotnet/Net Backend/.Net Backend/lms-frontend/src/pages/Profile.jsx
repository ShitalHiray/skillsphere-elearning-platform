import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { FaUser, FaEnvelope, FaGraduationCap, FaChalkboardTeacher, FaCrown, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import BackButton from '../components/BackButton';
import './Profile.css';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Student':
        return <FaGraduationCap className="text-success" />;
      case 'Instructor':
        return <FaChalkboardTeacher className="text-primary" />;
      case 'Admin':
        return <FaCrown className="text-warning" />;
      default:
        return <FaUser className="text-secondary" />;
    }
  };

  const getRoleBadge = (role) => {
    const variants = {
      'Student': 'success',
      'Instructor': 'primary',
      'Admin': 'warning'
    };
    return <Badge bg={variants[role] || 'secondary'}>{role}</Badge>;
  };

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError('First name is required');
      return false;
    }
    if (!formData.lastName.trim()) {
      setError('Last name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    // Password validation only if user wants to change password
    if (formData.newPassword || formData.confirmPassword) {
      if (!formData.currentPassword) {
        setError('Current password is required to change password');
        return false;
      }
      if (formData.newPassword.length < 6) {
        setError('New password must be at least 6 characters long');
        return false;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setError('New passwords do not match');
        return false;
      }
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const updateData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim()
      };

      // Only include password data if user wants to change password
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      const response = await authAPI.updateProfile(updateData);
      
      if (response.data) {
        setSuccess('Profile updated successfully!');
        updateUser(response.data);
        setIsEditing(false);
        
        // Clear password fields
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
      }
    } catch (err) {
      console.error('Profile update error:', err);
      setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
    // Reset form data to original user data
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  if (!user) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Please log in to view your profile.</Alert>
      </Container>
    );
  }

  return (
    <div className="profile-page">
      <Container className="py-5">
        <Row className="mb-4">
          <Col>
            <div className="d-flex align-items-center mb-3">
              <BackButton 
                variant="outline-secondary" 
                size="sm" 
                className="me-3"
                showHomeButton={true}
                showDashboardButton={true}
              >
                Back
              </BackButton>
              <h1 className="mb-0">
                <FaUser className="me-2 text-primary" />
                My Profile
              </h1>
            </div>
            <p className="text-muted">Manage your account information and settings</p>
          </Col>
        </Row>

        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        <Row>
          <Col lg={8}>
            <Card className="profile-card">
              <Card.Header className="profile-header">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <FaUser className="me-2" />
                    Personal Information
                  </h5>
                  {!isEditing && (
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      onClick={() => setIsEditing(true)}
                    >
                      <FaEdit className="me-1" />
                      Edit Profile
                    </Button>
                  )}
                </div>
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>First Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Enter first name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Last Name</Form.Label>
                        <Form.Control
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Enter last name"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="Enter email address"
                    />
                  </Form.Group>

                  {isEditing && (
                    <>
                      <hr />
                      <h6 className="mb-3">Change Password (Optional)</h6>
                      <Row>
                        <Col md={12}>
                          <Form.Group className="mb-3">
                            <Form.Label>Current Password</Form.Label>
                            <Form.Control
                              type="password"
                              name="currentPassword"
                              value={formData.currentPassword}
                              onChange={handleInputChange}
                              placeholder="Enter current password"
                            />
                            <Form.Text className="text-muted">
                              Required only if you want to change your password
                            </Form.Text>
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>New Password</Form.Label>
                            <Form.Control
                              type="password"
                              name="newPassword"
                              value={formData.newPassword}
                              onChange={handleInputChange}
                              placeholder="Enter new password"
                            />
                            <Form.Text className="text-muted">
                              Minimum 6 characters
                            </Form.Text>
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Confirm New Password</Form.Label>
                            <Form.Control
                              type="password"
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              placeholder="Confirm new password"
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                    </>
                  )}

                  {isEditing && (
                    <div className="d-flex gap-2">
                      <Button 
                        type="submit" 
                        variant="primary" 
                        disabled={loading}
                      >
                        {loading ? 'Saving...' : (
                          <>
                            <FaSave className="me-1" />
                            Save Changes
                          </>
                        )}
                      </Button>
                      <Button 
                        type="button" 
                        variant="secondary" 
                        onClick={handleCancel}
                        disabled={loading}
                      >
                        <FaTimes className="me-1" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="profile-sidebar">
              <Card.Header className="profile-header">
                <h5 className="mb-0">
                  <FaUser className="me-2" />
                  Account Details
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="text-center mb-4">
                  <div className="profile-avatar">
                    {getRoleIcon(user.role)}
                  </div>
                  <h5 className="mt-3 mb-1">{user.firstName} {user.lastName}</h5>
                  <p className="text-muted mb-2">{user.email}</p>
                  {getRoleBadge(user.role)}
                </div>

                <div className="profile-info">
                  <div className="info-item">
                    <strong>Account Status:</strong>
                    <Badge bg={user.isActive ? 'success' : 'danger'} className="ms-2">
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="info-item">
                    <strong>Member Since:</strong>
                    <span className="ms-2">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="info-item">
                    <strong>Last Updated:</strong>
                    <span className="ms-2">
                      {user.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Never'}
                    </span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Profile; 