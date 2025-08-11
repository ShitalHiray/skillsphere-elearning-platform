import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, ProgressBar } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI, enrollmentAPI } from '../services/api';
import { FaQuestionCircle, FaClock, FaTrophy, FaPlay, FaEye, FaArrowLeft } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const MyQuizzes = () => {
  const { user, isStudent } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quizzes, setQuizzes] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    if (!isStudent) {
      navigate('/unauthorized');
      return;
    }
    fetchQuizzes();
  }, [isStudent]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      
      // Get user's enrollments first
      const enrollmentsRes = await enrollmentAPI.getMyEnrollments();
      setEnrollments(enrollmentsRes.data);
      
      // Get all available quizzes for enrolled courses
      const enrolledCourseIds = enrollmentsRes.data.map(e => e.course?.id);
      const allQuizzes = [];
      
      for (const courseId of enrolledCourseIds) {
        try {
          const quizzesRes = await quizAPI.getCourseQuizzesForStudent(courseId);
          const courseQuizzes = quizzesRes.data.map(quiz => ({
            ...quiz,
            courseId,
            courseTitle: enrollmentsRes.data.find(e => e.course?.id === courseId)?.course?.title || 'Unknown Course'
          }));
          allQuizzes.push(...courseQuizzes);
        } catch (err) {
          console.error(`Error fetching quizzes for course ${courseId}:`, err);
        }
      }
      
      setQuizzes(allQuizzes);
      
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setError('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleTakeQuiz = (quiz) => {
    navigate(`/quiz/${quiz.id}`);
  };

  const handleViewResults = (quiz) => {
    navigate(`/quiz/${quiz.id}/results`);
  };

  const getQuizStatus = (quiz) => {
    const now = new Date();
    const startTime = quiz.startTime ? new Date(quiz.startTime) : null;
    const endTime = quiz.endTime ? new Date(quiz.endTime) : null;
    
    if (startTime && now < startTime) {
      return { status: 'upcoming', label: 'Upcoming', color: 'warning' };
    }
    
    if (endTime && now > endTime) {
      return { status: 'ended', label: 'Ended', color: 'secondary' };
    }
    
    if (quiz.attemptCount > 0) {
      return { status: 'completed', label: 'Completed', color: 'success' };
    }
    
    return { status: 'available', label: 'Available', color: 'primary' };
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <h3 className="mt-3">Loading your quizzes...</h3>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex align-items-center mb-2">
            <BackButton 
              variant="outline-secondary" 
              size="sm" 
              className="me-3"
              showHomeButton={true}
              showDashboardButton={true}
            >
              Back to Dashboard
            </BackButton>
            <h2 className="mb-0">
              <FaQuestionCircle className="me-2 text-primary" />
              My Quizzes
            </h2>
          </div>
          <p className="text-muted">Take quizzes for your enrolled courses</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Quiz Statistics */}
      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className="text-center border-primary">
            <Card.Body>
              <FaQuestionCircle className="text-primary mb-2" size="2em" />
              <h4>{quizzes.length}</h4>
              <p className="text-muted mb-0">Total Quizzes</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="text-center border-success">
            <Card.Body>
              <FaTrophy className="text-success mb-2" size="2em" />
              <h4>{quizzes.filter(q => q.attemptCount > 0).length}</h4>
              <p className="text-muted mb-0">Completed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="text-center border-warning">
            <Card.Body>
              <FaClock className="text-warning mb-2" size="2em" />
              <h4>{quizzes.filter(q => getQuizStatus(q).status === 'available').length}</h4>
              <p className="text-muted mb-0">Available</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quizzes List */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <FaQuestionCircle className="me-2" />
                Available Quizzes ({quizzes.length})
              </h5>
            </Card.Header>
            <Card.Body>
              {quizzes.length === 0 ? (
                <div className="text-center py-5">
                  <FaQuestionCircle size="3em" className="text-muted mb-3" />
                  <h5>No quizzes available</h5>
                  <p className="text-muted">You need to be enrolled in courses with quizzes to see them here.</p>
                  <Button variant="primary" as={Link} to="/courses">
                    <FaEye className="me-2" />
                    Browse Courses
                  </Button>
                </div>
              ) : (
                <div className="row">
                  {quizzes.map(quiz => {
                    const status = getQuizStatus(quiz);
                    return (
                      <Col key={quiz.id} md={6} lg={4} className="mb-3">
                        <Card className="h-100">
                          <Card.Body>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <Badge bg={status.color}>{status.label}</Badge>
                              <small className="text-muted">
                                {quiz.questionCount || 0} Questions
                              </small>
                            </div>
                            
                            <Card.Title className="h6 mb-2">{quiz.title}</Card.Title>
                            
                            {quiz.description && (
                              <Card.Text className="text-muted small mb-3">
                                {quiz.description.substring(0, 100)}...
                              </Card.Text>
                            )}
                            
                            <div className="mb-3">
                              <small className="text-muted d-block">
                                Course: {quiz.courseTitle}
                              </small>
                              {quiz.timeLimitMinutes && (
                                <small className="text-muted d-block">
                                  <FaClock className="me-1" />
                                  {quiz.timeLimitMinutes} minutes
                                </small>
                              )}
                              {quiz.attemptCount > 0 && (
                                <small className="text-success d-block">
                                  <FaTrophy className="me-1" />
                                  Attempted {quiz.attemptCount} time(s)
                                </small>
                              )}
                            </div>
                            
                            <div className="d-grid gap-2">
                              {status.status === 'available' && (
                                <Button 
                                  variant="primary" 
                                  size="sm"
                                  onClick={() => handleTakeQuiz(quiz)}
                                >
                                  <FaPlay className="me-2" />
                                  Take Quiz
                                </Button>
                              )}
                              
                              {status.status === 'completed' && (
                                <Button 
                                  variant="outline-success" 
                                  size="sm"
                                  onClick={() => handleViewResults(quiz)}
                                >
                                  <FaEye className="me-2" />
                                  View Results
                                </Button>
                              )}
                              
                              {status.status === 'upcoming' && (
                                <Button 
                                  variant="outline-warning" 
                                  size="sm"
                                  disabled
                                >
                                  <FaClock className="me-2" />
                                  Not Started Yet
                                </Button>
                              )}
                              
                              {status.status === 'ended' && (
                                <Button 
                                  variant="outline-secondary" 
                                  size="sm"
                                  disabled
                                >
                                  <FaClock className="me-2" />
                                  Quiz Ended
                                </Button>
                              )}
                            </div>
                          </Card.Body>
                          <Card.Footer>
                            <small className="text-muted">
                              Created: {new Date(quiz.createdAt).toLocaleDateString()}
                            </small>
                          </Card.Footer>
                        </Card>
                      </Col>
                    );
                  })}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quiz Tips */}
      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Quiz Tips</h5>
            </Card.Header>
            <Card.Body>
              <div className="row">
                <Col md={6}>
                  <h6>Before Taking a Quiz:</h6>
                  <ul className="small">
                    <li>Make sure you have a stable internet connection</li>
                    <li>Read all questions carefully</li>
                    <li>Manage your time wisely</li>
                    <li>Review your answers before submitting</li>
                  </ul>
                </Col>
                <Col md={6}>
                  <h6>Quiz Rules:</h6>
                  <ul className="small">
                    <li>You can only attempt each quiz once</li>
                    <li>Timer will start when you begin the quiz</li>
                    <li>Answers are automatically saved</li>
                    <li>You need 70% to pass most quizzes</li>
                  </ul>
                </Col>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default MyQuizzes; 