import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const TestAuth = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const addResult = (message, type = 'info') => {
    setTestResults(prev => [...prev, { message, type, timestamp: new Date().toLocaleTimeString() }]);
  };

  const testBackendConnection = async () => {
    addResult('🔍 Testing backend connection...', 'info');
    try {
              const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@test.com', password: 'test' })
      });
      
      if (response.ok) {
        addResult('✅ Backend is running and responding', 'success');
      } else {
        addResult(`⚠️ Backend responded with status: ${response.status}`, 'warning');
      }
    } catch (error) {
      addResult(`❌ Backend connection failed: ${error.message}`, 'danger');
    }
  };

  const testLogin = async () => {
    addResult('🔐 Testing login with sample instructor...', 'info');
    setLoading(true);
    
    try {
      const result = await login({
        email: 'instructor@skillsphere.com',
        password: 'instructor123'
      });
      
      if (result.success) {
        addResult(`✅ Login successful! User: ${result.user.firstName} ${result.user.lastName} (${result.user.role})`, 'success');
      } else {
        addResult(`❌ Login failed: ${result.error}`, 'danger');
      }
    } catch (error) {
      addResult(`❌ Login error: ${error.message}`, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const testRegister = async () => {
    addResult('📝 Testing registration...', 'info');
    setLoading(true);
    
    try {
      const result = await register({
        firstName: 'Test',
        lastName: 'User',
        email: `test${Date.now()}@example.com`,
        password: 'test123456',
        role: 'Learner'
      });
      
      if (result.success) {
        addResult(`✅ Registration successful! User: ${result.user.firstName} ${result.user.lastName} (${result.user.role})`, 'success');
      } else {
        addResult(`❌ Registration failed: ${result.error}`, 'danger');
      }
    } catch (error) {
      addResult(`❌ Registration error: ${error.message}`, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const testAllSampleUsers = async () => {
    addResult('👥 Testing all sample users...', 'info');
    setLoading(true);
    
    const sampleUsers = [
      { email: 'admin@skillsphere.com', password: 'admin123', role: 'Admin' },
      { email: 'instructor@skillsphere.com', password: 'instructor123', role: 'Instructor' },
      { email: 'student@skillsphere.com', password: 'student123', role: 'Student' }
    ];
    
    for (const user of sampleUsers) {
      try {
        const result = await login(user);
        if (result.success) {
          addResult(`✅ ${user.role} login successful: ${result.user.firstName} ${result.user.lastName}`, 'success');
        } else {
          addResult(`❌ ${user.role} login failed: ${result.error}`, 'danger');
        }
      } catch (error) {
        addResult(`❌ ${user.role} login error: ${error.message}`, 'danger');
      }
    }
    
    setLoading(false);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <Container className="py-4">
      <Row>
        <Col md={6}>
          <Card>
            <Card.Header>
              <h4>🔧 Authentication Test Panel</h4>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button 
                  variant="outline-primary" 
                  onClick={testBackendConnection}
                  disabled={loading}
                >
                  Test Backend Connection
                </Button>
                
                <Button 
                  variant="outline-success" 
                  onClick={testLogin}
                  disabled={loading}
                >
                  Test Login (Instructor)
                </Button>
                
                <Button 
                  variant="outline-info" 
                  onClick={testRegister}
                  disabled={loading}
                >
                  Test Registration
                </Button>
                
                <Button 
                  variant="outline-warning" 
                  onClick={testAllSampleUsers}
                  disabled={loading}
                >
                  Test All Sample Users
                </Button>
                
                <Button 
                  variant="outline-secondary" 
                  onClick={clearResults}
                >
                  Clear Results
                </Button>
              </div>
              
              {loading && (
                <div className="text-center mt-3">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card>
            <Card.Header>
              <h4>📊 Test Results</h4>
            </Card.Header>
            <Card.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {testResults.length === 0 ? (
                <p className="text-muted">No test results yet. Run a test to see results here.</p>
              ) : (
                testResults.map((result, index) => (
                  <Alert 
                    key={index} 
                    variant={result.type} 
                    className="mb-2"
                    style={{ fontSize: '0.9rem' }}
                  >
                    <small className="text-muted">{result.timestamp}</small>
                    <br />
                    {result.message}
                  </Alert>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <h4>📋 Sample User Credentials</h4>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4}>
                  <h6>👑 Admin User</h6>
                  <p><strong>Email:</strong> admin@skillsphere.com</p>
                  <p><strong>Password:</strong> admin123</p>
                  <p><strong>Role:</strong> Admin</p>
                </Col>
                <Col md={4}>
                  <h6>👨‍🏫 Instructor User</h6>
                  <p><strong>Email:</strong> instructor@skillsphere.com</p>
                  <p><strong>Password:</strong> instructor123</p>
                  <p><strong>Role:</strong> Instructor</p>
                </Col>
                <Col md={4}>
                  <h6>👨‍🎓 Student User</h6>
                  <p><strong>Email:</strong> student@skillsphere.com</p>
                  <p><strong>Password:</strong> student123</p>
                  <p><strong>Role:</strong> Student</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default TestAuth; 