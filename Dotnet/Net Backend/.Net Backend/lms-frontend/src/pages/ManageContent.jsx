import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Modal, Form, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { contentAPI, instructorAPI } from '../services/api';
import { FaBook, FaEdit, FaTrash, FaPlus, FaEye, FaDownload, FaUpload, FaArrowLeft, FaFile, FaVideo, FaImage } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const ManageContent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Data states
  const [courses, setCourses] = useState([]);
  const [contents, setContents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  
  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  
  // Form states
  const [contentForm, setContentForm] = useState({
    title: '',
    description: '',
    contentType: 'file',
    content: null,
    externalUrl: '',
    order: 1
  });

  useEffect(() => {
    fetchInstructorCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseContents(selectedCourse);
    }
  }, [selectedCourse]);

  const fetchInstructorCourses = async () => {
    try {
      console.log('Fetching instructor courses for content management...');
      const response = await instructorAPI.getMyCourses();
      console.log('Courses fetched successfully:', response.data?.length || 0);
      setCourses(response.data || []);
      if (response.data && response.data.length > 0) {
        setSelectedCourse(response.data[0].id);
      } else {
        setError('No courses found. Please create a course first before managing content.');
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      setError(`Failed to load courses: ${errorMessage}. Please check your connection and try again.`);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseContents = async (courseId) => {
    try {
      const response = await contentAPI.getCourseContents(courseId);
      setContents(response.data);
    } catch (error) {
      console.error('Error fetching contents:', error);
      setError('Failed to load course contents');
    }
  };

  const handleUploadContent = () => {
    setEditingContent(null);
    setContentForm({
      title: '',
      description: '',
      contentType: 'file',
      content: null,
      externalUrl: '',
      order: 1
    });
    setShowUploadModal(true);
  };

  const handleEditContent = (content) => {
    setEditingContent(content);
    setContentForm({
      title: content.title,
      description: content.description,
      contentType: content.contentType.toLowerCase(),
      content: null,
      externalUrl: '',
      order: content.orderIndex
    });
    setShowEditModal(true);
  };

  const handleSaveContent = async () => {
    try {
      if (editingContent) {
        // Update existing content
        await contentAPI.updateContent(editingContent.id, {
          title: contentForm.title,
          description: contentForm.description,
          orderIndex: contentForm.order
        });
        setSuccess('Content updated successfully!');
        setShowEditModal(false);
      } else {
        // Upload new content
        const formData = new FormData();
        formData.append('title', contentForm.title);
        formData.append('description', contentForm.description);
        formData.append('contentType', contentForm.contentType);
        formData.append('orderIndex', contentForm.order);
        
        if (contentForm.content) {
          formData.append('file', contentForm.content);
        }
        
        if (contentForm.externalUrl) {
          formData.append('externalUrl', contentForm.externalUrl);
        }
        
        await contentAPI.uploadContent(selectedCourse, formData);
        setSuccess('Content uploaded successfully!');
        setShowUploadModal(false);
      }
      
      // Refresh content list
      fetchCourseContents(selectedCourse);
      
      // Reset form
      setContentForm({
        title: '',
        description: '',
        contentType: 'file',
        content: null,
        externalUrl: '',
        order: 1
      });
      
    } catch (error) {
      console.error('Error saving content:', error);
      setError(error.response?.data?.message || 'Failed to save content');
    }
  };

  const handleDeleteContent = async (contentId) => {
    if (window.confirm('Are you sure you want to delete this content? This action cannot be undone.')) {
      try {
        await contentAPI.deleteContent(contentId);
        setSuccess('Content deleted successfully!');
        fetchCourseContents(selectedCourse);
      } catch (error) {
        console.error('Error deleting content:', error);
        setError('Failed to delete content');
      }
    }
  };

  const handleDownloadContent = async (content) => {
    try {
      const response = await contentAPI.downloadContent(content.id);
      
      // Create blob and download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = content.fileName || content.title;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading content:', error);
      setError('Failed to download content');
    }
  };

  const getContentTypeIcon = (contentType) => {
    switch (contentType) {
      case 'Video':
        return <FaVideo className="text-primary" />;
      case 'PDF':
        return <FaFile className="text-danger" />;
      case 'Image':
        return <FaImage className="text-success" />;
      default:
        return <FaFile className="text-info" />;
    }
  };

  const handleFileChange = (e) => {
    const { name, value, files } = e.target;
    setContentForm({
      ...contentForm,
      [name]: files ? files[0] : value
    });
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
              <FaUpload className="me-2 text-primary" />
              Manage Course Content
            </h2>
          </div>
          <p className="text-muted">Upload, edit, and manage your course content</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Course Selection */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Select Course</h5>
            </Card.Header>
            <Card.Body>
              <Form.Select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                <option value="">Choose a course...</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </Form.Select>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Content Management */}
      {selectedCourse && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <FaBook className="me-2" />
                  Course Content ({contents.length})
                </h5>
                <Button variant="primary" size="sm" onClick={handleUploadContent}>
                  <FaPlus className="me-2" />
                  Upload Content
                </Button>
              </Card.Header>
              <Card.Body>
                {contents.length === 0 ? (
                  <div className="text-center py-5">
                    <FaUpload size="3em" className="text-muted mb-3" />
                    <h5>No content uploaded yet</h5>
                    <p className="text-muted">Start by uploading your first piece of content.</p>
                    <Button variant="primary" onClick={handleUploadContent}>
                      <FaPlus className="me-2" />
                      Upload Your First Content
                    </Button>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Content Details</th>
                          <th>Type</th>
                          <th>Size</th>
                          <th>Order</th>
                          <th>Created</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contents.map(content => (
                          <tr key={content.id}>
                            <td>
                              <div>
                                <strong>{content.title}</strong>
                                <br />
                                <small className="text-muted">
                                  {content.description?.substring(0, 80)}...
                                </small>
                                <br />
                                <small className="text-muted">ID: {content.id}</small>
                              </div>
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                {getContentTypeIcon(content.contentType)}
                                <Badge bg="secondary" className="ms-2">
                                  {content.contentType}
                                </Badge>
                              </div>
                            </td>
                            <td>
                              <div className="text-center">
                                {content.fileSize ? (
                                  <Badge bg="info">
                                    {(content.fileSize / 1024 / 1024).toFixed(1)} MB
                                  </Badge>
                                ) : (
                                  <Badge bg="secondary">N/A</Badge>
                                )}
                              </div>
                            </td>
                            <td>
                              <div className="text-center">
                                <Badge bg="warning">{content.orderIndex}</Badge>
                              </div>
                            </td>
                            <td>
                              <div>
                                {new Date(content.createdAt).toLocaleDateString()}
                                <br />
                                <small className="text-muted">
                                  {Math.floor((new Date() - new Date(content.createdAt)) / (1000 * 60 * 60 * 24))} days ago
                                </small>
                              </div>
                            </td>
                            <td>
                              <div className="btn-group btn-group-sm">
                                <Button 
                                  variant="outline-primary" 
                                  size="sm"
                                  onClick={() => handleDownloadContent(content)}
                                  title="Download Content"
                                >
                                  <FaDownload />
                                </Button>
                               
                                <Button 
                                  variant="outline-danger" 
                                  size="sm"
                                  onClick={() => handleDeleteContent(content.id)}
                                  title="Delete Content"
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Upload Content Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Upload New Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Content Title</Form.Label>
              <Form.Control
                type="text"
                value={contentForm.title}
                onChange={handleFileChange}
                name="title"
                placeholder="Enter content title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={contentForm.description}
                onChange={handleFileChange}
                name="description"
                placeholder="Enter content description"
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Content Type</Form.Label>
                  <Form.Select
                    value={contentForm.contentType}
                    onChange={handleFileChange}
                    name="contentType"
                  >
                    <option value="file">File (PDF, Document, etc.)</option>
                    <option value="video">Video</option>
                    <option value="link">External Link</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Order</Form.Label>
                  <Form.Control
                    type="number"
                    value={contentForm.order}
                    onChange={handleFileChange}
                    name="order"
                    min="1"
                    placeholder="1"
                  />
                </Form.Group>
              </Col>
            </Row>

            {contentForm.contentType === 'video' && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>Upload Video File</Form.Label>
                  <Form.Control
                    type="file"
                    onChange={handleFileChange}
                    name="content"
                    accept="video/*"
                  />
                  <Form.Text className="text-muted">
                    Supported formats: MP4, AVI, MOV, WMV (Max 500MB)
                  </Form.Text>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Or External Video URL</Form.Label>
                  <Form.Control
                    type="url"
                    value={contentForm.externalUrl}
                    onChange={handleFileChange}
                    name="externalUrl"
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </Form.Group>
              </>
            )}

            {contentForm.contentType === 'file' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload File</Form.Label>
                <Form.Control
                  type="file"
                  onChange={handleFileChange}
                  name="content"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.rar"
                />
                <Form.Text className="text-muted">
                  Supported formats: PDF, DOC, PPT, TXT, ZIP, RAR (Max 50MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentForm.contentType === 'link' && (
              <Form.Group className="mb-3">
                <Form.Label>External URL</Form.Label>
                <Form.Control
                  type="url"
                  value={contentForm.externalUrl}
                  onChange={handleFileChange}
                  name="externalUrl"
                  placeholder="https://example.com/resource"
                />
              </Form.Group>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUploadModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveContent}>
            Upload Content
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Content Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Content</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Content Title</Form.Label>
              <Form.Control
                type="text"
                value={contentForm.title}
                onChange={handleFileChange}
                name="title"
                placeholder="Enter content title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={contentForm.description}
                onChange={handleFileChange}
                name="description"
                placeholder="Enter content description"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Order</Form.Label>
              <Form.Control
                type="number"
                value={contentForm.order}
                onChange={handleFileChange}
                name="order"
                min="1"
                placeholder="1"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveContent}>
            Update Content
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ManageContent; 