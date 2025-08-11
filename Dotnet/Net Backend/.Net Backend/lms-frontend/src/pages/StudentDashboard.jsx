import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, ProgressBar } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { studentAPI, enrollmentAPI, courseAPI, quizAPI } from '../services/api';
import { FaBook, FaUsers, FaQuestionCircle, FaChartLine, FaDownload, FaPlay, FaArrowLeft, FaEye, FaGraduationCap, FaTrophy } from 'react-icons/fa';
import BackButton from '../components/BackButton';
import JSZip from 'jszip';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Data states
  const [stats, setStats] = useState({
    lessonsCompleted: 0,
    overallProgress: 0,
    averageQuizScore: 0
  });
  const [enrollments, setEnrollments] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [availableQuizzes, setAvailableQuizzes] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [enrollmentsRes, progressRes, coursesRes] = await Promise.all([
        enrollmentAPI.getMyEnrollments().catch(err => {
          console.error('Error fetching enrollments:', err);
          return { data: [] };
        }),
        studentAPI.getMyProgress().catch(err => {
          console.error('Error fetching progress:', err);
          return { data: { averageQuizScore: 0 } };
        }),
        courseAPI.getAllCourses().catch(err => {
          console.error('Error fetching courses:', err);
          return { data: [] };
        })
      ]);

      console.log('Enrollments response:', enrollmentsRes);
      console.log('Progress response:', progressRes);
      console.log('Courses response:', coursesRes);

      setEnrollments(enrollmentsRes.data || []);
      
      const lessonsCompleted = (enrollmentsRes.data || []).reduce((sum, enrollment) => 
        sum + (enrollment.completedLessons || 0), 0
      );
      const overallProgress = (enrollmentsRes.data || []).length > 0 
        ? (enrollmentsRes.data || []).reduce((sum, enrollment) => sum + (enrollment.progress || 0), 0) / (enrollmentsRes.data || []).length
        : 0;
      
      setStats({
        lessonsCompleted,
        overallProgress: Math.round(overallProgress),
        averageQuizScore: progressRes.data?.averageQuizScore || 0
      });
      
      const enrolledCourseIds = (enrollmentsRes.data || []).map(e => e.course?.id);
      const recommended = (coursesRes.data || []).filter(course => !enrolledCourseIds.includes(course.id));
      setRecommendedCourses(recommended.slice(0, 6));
      
      fetchRecentActivities();
      fetchAvailableQuizzes();
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivities = async () => {
    try {
      const response = await studentAPI.getRecentActivities();
      setRecentActivities(response.data || []);
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      const fallbackActivities = [
        { type: 'lesson', message: 'Completed lesson in React Fundamentals', time: '2 minutes ago' },
        { type: 'quiz', message: 'Scored 85% on JavaScript Basics quiz', time: '1 hour ago' },
        { type: 'enrollment', message: 'Enrolled in Advanced JavaScript course', time: '3 hours ago' },
        { type: 'certificate', message: 'Earned certificate for React Fundamentals', time: '1 day ago' }
      ];
      setRecentActivities(fallbackActivities);
    }
  };

  const fetchAvailableQuizzes = async () => {
    try {
      const enrollmentsRes = await enrollmentAPI.getMyEnrollments();
      const enrollments = enrollmentsRes.data || [];
      
      const allQuizzes = [];
      for (const enrollment of enrollments) {
        try {
          const quizzesRes = await quizAPI.getCourseQuizzesForStudent(enrollment.course?.id);
          const courseQuizzes = quizzesRes.data || [];
          allQuizzes.push(...courseQuizzes);
        } catch (error) {
          console.error(`Error fetching quizzes for course ${enrollment.course?.id}:`, error);
        }
      }
      
      setAvailableQuizzes(allQuizzes);
    } catch (error) {
      console.error('Error fetching available quizzes:', error);
      setAvailableQuizzes([]);
    }
  };

  const handleEnrollInCourse = async (courseId) => {
    try {
      await enrollmentAPI.createEnrollment(courseId);
      setSuccess('Successfully enrolled in course!');
      fetchDashboardData();
    } catch (error) {
      console.error('Error enrolling in course:', error);
      setError('Failed to enroll in course');
    }
  };

  const handleDownloadContent = async (contentId, contentType) => {
    try {
      const response = await fetch(`/api/content/${contentId}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('skillSphereToken')}`
        }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `content.${contentType}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setSuccess('Content downloaded successfully!');
      } else {
        setError('Failed to download content');
      }
    } catch (error) {
      console.error('Error downloading content:', error);
      setError('Failed to download content');
    }
  };

  const handleDownloadAllContent = async (courseId) => {
    try {
      setSuccess('');
      setError('');
      const response = await fetch(`/api/content/course/${courseId}/enrolled`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('skillSphereToken')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch course content');
      const contents = await response.json();
      if (!contents.length) {
        setError('No downloadable content available for this course.');
        return;
      }
      const zip = new JSZip();
      for (const content of contents) {
        const fileRes = await fetch(`/api/content/download/${content.id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('skillSphereToken')}`
          }
        });
        if (fileRes.ok) {
          const blob = await fileRes.blob();
          zip.file(content.fileName || content.title, blob);
        }
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `course_${courseId}_content.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setSuccess('All content downloaded as zip!');
    } catch (err) {
      setError('Failed to download all content: ' + err.message);
    }
  };

  const goBackToDashboard = () => {
    navigate('/student/dashboard');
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
    <div className="dashboard-container">
      <Container>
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
                <FaGraduationCap className="me-2 text-success" />
                Student Dashboard
              </h2>
            </div>
            <p className="text-muted">Welcome back, {user?.firstName}! Continue your learning journey</p>
          </Col>
        </Row>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col md={4} className="mb-3">
            <Card className="text-center border-success stats-card">
              <Card.Body>
                <FaBook className="text-success mb-2" size="2em" />
                <h4>{stats.lessonsCompleted}</h4>
                <p className="text-muted mb-0">Lessons Completed</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center border-primary stats-card">
              <Card.Body>
                <FaChartLine className="text-primary mb-2" size="2em" />
                <h4>{stats.overallProgress}%</h4>
                <p className="text-muted mb-0">Overall Progress</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center border-warning stats-card">
              <Card.Body>
                <FaTrophy className="text-warning mb-2" size="2em" />
                <h4>{stats.averageQuizScore}%</h4>
                <p className="text-muted mb-0">Average Quiz Score</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Getting Started (centered) */}
        <Row className="mb-4 justify-content-center">
          <Col md={6}>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Getting Started</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-grid gap-2">
                  <Button variant="outline-primary" size="sm" as={Link} to="/my-enrollments">
                    <FaBook className="me-2" />
                    My Enrollments
                  </Button>
                  <Button variant="outline-success" size="sm" as={Link} to="/my-quizzes">
                    <FaQuestionCircle className="me-2" />
                    My Quizzes
                  </Button>
                  <Button variant="outline-info" size="sm" as={Link} to="/courses">
                    <FaEye className="me-2" />
                    Browse Courses
                  </Button>
                  <Button variant="outline-warning" size="sm" as={Link} to="/profile">
                    <FaGraduationCap className="me-2" />
                    My Profile
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* My Enrollments */}
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">My Enrollments</h5>
                <Button variant="primary" size="sm" as={Link} to="/courses">
                  <FaEye className="me-2" />
                  Browse Available Courses
                </Button>
              </Card.Header>
              <Card.Body>
                {enrollments.length === 0 ? (
                  <div className="text-center py-5">
                    <FaBook size="3em" className="text-muted mb-3" />
                    <h5>No courses enrolled yet</h5>
                    <p className="text-muted">Start your learning journey by enrolling in courses that interest you.</p>
                    <Button variant="primary" size="lg" as={Link} to="/courses">
                      <FaEye className="me-2" />
                      Browse Available Courses
                    </Button>
                    
                    <div className="mt-4">
                      <h6>Getting Started:</h6>
                      <ul className="text-start">
                        <li>Browse available courses in different categories</li>
                        <li>Enroll in courses that match your interests</li>
                        <li>Complete lessons and take quizzes</li>
                        <li>Track your progress and earn certificates</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="row">
                    {enrollments.map(enrollment => (
                      <Col md={6} lg={4} key={enrollment.id} className="mb-3">
                        <Card className="h-100">
                          {(enrollment.course?.coverImage || enrollment.course?.imageUrl) && (
                            <Card.Img 
                              variant="top" 
                              src={enrollment.course.coverImage || enrollment.course.imageUrl} 
                              alt={enrollment.course.title}
                              style={{ height: '150px', objectFit: 'cover' }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <Card.Body>
                            <Card.Title>{enrollment.course?.title}</Card.Title>
                            <Card.Text className="text-muted">
                              {enrollment.course?.description?.substring(0, 100)}...
                            </Card.Text>
                           
                            <div className="d-grid gap-2">
                              <Button variant="outline-primary" size="sm" as={Link} to={`/student/content/${enrollment.course?.id}`}>
                                <FaPlay className="me-2" />
                                Continue Learning
                              </Button>
                              
                              <div className="btn-group btn-group-sm">
                                <Button 
                                  variant="outline-success" 
                                  size="sm"
                                  as={Link} to="/my-quizzes">
                                  <FaQuestionCircle />
                                </Button>
                              </div>
                            </div>
                          </Card.Body>
                          <Card.Footer>
                            <small className="text-muted">
                              Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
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

        {/* Available Quizzes */}
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  <FaQuestionCircle className="me-2" />
                  Available Quizzes ({availableQuizzes.length})
                </h5>
              </Card.Header>
              <Card.Body>
                {availableQuizzes.length === 0 ? (
                  <div className="text-center py-4">
                    <FaQuestionCircle size="2em" className="text-muted mb-3" />
                    <h6>No quizzes available</h6>
                    <p className="text-muted">Complete more lessons to unlock quizzes</p>
                  </div>
                ) : (
                  <div className="row">
                    {availableQuizzes.slice(0, 3).map(quiz => (
                      <Col md={4} key={quiz.id} className="mb-3">
                        <Card className="h-100">
                          <Card.Body>
                            <Card.Title>{quiz.title}</Card.Title>
                            <Card.Text className="text-muted">
                              {quiz.description?.substring(0, 80)}...
                            </Card.Text>
                            <div className="mb-2">
                              <Badge bg="info" className="me-2">
                                {quiz.timeLimit || 30} min
                              </Badge>
                              <Badge bg="success">
                                {quiz.passingScore || 70}% to pass
                              </Badge>
                            </div>
                            <div className="d-grid">
                              <Button 
                                variant="primary" 
                                size="sm"
                                as={Link} 
                                to={`/quiz/${quiz.id}`}
                              >
                                <FaQuestionCircle className="me-2" />
                                Take Quiz
                              </Button>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        

        {/* Performance Overview removed as requested */}
      </Container>
    </div>
  );
};

export default StudentDashboard;
