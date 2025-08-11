import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Modal, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseAPI } from '../services/api';
import { FaBook, FaEdit, FaTrash, FaEye, FaPlus, FaToggleOn, FaToggleOff, FaArrowLeft } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const ManageCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingCourse, setEditingCourse] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    price: 0,
    isPublished: true
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getInstructorCourses();
      console.log('Fetched courses:', response.data);
      setCourses(response.data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setEditFormData({
      title: course.title,
      description: course.description,
      price: course.price,
      isPublished: course.isPublished
    });
    setShowEditModal(true);
  };

  const handleUpdateCourse = async () => {
    try {
      setLoading(true);
      await courseAPI.updateCourse(editingCourse.id, editFormData);
      setSuccess('Course updated successfully!');
      setShowEditModal(false);
      fetchCourses(); // Refresh the list
    } catch (error) {
      console.error('Error updating course:', error);
      setError('Failed to update course: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = (course) => {
    setDeletingCourse(course);
    setShowDeleteModal(true);
  };

  const confirmDeleteCourse = async () => {
    try {
      setLoading(true);
      await courseAPI.deleteCourse(deletingCourse.id);
      setSuccess('Course deleted successfully!');
      setShowDeleteModal(false);
      setDeletingCourse(null);
      fetchCourses(); // Refresh the list
    } catch (error) {
      console.error('Error deleting course:', error);
      setError('Failed to delete course: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (course) => {
    try {
      setLoading(true);
      await courseAPI.toggleCoursePublish(course.id);
      setSuccess(`Course ${course.isPublished ? 'unpublished' : 'published'} successfully!`);
      fetchCourses(); // Refresh the list
    } catch (error) {
      console.error('Error toggling course publish:', error);
      setError('Failed to update course status: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading && courses.length === 0) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <h3 className="mt-3">Loading your courses...</h3>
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
              <FaBook className="me-2 text-primary" />
              Manage My Courses
            </h2>
          </div>
          <p className="text-muted">Edit, update, and manage your courses</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center border-primary">
            <Card.Body>
              <FaBook className="text-primary mb-2" size="2em" />
              <h4>{courses.length}</h4>
              <p className="text-muted mb-0">Total Courses</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center border-success">
            <Card.Body>
              <FaToggleOn className="text-success mb-2" size="2em" />
              <h4>{courses.filter(c => c.isPublished).length}</h4>
              <p className="text-muted mb-0">Published</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center border-warning">
            <Card.Body>
              <FaToggleOff className="text-warning mb-2" size="2em" />
              <h4>{courses.filter(c => !c.isPublished).length}</h4>
              <p className="text-muted mb-0">Drafts</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center border-info">
            <Card.Body>
              <FaEye className="text-info mb-2" size="2em" />
              <h4>{courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0)}</h4>
              <p className="text-muted mb-0">Total Enrollments</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Actions */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Quick Actions</h5>
                <div>
                  <Button variant="primary" as={Link} to="/create-course" className="me-2">
                    <FaPlus className="me-2" />
                    Create New Course
                  </Button>
                  <Button variant="outline-secondary" onClick={fetchCourses} disabled={loading}>
                    <FaEye className="me-2" />
                    Refresh
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Courses List */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <FaBook className="me-2" />
                My Courses ({courses.length})
              </h5>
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
                </div>
              ) : (
                <div className="row">
                  {courses.map(course => (
                    <Col key={course.id} md={6} lg={4} className="mb-3">
                      <Card className="h-100">
                        {course.imageUrl && (
                          <Card.Img 
                            variant="top" 
                            src={course.imageUrl} 
                            alt={course.title}
                            style={{ height: '150px', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <Card.Body>
                          <Card.Title>{course.title}</Card.Title>
                          <Card.Text className="text-muted">
                            {course.description?.substring(0, 100)}...
                          </Card.Text>
                          <div className="mb-2">
                            <Badge bg={course.isPublished ? 'success' : 'warning'} className="me-2">
                              {course.isPublished ? 'Published' : 'Draft'}
                            </Badge>
                            <Badge bg="info">{course.enrollmentCount || 0} enrollments</Badge>
                          </div>
                          <div className="mb-2">
                            <small className="text-muted">
                              Created: {new Date(course.createdAt).toLocaleDateString()}
                            </small>
                          </div>
                          <div className="d-grid gap-2">
                            <Button variant="outline-primary" size="sm" as={Link} to={`/course/${course.id}`}>
                              <FaEye className="me-2" />
                              View Course
                            </Button>
                            <div className="btn-group btn-group-sm">
                              <Button 
                                variant="outline-warning" 
                                size="sm"
                                onClick={() => handleEditCourse(course)}
                                disabled={loading}
                              >
                                <FaEdit />
                              </Button>
                              <Button 
                                variant="outline-info" 
                                size="sm"
                                onClick={() => handleTogglePublish(course)}
                                disabled={loading}
                              >
                                {course.isPublished ? <FaToggleOff /> : <FaToggleOn />}
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={() => handleDeleteCourse(course)}
                                disabled={loading}
                              >
                                <FaTrash />
                              </Button>
                            </div>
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

      {/* Edit Course Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Course</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Course Title</Form.Label>
              <Form.Control
                type="text"
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                placeholder="Enter course title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows="4"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                placeholder="Enter course description"
              />
            </Form.Group>
            <Form.Group className="mb-3">
                              <Form.Label>Price (₹)</Form.Label>
              <Form.Control
                type="number"
                value={editFormData.price}
                onChange={(e) => setEditFormData({ ...editFormData, price: parseFloat(e.target.value) || 0 })}
                min="0"
                step="0.01"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Publish course"
                checked={editFormData.isPublished}
                onChange={(e) => setEditFormData({ ...editFormData, isPublished: e.target.checked })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateCourse} disabled={loading}>
            {loading ? 'Updating...' : 'Update Course'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Course</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the course "<strong>{deletingCourse?.title}</strong>"?</p>
          <p className="text-danger">This action cannot be undone. All course content, enrollments, and quiz data will be permanently deleted.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDeleteCourse} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete Course'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ManageCourses; 