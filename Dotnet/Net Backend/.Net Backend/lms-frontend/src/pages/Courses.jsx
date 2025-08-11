import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { courseAPI } from '../services/api';
import { FaBook, FaUsers, FaPlay, FaStar, FaChalkboardTeacher } from 'react-icons/fa';
import BackButton from '../components/BackButton';
import './Courses.css';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching courses...');
      
      const response = await courseAPI.getPublishedCourses();
      console.log('Courses response:', response);
      console.log('Courses data:', response.data);
      
      if (response.data && Array.isArray(response.data)) {
        console.log(`Found ${response.data.length} courses`);
        setCourses(response.data);
      } else {
        console.error('Invalid courses data format:', response.data);
        setError('Invalid data format received from server');
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.details || err.message || 'Unknown error';
      setError('Failed to load courses: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <div className="loading-container">
          <Spinner animation="border" role="status" className="loading-spinner">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <h3 className="mt-3">Loading courses...</h3>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="error-alert">
          <h4>Error Loading Courses</h4>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={fetchCourses}>
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <div className="courses-page">
      <Container className="mt-4">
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
              <h2 className="display-5 fw-bold mb-0 courses-title">Available Courses</h2>
            </div>
            <p className="lead text-muted courses-subtitle">
              Discover a wide range of courses from expert instructors
            </p>
          </Col>
        </Row>

        {courses.length === 0 ? (
          <Row>
            <Col className="text-center">
              <div className="no-courses-container">
                <div className="no-courses-icon">
                  <FaBook size={64} />
                </div>
                <h3 className="mt-3">No Courses Available</h3>
                <p className="text-muted">Check back later for new courses!</p>
                <Button variant="primary" onClick={fetchCourses}>
                  Refresh
                </Button>
              </div>
            </Col>
          </Row>
        ) : (
          <Row>
            {courses.map((course) => (
              <Col key={course.id} lg={4} md={6} className="mb-4">
                <Card className="course-card h-100 shadow-sm">
                  {course.imageUrl && (
                    <Card.Img 
                      variant="top" 
                      src={course.imageUrl} 
                      alt={course.title}
                      className="course-image"
                    />
                  )}
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="fw-bold course-title">{course.title}</Card.Title>
                    <Card.Text className="text-muted flex-grow-1 course-description">
                      {course.description && course.description.length > 100 
                        ? `${course.description.substring(0, 100)}...` 
                        : course.description
                      }
                    </Card.Text>
                    
                    <div className="mb-3">
                      <small className="text-muted instructor-info">
                        <FaChalkboardTeacher className="me-1" />
                        {course.instructor?.firstName} {course.instructor?.lastName}
                      </small>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <Badge bg="primary" className="me-2 course-badge">
                          <FaBook className="me-1" />
                          {course.contentCount || 0} Lessons
                        </Badge>
                        <Badge bg="success" className="course-badge">
                          <FaPlay className="me-1" />
                          {course.quizCount || 0} Quizzes
                        </Badge>
                      </div>
                      <div>
                        <Badge bg="info" className="course-badge">
                          <FaUsers className="me-1" />
                          {course.enrollmentCount || 0} Students
                        </Badge>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        {course.price > 0 ? (
                          <span className="fw-bold text-primary course-price">₹{course.price}</span>
                        ) : (
                          <Badge bg="success" className="course-badge">Free</Badge>
                        )}
                      </div>
                      <Button 
                        as={Link} 
                        to={`/courses/${course.id}`} 
                        variant="outline-primary"
                        className="view-course-btn"
                      >
                        View Course
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default Courses; 