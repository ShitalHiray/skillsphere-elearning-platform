import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { instructorAPI, courseAPI, quizAPI } from '../services/api';
import { FaBook, FaUsers, FaQuestionCircle, FaChartLine, FaEdit, FaTrash, FaPlus, FaEye, FaUpload } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Data states
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalEnrollments: 0,
    totalContent: 0,
    activeQuizzes: 0
  });
  const [courses, setCourses] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [coursesRes, statsRes] = await Promise.all([
        instructorAPI.getMyCourses().catch(err => {
          console.error('Error fetching courses:', err);
          return { data: [] };
        }),
        instructorAPI.getDashboardStats().catch(err => {
          console.error('Error fetching stats:', err);
          return { data: { totalCourses: 0, totalEnrollments: 0, totalContent: 0, activeQuizzes: 0 } };
        })
      ]);

      setCourses(coursesRes.data || []);
      setStats({
        totalCourses: statsRes.data?.totalCourses || 0,
        totalEnrollments: statsRes.data?.totalEnrollments || 0,
        totalContent: statsRes.data?.totalContent || 0,
        activeQuizzes: statsRes.data?.activeQuizzes || 0
      });

      generateRecentActivities();
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateRecentActivities = () => {
    const activities = [
      { type: 'enrollment', message: 'New student enrolled in your course', time: '2 minutes ago' },
      { type: 'quiz', message: 'Student completed quiz', time: '15 minutes ago' },
      { type: 'content', message: 'Content uploaded successfully', time: '1 hour ago' },
      { type: 'course', message: 'Course updated', time: '2 hours ago' }
    ];
    setRecentActivities(activities);
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseAPI.deleteCourse(courseId);
        setCourses(courses.filter(c => c.id !== courseId));
        setStats(prev => ({ ...prev, totalCourses: prev.totalCourses - 1 }));
        setSuccess('Course deleted successfully');
      } catch (error) {
        console.error('Error deleting course:', error);
        setError('Failed to delete course');
      }
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex align-items-center mb-2">
            <BackButton 
              variant="outline-secondary" 
              size="sm" 
              className="me-3"
              showHomeButton={true}
              showDashboardButton={false}
            >
              Back to Dashboard
            </BackButton>
            <h2 className="mb-0">
              <FaBook className="me-2 text-primary" />
              Instructor Dashboard
            </h2>
          </div>
          <p className="text-muted">Welcome back, {user?.firstName}! Manage your courses and content</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center border-primary">
            <Card.Body>
              <FaBook className="text-primary mb-2" size="2em" />
              <h4>{stats.totalCourses}</h4>
              <p className="text-muted mb-0">Total Courses</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center border-success">
            <Card.Body>
              <FaUsers className="text-success mb-2" size="2em" />
              <h4>{stats.totalEnrollments}</h4>
              <p className="text-muted mb-0">Total Enrollments</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center border-info">
            <Card.Body>
              <FaUpload className="text-info mb-2" size="2em" />
              <h4>{stats.totalContent}</h4>
              <p className="text-muted mb-0">Content Items</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center border-warning">
            <Card.Body>
              <FaQuestionCircle className="text-warning mb-2" size="2em" />
              <h4>{stats.activeQuizzes}</h4>
              <p className="text-muted mb-0">Active Quizzes</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={3} className="mb-3">
                  <Button variant="primary" className="w-100" as={Link} to="/create-course">
                    <FaPlus className="me-2" />
                    Create Course
                  </Button>
                </Col>
                <Col md={3} className="mb-3">
                  <Button variant="success" className="w-100" as={Link} to="/create-quiz">
                    <FaQuestionCircle className="me-2" />
                    Create Quiz
                  </Button>
                </Col>
                <Col md={3} className="mb-3">
                  <Button variant="info" className="w-100" as={Link} to="/upload-content">
                    <FaUpload className="me-2" />
                    Upload Content
                  </Button>
                </Col>
                <Col md={3} className="mb-3">
                  <Button variant="warning" className="w-100" as={Link} to="/manage-content">
                    <FaEdit className="me-2" />
                    Manage Content
                  </Button>
                </Col>
                <Col md={3} className="mb-3">
                  <Button variant="secondary" className="w-100" as={Link} to="/manage-courses">
                    <FaBook className="me-2" />
                    Manage Courses & Quizzes
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Getting Started Section in Center */}
      <Row className="mb-4 justify-content-center">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Getting Started Guide</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant="outline-primary" size="sm" as={Link} to="/create-course">
                  <FaBook className="me-2" />
                  Create Your First Course
                </Button>
                <Button variant="outline-success" size="sm" as={Link} to="/create-quiz">
                  <FaQuestionCircle className="me-2" />
                  Add Quizzes to Courses
                </Button>
                <Button variant="outline-info" size="sm" as={Link} to="/upload-content">
                  <FaUpload className="me-2" />
                  Upload Course Content
                </Button>
                <Button variant="outline-warning" size="sm" as={Link} to="/manage-content">
                  <FaEdit className="me-2" />
                  Manage Course Content
                </Button>
                
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Your Courses (NO cover image) */}
      <Row>
        <Col>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Your Courses</h5>
              <div>
                
                <Button variant="primary" size="sm" as={Link} to="/create-course">
                  <FaPlus className="me-2" />
                  Create New Course
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {courses.length === 0 ? (
                <div className="text-center py-5">
                  <FaBook size="3em" className="text-muted mb-3" />
                  <h5>No courses created yet</h5>
                  <p className="text-muted">Start by creating your first course to share your knowledge with learners.</p>
                  <Button variant="primary" size="lg" as={Link} to="/create-course">
                    <FaPlus className="me-2" />
                    Create Your First Course
                  </Button>

                  <div className="mt-4">
                    <h6>Getting Started:</h6>
                    <ul className="text-start">
                      <li>Make sure you're logged in as an instructor</li>
                      <li>Create your first course to get started</li>
                      <li>Add content and quizzes to your courses</li>
                      <li>Publish courses to make them available to learners</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="row">
                  {courses.map(course => (
                    <Col md={6} lg={4} key={course.id} className="mb-3">
                      <Card className="h-100">
                        <Card.Body>
                          <Card.Title className="fw-bold">{course.title}</Card.Title>
                          <Card.Text className="text-muted">
                            {course.description?.substring(0, 100)}...
                          </Card.Text>
                          <div className="mb-2">
                            <Badge bg={course.isPublished ? 'success' : 'warning'} className="me-2">
                              {course.isPublished ? 'Published' : 'Draft'}
                            </Badge>
                            <Badge bg="info">{course.enrollmentCount || 0} enrollments</Badge>
                          </div>
                          <div className="d-grid gap-2">
                            <Button variant="outline-primary" size="sm" as={Link} to={`/courses/${course.id}`}>
                              <FaEye className="me-2" />
                              View Course
                            </Button>
                            <div className="btn-group btn-group-sm">
                              <Button variant="outline-warning" size="sm" as={Link} to={`/manage-courses`}>
                                <FaEdit />
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteCourse(course.id)}
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </div>
                        </Card.Body>
                        <Card.Footer>
                          <small className="text-muted">
                            Created: {new Date(course.createdAt).toLocaleDateString()}
                          </small>
                        </Card.Footer>
                      </Card>
                    </Col>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default InstructorDashboard;
