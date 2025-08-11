import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Modal, Form, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { quizAPI, courseAPI, instructorAPI } from '../services/api';
import { FaQuestionCircle, FaEdit, FaTrash, FaPlus, FaEye, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const ManageQuizzes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [deletingQuiz, setDeletingQuiz] = useState(null);
  
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    courseId: '',
    timeLimit: 30,
    timeLimitType: 'minutes', // minutes, hours, days
    passingScore: 70,
    isActive: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(''); // Clear previous errors
      
      // Try to fetch quizzes and courses separately to handle individual failures
      let quizzesData = [];
      let coursesData = [];
      let quizError = null;
      let courseError = null;
      
      try {
        console.log('Fetching instructor quizzes...');
        const quizzesRes = await instructorAPI.getMyQuizzes();
        quizzesData = quizzesRes.data || [];
        console.log('Quizzes fetched successfully:', quizzesData.length);
      } catch (error) {
        console.error('Error fetching quizzes:', error);
        quizError = error.response?.data?.message || error.message || 'Unknown error';
        setError(`Failed to load quizzes: ${quizError}. Please check your connection and try again.`);
      }
      
      try {
        console.log('Fetching instructor courses...');
        const coursesRes = await courseAPI.getInstructorCourses();
        coursesData = coursesRes.data || [];
        console.log('Courses fetched successfully:', coursesData.length);
      } catch (error) {
        console.error('Error fetching courses:', error);
        courseError = error.response?.data?.message || error.message || 'Unknown error';
        setError(`Failed to load courses: ${courseError}. Please check your connection and try again.`);
      }
      
      setQuizzes(quizzesData);
      setCourses(coursesData);
      
      // If both failed, show a more specific error
      if (quizzesData.length === 0 && coursesData.length === 0 && quizError && courseError) {
        setError('Unable to load quizzes and courses. Please check your connection and try again.');
      } else if (quizzesData.length === 0 && coursesData.length === 0) {
        setError('No quizzes or courses found. Create your first course and quiz to get started.');
      }
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuiz = () => {
    setQuizData({
      title: '',
      description: '',
      courseId: '',
      timeLimit: 30,
      timeLimitType: 'minutes',
      passingScore: 70,
      isActive: true
    });
    setShowCreateModal(true);
  };

  const handleEditQuiz = (quiz) => {
    setEditingQuiz(quiz);
          setQuizData({
        title: quiz.title,
        description: quiz.description,
        courseId: quiz.courseId,
        timeLimit: quiz.timeLimit || 30,
        timeLimitType: quiz.timeLimitType || 'minutes',
        passingScore: quiz.passingScore || 70,
        isActive: quiz.isActive
      });
    setShowEditModal(true);
  };

  const handleDeleteQuiz = (quiz) => {
    setDeletingQuiz(quiz);
    setShowDeleteModal(true);
  };

  const handleToggleActive = async (quiz) => {
    try {
      setLoading(true);
      await quizAPI.toggleQuizActive(quiz.id);
      setSuccess(`Quiz ${quiz.isActive ? 'deactivated' : 'activated'} successfully!`);
      fetchData();
    } catch (error) {
      console.error('Error toggling quiz:', error);
      setError('Failed to update quiz status');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCreate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await quizAPI.createQuiz(quizData);
      setSuccess('Quiz created successfully!');
      setShowCreateModal(false);
      fetchData();
    } catch (error) {
      console.error('Error creating quiz:', error);
      setError('Failed to create quiz: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await quizAPI.updateQuiz(editingQuiz.id, quizData);
      setSuccess('Quiz updated successfully!');
      setShowEditModal(false);
      setEditingQuiz(null);
      fetchData();
    } catch (error) {
      console.error('Error updating quiz:', error);
      setError('Failed to update quiz: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await quizAPI.deleteQuiz(deletingQuiz.id);
      setSuccess('Quiz deleted successfully!');
      setShowDeleteModal(false);
      setDeletingQuiz(null);
      fetchData();
    } catch (error) {
      console.error('Error deleting quiz:', error);
      setError('Failed to delete quiz: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getCourseName = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
  };

  if (loading && quizzes.length === 0) {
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
              Manage Quizzes
            </h2>
          </div>
          <p className="text-muted">Create, edit, and manage quizzes for your courses</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Quick Actions</h5>
                <div>
                  <Button variant="primary" onClick={handleCreateQuiz} className="me-2">
                    <FaPlus className="me-2" />
                    Create New Quiz
                  </Button>
                  <Button variant="outline-secondary" onClick={fetchData} disabled={loading}>
                    <FaEye className="me-2" />
                    Refresh
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <FaQuestionCircle className="me-2" />
                My Quizzes ({quizzes.length})
              </h5>
            </Card.Header>
            <Card.Body>
                             {quizzes.length === 0 ? (
                 <div className="text-center py-5">
                   <FaQuestionCircle size="3em" className="text-muted mb-3" />
                   <h5>No quizzes created yet</h5>
                   <p className="text-muted">Start by creating your first quiz to test your students' knowledge.</p>
                   <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                     <Button variant="primary" size="lg" onClick={handleCreateQuiz}>
                       <FaPlus className="me-2" />
                       Create Your First Quiz
                     </Button>
                     <Button variant="outline-secondary" size="lg" onClick={fetchData} disabled={loading}>
                       <FaEye className="me-2" />
                       Refresh Data
                     </Button>
                   </div>
                 </div>
               ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Course</th>
                      <th>Time Limit</th>
                      <th>Passing Score</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizzes.map(quiz => (
                      <tr key={quiz.id}>
                        <td>
                          <strong>{quiz.title}</strong>
                          {quiz.description && (
                            <div className="text-muted small">{quiz.description.substring(0, 50)}...</div>
                          )}
                        </td>
                        <td>{getCourseName(quiz.courseId)}</td>
                        <td>
                          {quiz.timeLimit || 30} {quiz.timeLimitType || 'minutes'}
                        </td>
                        <td>{quiz.passingScore || 70}%</td>
                        <td>
                          <Badge bg={quiz.isActive ? 'success' : 'secondary'}>
                            {quiz.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>
                          <div className="btn-group btn-group-sm">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleEditQuiz(quiz)}
                            >
                              <FaEdit />
                            </Button>
                            <Button 
                              variant="outline-info" 
                              size="sm"
                              onClick={() => handleToggleActive(quiz)}
                              disabled={loading}
                            >
                              {quiz.isActive ? <FaToggleOff /> : <FaToggleOn />}
                            </Button>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDeleteQuiz(quiz)}
                              disabled={loading}
                            >
                              <FaTrash />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Create Quiz Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Quiz</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmitCreate}>
            <Form.Group className="mb-3">
              <Form.Label>Quiz Title</Form.Label>
              <Form.Control
                type="text"
                value={quizData.title}
                onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                placeholder="Enter quiz title"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows="3"
                value={quizData.description}
                onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                placeholder="Enter quiz description"
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course</Form.Label>
                  <Form.Select
                    value={quizData.courseId}
                    onChange={(e) => setQuizData({ ...quizData, courseId: e.target.value })}
                    required
                  >
                    <option value="">Select course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Time Limit</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control
                      type="number"
                      value={quizData.timeLimit}
                      onChange={(e) => setQuizData({ ...quizData, timeLimit: parseInt(e.target.value) })}
                      min="1"
                      max={quizData.timeLimitType === 'days' ? 30 : quizData.timeLimitType === 'hours' ? 168 : 180}
                    />
                    <Form.Select
                      value={quizData.timeLimitType}
                      onChange={(e) => setQuizData({ ...quizData, timeLimitType: e.target.value })}
                      style={{ width: '120px' }}
                    >
                      <option value="minutes">Minutes</option>
                      <option value="hours">Hours</option>
                      <option value="days">Days</option>
                    </Form.Select>
                  </div>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Passing Score (%)</Form.Label>
                  <Form.Control
                    type="number"
                    value={quizData.passingScore}
                    onChange={(e) => setQuizData({ ...quizData, passingScore: parseInt(e.target.value) })}
                    min="1"
                    max="100"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Active"
                    checked={quizData.isActive}
                    onChange={(e) => setQuizData({ ...quizData, isActive: e.target.checked })}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmitCreate} disabled={loading}>
            {loading ? 'Creating...' : 'Create Quiz'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Quiz Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Quiz</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmitEdit}>
            <Form.Group className="mb-3">
              <Form.Label>Quiz Title</Form.Label>
              <Form.Control
                type="text"
                value={quizData.title}
                onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                placeholder="Enter quiz title"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows="3"
                value={quizData.description}
                onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                placeholder="Enter quiz description"
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course</Form.Label>
                  <Form.Select
                    value={quizData.courseId}
                    onChange={(e) => setQuizData({ ...quizData, courseId: e.target.value })}
                    required
                  >
                    <option value="">Select course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Time Limit</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control
                      type="number"
                      value={quizData.timeLimit}
                      onChange={(e) => setQuizData({ ...quizData, timeLimit: parseInt(e.target.value) })}
                      min="1"
                      max={quizData.timeLimitType === 'days' ? 30 : quizData.timeLimitType === 'hours' ? 168 : 180}
                    />
                    <Form.Select
                      value={quizData.timeLimitType}
                      onChange={(e) => setQuizData({ ...quizData, timeLimitType: e.target.value })}
                      style={{ width: '120px' }}
                    >
                      <option value="minutes">Minutes</option>
                      <option value="hours">Hours</option>
                      <option value="days">Days</option>
                    </Form.Select>
                  </div>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Passing Score (%)</Form.Label>
                  <Form.Control
                    type="number"
                    value={quizData.passingScore}
                    onChange={(e) => setQuizData({ ...quizData, passingScore: parseInt(e.target.value) })}
                    min="1"
                    max="100"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Active"
                    checked={quizData.isActive}
                    onChange={(e) => setQuizData({ ...quizData, isActive: e.target.checked })}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmitEdit} disabled={loading}>
            {loading ? 'Updating...' : 'Update Quiz'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Quiz</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the quiz "<strong>{deletingQuiz?.title}</strong>"?</p>
          <p className="text-danger">This action cannot be undone. All quiz data and attempts will be permanently deleted.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete Quiz'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ManageQuizzes;
