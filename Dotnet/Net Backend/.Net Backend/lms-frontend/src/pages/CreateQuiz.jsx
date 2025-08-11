import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { courseAPI, quizAPI } from '../services/api';
import { FaPlus, FaTrash, FaSave } from 'react-icons/fa';

const CreateQuiz = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    courseId: '',
    timeLimit: 30,
    numberOfQuestions: 5,
    questions: [
      {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0
      }
    ]
  });

  useEffect(() => {
    fetchInstructorCourses();
  }, []);

  const fetchInstructorCourses = async () => {
    try {
      const response = await courseAPI.getInstructorCourses();
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses');
    }
  };

  const handleQuizChange = (e) => {
    const { name, value } = e.target;
    setQuizData({
      ...quizData,
      [name]: value
    });

    // If numberOfQuestions changed, update the questions array
    if (name === 'numberOfQuestions') {
      const numQuestions = parseInt(value) || 1;
      const currentQuestions = quizData.questions;
      
      if (numQuestions > currentQuestions.length) {
        // Add more questions
        const newQuestions = [...currentQuestions];
        for (let i = currentQuestions.length; i < numQuestions; i++) {
          newQuestions.push({
            questionText: '',
            options: ['', '', '', ''],
            correctAnswer: 0
          });
        }
        setQuizData(prev => ({ ...prev, questions: newQuestions }));
      } else if (numQuestions < currentQuestions.length) {
        // Remove questions
        const newQuestions = currentQuestions.slice(0, numQuestions);
        setQuizData(prev => ({ ...prev, questions: newQuestions }));
      }
    }
  };

  const handleQuestionChange = (questionIndex, field, value) => {
    const updatedQuestions = [...quizData.questions];
    updatedQuestions[questionIndex] = {
      ...updatedQuestions[questionIndex],
      [field]: value
    };
    setQuizData({
      ...quizData,
      questions: updatedQuestions
    });
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...quizData.questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setQuizData({
      ...quizData,
      questions: updatedQuestions
    });
  };

  const addQuestion = () => {
    setQuizData({
      ...quizData,
      questions: [
        ...quizData.questions,
        {
          questionText: '',
          options: ['', '', '', ''],
          correctAnswer: 0
        }
      ],
      numberOfQuestions: quizData.questions.length + 1
    });
  };

  const removeQuestion = (questionIndex) => {
    if (quizData.questions.length > 1) {
      const updatedQuestions = quizData.questions.filter((_, index) => index !== questionIndex);
      setQuizData({
        ...quizData,
        questions: updatedQuestions,
        numberOfQuestions: updatedQuestions.length
      });
    }
  };

  const validateQuiz = () => {
    if (!quizData.title.trim()) {
      setError('Quiz title is required');
      return false;
    }
    
    if (!quizData.courseId) {
      setError('Please select a course');
      return false;
    }
    
    if (quizData.numberOfQuestions < 1) {
      setError('Quiz must have at least 1 question');
      return false;
    }
    
    for (let i = 0; i < quizData.questions.length; i++) {
      const question = quizData.questions[i];
      if (!question.questionText.trim()) {
        setError(`Question ${i + 1} text is required`);
        return false;
      }
      
      const validOptions = question.options.filter(option => option.trim() !== '');
      if (validOptions.length < 2) {
        setError(`Question ${i + 1} must have at least 2 options`);
        return false;
      }
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!validateQuiz()) {
      return;
    }
    
    setLoading(true);
    
    try {
      // Filter out empty options before sending
      const quizToSubmit = {
        title: quizData.title,
        description: quizData.description,
        timeLimitMinutes: quizData.timeLimit,
        courseId: parseInt(quizData.courseId),
        questions: quizData.questions.map(q => ({
          text: q.questionText,
          points: 1,
          options: q.options.filter(option => option.trim() !== '').map((option, index) => ({
            text: option,
            isCorrect: index === q.correctAnswer,
            orderIndex: index
          }))
        }))
      };
      
      // Call the actual API
      await quizAPI.createQuiz(quizToSubmit);
      
      setSuccess('Quiz created successfully!');
      setQuizData({
        title: '',
        description: '',
        courseId: '',
        timeLimit: 30,
        numberOfQuestions: 5,
        questions: [
          {
            questionText: '',
            options: ['', '', '', ''],
            correctAnswer: 0
          }
        ]
      });
    } catch (error) {
      console.error('Error creating quiz:', error);
      setError(error.response?.data?.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header className="bg-light text-dark">
          <h4 className="mb-0">
            <FaPlus className="me-2" />
            Create New Quiz
          </h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Quiz Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={quizData.title}
                    onChange={handleQuizChange}
                    placeholder="Enter quiz title"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Time Limit (minutes)</Form.Label>
                  <Form.Control
                    type="number"
                    name="timeLimit"
                    value={quizData.timeLimit}
                    onChange={handleQuizChange}
                    min="5"
                    max="180"
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Number of Questions</Form.Label>
                  <Form.Control
                    type="number"
                    name="numberOfQuestions"
                    value={quizData.numberOfQuestions}
                    onChange={handleQuizChange}
                    min="1"
                    max="50"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={quizData.description}
                onChange={handleQuizChange}
                placeholder="Enter quiz description"
                rows="3"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Select Course</Form.Label>
              <Form.Select
                name="courseId"
                value={quizData.courseId}
                onChange={handleQuizChange}
                required
              >
                <option value="">Choose a course...</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <hr />
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5>Questions ({quizData.questions.length})</h5>
              <Button
                type="button"
                variant="outline-primary"
                onClick={addQuestion}
                size="sm"
              >
                <FaPlus className="me-2" />
                Add Question
              </Button>
            </div>
            
            {quizData.questions.map((question, questionIndex) => (
              <Card key={questionIndex} className="mb-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h6>Question {questionIndex + 1}</h6>
                    {quizData.questions.length > 1 && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeQuestion(questionIndex)}
                      >
                        <FaTrash />
                      </Button>
                    )}
                  </div>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Question Text</Form.Label>
                    <Form.Control
                      as="textarea"
                      value={question.questionText}
                      onChange={(e) => handleQuestionChange(questionIndex, 'questionText', e.target.value)}
                      placeholder="Enter your question"
                      rows="2"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Options</Form.Label>
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="d-flex align-items-center mb-2">
                        <Form.Check
                          type="radio"
                          name={`correct-${questionIndex}`}
                          checked={question.correctAnswer === optionIndex}
                          onChange={() => handleQuestionChange(questionIndex, 'correctAnswer', optionIndex)}
                          className="me-2"
                        />
                        <Form.Control
                          type="text"
                          value={option}
                          onChange={(e) => handleOptionChange(questionIndex, optionIndex, e.target.value)}
                          placeholder={`Option ${optionIndex + 1}`}
                        />
                      </div>
                    ))}
                  </Form.Group>
                </Card.Body>
              </Card>
            ))}

            <div className="d-grid">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="mb-3"
              >
                {loading ? 'Creating Quiz...' : (
                  <>
                    <FaSave className="me-2" />
                    Create Quiz
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default CreateQuiz; 