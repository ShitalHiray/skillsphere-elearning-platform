import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaHome, FaSignInAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const Unauthorized = () => {
  const { user } = useAuth();
  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="text-center shadow">
            <Card.Body className="p-5">
              <FaExclamationTriangle size={80} className="text-warning mb-4" />
              <h2 className="text-danger mb-3">Access Denied</h2>
              <p className="lead text-muted mb-4">
                You don't have permission to access this page. 
                Please contact your administrator if you believe this is an error.
              </p>
              {user && (
                <div className="mb-3">
                  <small className="text-muted">[Debug] Your current role: <b>{user.role}</b></small>
                </div>
              )}
              <div className="d-flex gap-3 justify-content-center">
                <Button as={Link} to="/" variant="primary">
                  <FaHome className="me-2" />
                  Go Home
                </Button>
                <Button as={Link} to="/login" variant="outline-primary">
                  <FaSignInAlt className="me-2" />
                  Login
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Unauthorized; 