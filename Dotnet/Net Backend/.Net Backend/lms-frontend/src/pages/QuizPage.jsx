import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, ProgressBar, Badge } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI } from '../services/api';
import { FaClock, FaQuestionCircle, FaCheckCircle, FaTimesCircle, FaTrophy } from 'react-icons/fa';

const QuizPage = () => {
  // Route is defined as /quiz/:id in App.jsx
  const { id } = useParams();
  const quizId = id;
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attemptId, setAttemptId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [showTimeWarning, setShowTimeWarning] = useState(false);
  const [endAt, setEndAt] = useState(null); // epoch ms when quiz should end
  const [graceLeft, setGraceLeft] = useState(0); // seconds of grace period
  const [hasPlayedWarningSound, setHasPlayedWarningSound] = useState(false);

  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (user && quizId) {
      loadQuiz();
    }
  }, [user, quizId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const response = await quizAPI.getQuizById(quizId);
      setQuiz(response.data);
      setTimeLeft(response.data.timeLimitMinutes * 60);
    } catch (error) {
      console.error('Error loading quiz:', error);
      setError('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  // Restore ongoing attempt from localStorage if present
  useEffect(() => {
    if (!user || !quizId || isStarted || isCompleted) return;
    const key = `quizAttempt:${user.id}:${quizId}`;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.attemptId && parsed?.endAt) {
          setAttemptId(parsed.attemptId);
          setIsStarted(true);
          setEndAt(parsed.endAt);
          const remaining = Math.max(0, Math.ceil((parsed.endAt - Date.now()) / 1000));
          setTimeLeft(remaining);
        }
      }
    } catch {}
  }, [user, quizId, isStarted, isCompleted]);

  // Countdown timer and auto-submit when time runs out (uses absolute endAt for accuracy)
  useEffect(() => {
    if (!isStarted || isCompleted || !endAt) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setTimeLeft(remaining);
    }, 500);
    return () => clearInterval(timer);
  }, [isStarted, isCompleted, endAt]);

  // Grace period: when timeLeft hits 0, allow a short countdown then auto-submit
  useEffect(() => {
    if (!isStarted || isCompleted) return;
    if (timeLeft > 0 || graceLeft > 0) return;
    // Start 5-second grace only once
    setGraceLeft(5);
  }, [timeLeft, isStarted, isCompleted]);

  useEffect(() => {
    if (graceLeft <= 0 || isCompleted) return;
    const t = setInterval(() => {
      setGraceLeft((g) => {
        if (g <= 1) {
          clearInterval(t);
          handleSubmitQuiz(true);
          return 0;
        }
        return g - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [graceLeft, isCompleted]);

  // Show 1 minute warning
  useEffect(() => {
    setShowTimeWarning(isStarted && !isCompleted && timeLeft > 0 && timeLeft <= 60);
  }, [isStarted, isCompleted, timeLeft]);

  // Play warning beep at 1-minute remaining
  useEffect(() => {
    if (showTimeWarning && !hasPlayedWarningSound) {
      // Use Web Audio API for a short beep
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(880, ctx.currentTime);
        o.connect(g);
        g.connect(ctx.destination);
        g.gain.setValueAtTime(0.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        o.stop(ctx.currentTime + 0.3);
        setHasPlayedWarningSound(true);
      } catch {
        // ignore audio errors
      }
    }
  }, [showTimeWarning, hasPlayedWarningSound]);

  // Warn before leaving during an active attempt
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (isStarted && !isCompleted) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    const onVisibilityChange = () => {
      // Recalculate immediately on tab switch to avoid gaining time
      if (isStarted && !isCompleted && endAt) {
        const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        setTimeLeft(remaining);
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isStarted, isCompleted, endAt]);

  const startQuiz = async () => {
    try {
      setIsStarting(true);
      const response = await quizAPI.startQuiz(quizId);
      setAttemptId(response.data.id);
      setIsStarted(true);
      setTimeLeft(quiz.timeLimitMinutes * 60);
      // Persist end time to survive refresh
      const startedAtMs = response.data.startedAt ? new Date(response.data.startedAt).getTime() : Date.now();
      const endAt = startedAtMs + (quiz.timeLimitMinutes * 60 * 1000);
      setEndAt(endAt);
      if (user) {
        const key = `quizAttempt:${user.id}:${quizId}`;
        localStorage.setItem(key, JSON.stringify({ attemptId: response.data.id, endAt }));
      }
    } catch (error) {
      console.error('Error starting quiz:', error);
      setError('Failed to start quiz');
    } finally {
      setIsStarting(false);
    }
  };

  const handleAnswerSelect = (questionId, optionId) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const handleSubmitQuiz = async (isAuto = false) => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);
      const answersArray = Object.entries(answers).map(([questionId, optionId]) => ({
        questionId: parseInt(questionId),
        selectedOptionId: optionId
      }));

      const response = await quizAPI.submitQuiz(attemptId, {
        answers: answersArray
      });

      setResult(response.data);
      setIsCompleted(true);
      // Clear persisted attempt state
      if (user) {
        const key = `quizAttempt:${user.id}:${quizId}`;
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      if (!isAuto) {
        setError('Failed to submit quiz');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading quiz...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <h4>Error</h4>
          <p>{error}</p>
          <Button onClick={() => navigate('/courses')}>Back to Courses</Button>
        </Alert>
      </Container>
    );
  }

  if (!quiz) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <h4>Quiz Not Found</h4>
          <p>The quiz you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/courses')}>Back to Courses</Button>
        </Alert>
      </Container>
    );
  }

  // Quiz Results View
  if (isCompleted && result) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={8}>
            <Card className="text-center">
              <Card.Header className="bg-light text-dark">
                <h3><FaTrophy className="me-2" />Quiz Results</h3>
              </Card.Header>
              <Card.Body>
                <div className="mb-4">
                  <h2 className={result.isPassed ? 'text-success' : 'text-danger'}>
                    {result.isPassed ? (
                      <>
                        <FaCheckCircle className="me-2" />
                        Congratulations! You Passed!
                      </>
                    ) : (
                      <>
                        <FaTimesCircle className="me-2" />
                        Try Again
                      </>
                    )}
                  </h2>
                  <h4 className="text-muted">
                    Score: {result.score}/{result.totalPoints} ({result.percentage.toFixed(1)}%)
                  </h4>
                </div>

                

                <div className="d-flex justify-content-center gap-3">
                  <Button variant="primary" onClick={() => navigate('/my-enrollments')}>
                    View My Enrollments
                  </Button>
                 
                  <Button variant="outline-secondary" onClick={() => navigate('/courses')}>
                    Back to Courses
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  // Quiz Start View
  if (!isStarted) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={8}>
            <Card>
              <Card.Header className="bg-light text-dark">
                <h3><FaQuestionCircle className="me-2" />Quiz Instructions</h3>
              </Card.Header>
              <Card.Body>
                <h4>{quiz.title}</h4>
                <p className="text-muted">{quiz.description}</p>
                
                <Row className="mb-4">
                  <Col md={6}>
                    <div className="text-center p-3 border rounded">
                      <FaClock className="text-primary mb-2" size={24} />
                      <h5>{quiz.timeLimitMinutes} minutes</h5>
                      <p className="text-muted mb-0">Time Limit</p>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="text-center p-3 border rounded">
                      <FaQuestionCircle className="text-info mb-2" size={24} />
                      <h5>{quiz.questionCount} questions</h5>
                      <p className="text-muted mb-0">Total Questions</p>
                    </div>
                  </Col>
                </Row>

                <Alert variant="info">
                  <h6>Important Notes:</h6>
                  <ul className="mb-0">
                    <li>You have {quiz.timeLimitMinutes} minutes to complete this quiz</li>
                    <li>Each question has only one correct answer</li>
                    <li>You need 70% to pass the quiz</li>
                  </ul>
                </Alert>

                <div className="d-flex justify-content-center gap-3">
                  <Button variant="success" size="lg" onClick={startQuiz}>
                    Start Quiz
                  </Button>
                  <Button variant="outline-secondary" onClick={() => navigate('/courses')}>
                    Cancel
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  // Quiz Taking View
  const currentQuestionData = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h4>{quiz.title}</h4>
              <p className="text-muted mb-0">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </p>
            </div>
            <div className="text-end">
              <Badge bg={timeLeft <= 60 ? 'danger' : 'secondary'} className="fs-6 me-2">
                {graceLeft > 0 ? `Grace: 00:0${graceLeft}` : formatTime(timeLeft)}
              </Badge>
              <Badge bg="primary" className="fs-6">
                {Math.round(progress)}%
              </Badge>
            </div>
          </div>
        </Col>
      </Row>

      <ProgressBar now={progress} className="mb-4" />

      {(showTimeWarning || graceLeft > 0) && (
        <Row className="justify-content-center">
          <Col md={8}>
            {graceLeft > 0 ? (
              <div className="alert alert-danger py-2">
                Time is up. Auto-submitting in {graceLeft} second{graceLeft === 1 ? '' : 's'}...
              </div>
            ) : (
              <div className="alert alert-warning py-2">
                Less than 1 minute remaining. Your quiz will be submitted automatically when time runs out.
              </div>
            )}
          </Col>
        </Row>
      )}

      <Row className="justify-content-center">
        <Col md={8}>
          <Card>
            <Card.Body>
              <div className="mb-4">
                <h5 className="mb-3">
                  <span className="badge bg-light text-dark me-2">{currentQuestion + 1}</span>
                  {currentQuestionData.text}
                </h5>
                <small className="text-muted">
                  Points: {currentQuestionData.points}
                </small>
              </div>

              <div className="mb-4">
                {currentQuestionData.options.map((option, index) => (
                  <div key={option.id} className="mb-3">
                    <input
                      type="radio"
                      id={`option-${option.id}`}
                      name={`question-${currentQuestionData.id}`}
                      checked={answers[currentQuestionData.id] === option.id}
                      onChange={() => handleAnswerSelect(currentQuestionData.id, option.id)}
                      className="me-2"
                    />
                    <label htmlFor={`option-${option.id}`}>
                      <strong>{String.fromCharCode(65 + index)}.</strong> {option.text}
                    </label>
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-between">
                <Button
                  variant="outline-secondary"
                  disabled={currentQuestion === 0 || isSubmitting || timeLeft <= 0}
                  onClick={() => setCurrentQuestion(prev => prev - 1)}
                >
                  Previous
                </Button>

                {currentQuestion === quiz.questions.length - 1 ? (
                  <Button
                    variant="success"
                    onClick={() => handleSubmitQuiz(false)}
                    disabled={!answers[currentQuestionData.id] || isSubmitting || timeLeft <= 0}
                  >
                    Submit Quiz
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => setCurrentQuestion(prev => prev + 1)}
                    disabled={!answers[currentQuestionData.id] || isSubmitting || timeLeft <= 0}
                  >
                    Next
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default QuizPage; 