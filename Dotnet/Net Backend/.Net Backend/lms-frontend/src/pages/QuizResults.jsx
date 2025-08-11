import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert, Spinner, Button, Table } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI } from '../services/api';
import { FaArrowLeft, FaTrophy, FaClock, FaCheckCircle, FaTimesCircle, FaPercent } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const QuizResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStudent } = useAuth();
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isStudent) {
      navigate('/unauthorized');
      return;
    }
    fetchQuizResults();
  }, [id, isStudent]);

  const fetchQuizResults = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!id) {
        setError('Invalid quiz ID');
        return;
      }

      const response = await quizAPI.getQuizResults(id);
      setResults(response.data);
    } catch (err) {
      console.error('Error fetching quiz results:', err);
      setError('Failed to load quiz results. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const getScoreColor = (score, total) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading quiz results...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          {error}
        </Alert>
        <BackButton />
      </Container>
    );
  }

  if (!results) {
    return (
      <Container className="mt-5">
        <Alert variant="info">
          <Alert.Heading>No Results Found</Alert.Heading>
          You haven't taken this quiz yet or results are not available.
        </Alert>
        <BackButton />
      </Container>
    );
  }

  const { quiz, attempt, answers } = results;
  const totalQuestions = quiz?.questions?.length || 0;
  const correctAnswers = answers?.filter(answer => answer.isCorrect)?.length || 0;
  const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  return (
    <Container className="mt-4">
      <BackButton />
      
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h1 className="h3 mb-2">
                    <FaTrophy className="me-2 text-warning" />
                    Quiz Results
                  </h1>
                  <h2 className="h4 text-muted">{quiz?.title}</h2>
                </div>
                <div className="text-end">
                  <Badge 
                    bg={getScoreColor(correctAnswers, totalQuestions)} 
                    className="fs-4 px-3 py-2"
                  >
                    <FaPercent className="me-1" />
                    {percentage}%
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Summary Stats */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <FaCheckCircle className="text-success mb-2" size={24} />
              <h5 className="text-success">{correctAnswers}</h5>
              <small className="text-muted">Correct Answers</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <FaTimesCircle className="text-danger mb-2" size={24} />
              <h5 className="text-danger">{totalQuestions - correctAnswers}</h5>
              <small className="text-muted">Incorrect Answers</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <FaClock className="text-info mb-2" size={24} />
              <h5 className="text-info">{attempt?.timeSpent || 'N/A'}</h5>
              <small className="text-muted">Time Spent</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <FaTrophy className="text-warning mb-2" size={24} />
              <h5 className="text-warning">{totalQuestions}</h5>
              <small className="text-muted">Total Questions</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Attempt Details */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Attempt Details</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <p><strong>Started:</strong> {formatDate(attempt?.startedAt)}</p>
                  <p><strong>Completed:</strong> {formatDate(attempt?.completedAt)}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Status:</strong> 
                    <Badge bg={attempt?.isCompleted ? 'success' : 'warning'} className="ms-2">
                      {attempt?.isCompleted ? 'Completed' : 'In Progress'}
                    </Badge>
                  </p>
                  <p><strong>Score:</strong> {correctAnswers}/{totalQuestions}</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Detailed Results */}
      {answers && answers.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Question by Question Results</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Question</th>
                      <th>Your Answer</th>
                      <th>Correct Answer</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {answers.map((answer, index) => (
                      <tr key={answer.id || index}>
                        <td>{index + 1}</td>
                        <td>{answer.question?.text || 'Question text not available'}</td>
                        <td>{answer.selectedOption?.text || 'No answer selected'}</td>
                        <td>{answer.correctOption?.text || 'N/A'}</td>
                        <td>
                          {answer.isCorrect ? (
                            <Badge bg="success">
                              <FaCheckCircle className="me-1" />
                              Correct
                            </Badge>
                          ) : (
                            <Badge bg="danger">
                              <FaTimesCircle className="me-1" />
                              Incorrect
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Actions */}
      <Row className="mb-4">
        <Col className="text-center">
          <Button 
            variant="primary" 
            onClick={() => navigate('/my-quizzes')}
            className="me-3"
          >
            <FaArrowLeft className="me-2" />
            Back to My Quizzes
          </Button>
          {quiz && (
            <Button 
              variant="outline-primary" 
              onClick={() => navigate(`/quiz/${quiz.id}`)}
            >
              Retake Quiz
            </Button>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default QuizResults;
