import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, ProgressBar, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { courseAPI, enrollmentAPI } from '../services/api';
import { FaBook, FaPlay, FaTrophy, FaClock, FaGraduationCap, FaSignOutAlt, FaUsers, FaQuestionCircle } from 'react-icons/fa';

const MyEnrollments = () => {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursesRes, enrollmentsRes] = await Promise.all([
        courseAPI.getAllCourses(),
        enrollmentAPI.getMyEnrollments()
      ]);
      
      setCourses(coursesRes.data);
      setEnrollments(enrollmentsRes.data);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollInCourse = async (courseId) => {
    try {
      await enrollmentAPI.createEnrollment(courseId);
      // Refresh enrollments
      const enrollmentsRes = await enrollmentAPI.getMyEnrollments();
      setEnrollments(enrollmentsRes.data);
    } catch (err) {
      setError('Failed to enroll in course');
      console.error('Error enrolling:', err);
    }
  };

  const handleUnenroll = async (courseId) => {
    if (window.confirm('Are you sure you want to unenroll from this course? Your progress will be lost.')) {
      try {
        await enrollmentAPI.unenrollFromCourse(courseId);
        // Refresh enrollments
        const enrollmentsRes = await enrollmentAPI.getMyEnrollments();
        setEnrollments(enrollmentsRes.data);
      } catch (err) {
        setError('Failed to unenroll from course');
        console.error('Error unenrolling:', err);
      }
    }
  };

  const isEnrolled = (courseId) => {
    return enrollments.some(enrollment => enrollment.course?.id === courseId);
  };

  const getEnrollment = (courseId) => {
    return enrollments.find(enrollment => enrollment.course?.id === courseId);
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h1 className="display-6 fw-bold">
            <FaGraduationCap className="me-2" />
            My Courses
          </h1>
          <p className="lead text-muted">
            Browse all available courses and track your learning progress
          </p>
        </Col>
      </Row>

      {/* Courses */}
      {courses.length === 0 ? (
        <Row>
          <Col>
            <Card className="text-center py-5">
              <Card.Body>
                <FaGraduationCap size={80} className="text-muted mb-4" />
                <h3>No Courses Available</h3>
                <p className="text-muted mb-4">
                  There are no courses available at the moment. Check back later!
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Row>
          {courses.map((course) => {
            const enrolled = isEnrolled(course.id);
            const enrollment = getEnrollment(course.id);
            
            return (
              <Col md={6} lg={4} key={course.id} className="mb-4">
                <Card className="h-100">
                  {course.imageUrl && (
                    <Card.Img 
                      variant="top" 
                      src={course.imageUrl} 
                      alt={course.title}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                  )}
                  <Card.Body className="d-flex flex-column">
                    <Card.Title>{course.title}</Card.Title>
                    <Card.Text className="text-muted flex-grow-1">
                      {course.description?.substring(0, 120)}...
                    </Card.Text>
                    
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">Instructor:</small>
                        <span className="fw-bold">{course.instructor?.firstName} {course.instructor?.lastName}</span>
                      </div>
                      
                      {enrolled && enrollment && (
                        <div className="mb-2">
                          
                          
                        </div>
                      )}
                      
                      <div className="d-flex gap-2 mb-2">
                        <Badge bg="info">
                          <FaUsers className="me-1" />
                          {course.enrollmentCount || 0} students
                        </Badge>
                        <Badge bg="secondary">
                          <FaQuestionCircle className="me-1" />
                          {course.quizCount || 0} quizzes
                        </Badge>
                      </div>
                      
                      {course.price > 0 && (
                        <div className="text-end">
                          <span className="h5 text-primary">₹{course.price}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="d-grid gap-2 mt-auto">
                      {enrolled ? (
                        <>
                          <Button 
                            variant="primary" 
                            as={Link} 
                            to={`/student/content/${course.id}`}
                          >
                            <FaPlay className="me-2" />
                            Continue Learning
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleUnenroll(course.id)}
                          >
                            <FaSignOutAlt className="me-2" />
                            Unenroll
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="success" 
                          onClick={() => handleEnrollInCourse(course.id)}
                        >
                          <FaGraduationCap className="me-2" />
                          Enroll Now
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                  <Card.Footer>
                    <small className="text-muted">
                      {enrolled ? (
                        <>
                          Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                          {enrollment.isCompleted && (
                            <Badge bg="success" className="ms-2">
                              <FaTrophy className="me-1" />
                              Completed
                            </Badge>
                          )}
                        </>
                      ) : (
                        `Created: ${new Date(course.createdAt).toLocaleDateString()}`
                      )}
                    </small>
                  </Card.Footer>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </Container>
  );
};

export default MyEnrollments; 