import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, ProgressBar, ListGroup, Modal } from 'react-bootstrap';
import { courseAPI, enrollmentAPI, contentAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { FaBook, FaPlay, FaDownload, FaEye, FaUsers, FaClock, FaGraduationCap, FaTimes, FaFile } from 'react-icons/fa';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStudent, isInstructor } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching course with ID:', id);
      const response = await courseAPI.getCourseById(id);
      
      if (response.data) {
        console.log('Course data received:', response.data);
        setCourse(response.data);
        
        // Check if user is enrolled (for students)
        if (isStudent) {
          try {
            await enrollmentAPI.getCourseProgress(id);
            setEnrolled(true);
          } catch (err) {
            console.log('User not enrolled in course');
            setEnrolled(false);
          }
        }
      } else {
        setError('Course not found');
      }
    } catch (err) {
      console.error('Error fetching course:', err);
      if (err.response?.status === 404) {
        setError('Course not found. Please check the course ID.');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view this course.');
      } else if (err.response?.status === 500) {
        setError('Server error. Please try again later.');
      } else {
        setError('Failed to load course details. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      await enrollmentAPI.createEnrollment(id);
      setEnrolled(true);
      navigate(`/student/dashboard`);
    } catch (err) {
      setError('Failed to enroll in course');
      console.error('Error enrolling:', err);
    } finally {
      setEnrolling(false);
    }
  };

  const handleContinueLearning = () => {
    if (enrolled) {
      // Navigate to the first content item or the last viewed content
      if (course.contents && course.contents.length > 0) {
        navigate(`/student/content/${id}`);
      } else {
        setError('No content available for this course yet');
      }
    } else {
      setError('You must be enrolled to continue learning');
    }
  };

  const handleViewContent = async (content) => {
    if (!enrolled && !isInstructor) {
      setError('You must be enrolled to view this content');
      return;
    }

    try {
      setContentLoading(true);
      
      if (content.contentType === 'Video') {
        // For videos, try to play in modal or redirect to video player
        if (content.filePath) {
          // Local video file
          const response = await contentAPI.viewContent(content.id);
          const blob = new Blob([response.data], { type: 'video/mp4' });
          const url = window.URL.createObjectURL(blob);
          window.open(url, '_blank');
          window.URL.revokeObjectURL(url);
        } else if (content.externalUrl) {
          // External video URL
          window.open(content.externalUrl, '_blank');
        }
      } else if (content.contentType === 'PDF') {
        // For PDFs, open in new tab
        const response = await contentAPI.viewContent(content.id);
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        window.URL.revokeObjectURL(url);
      } else {
        // For other content types, download
        await handleDownloadContent(content);
      }
    } catch (error) {
      console.error('Error viewing content:', error);
      setError('Failed to view content');
    } finally {
      setContentLoading(false);
    }
  };

  const handleDownloadContent = async (content) => {
    if (!enrolled && !isInstructor) {
      setError('You must be enrolled to download this content');
      return;
    }

    try {
      setContentLoading(true);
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
    } finally {
      setContentLoading(false);
    }
  };

  const getContentIcon = (contentType) => {
    switch (contentType) {
      case 'Video':
        return <FaPlay className="text-primary" />;
      case 'PDF':
        return <FaFile className="text-danger" />;
      case 'Image':
        return <FaEye className="text-success" />;
      default:
        return <FaDownload className="text-info" />;
    }
  };

  const getContentAction = (content) => {
    if (content.contentType === 'Video') {
      return (
        <Button 
          variant="outline-primary" 
          size="sm"
          onClick={() => handleViewContent(content)}
          disabled={contentLoading}
        >
          <FaPlay className="me-1" />
          Watch
        </Button>
      );
    } else if (content.contentType === 'PDF') {
      return (
        <div className="btn-group btn-group-sm">
          <Button 
            variant="outline-primary" 
            size="sm"
            onClick={() => handleViewContent(content)}
            disabled={contentLoading}
          >
            <FaEye className="me-1" />
            View
          </Button>
          <Button 
            variant="outline-success" 
            size="sm"
            onClick={() => handleDownloadContent(content)}
            disabled={contentLoading}
          >
            <FaDownload className="me-1" />
            Download
          </Button>
        </div>
      );
    } else {
      return (
        <Button 
          variant="outline-success" 
          size="sm"
          onClick={() => handleDownloadContent(content)}
          disabled={contentLoading}
        >
          <FaDownload className="me-1" />
          Download
        </Button>
      );
    }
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

  if (!course) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">Course not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Course Header */}
      <Row className="mb-4">
        <Col lg={8}>
          {/* Course Cover Image */}
          {course.coverImage && (
            <div className="mb-4">
              <img 
                src={course.coverImage} 
                alt={course.title}
                className="img-fluid rounded shadow"
                style={{ 
                  width: '100%', 
                  maxHeight: '300px', 
                  objectFit: 'cover',
                  border: '1px solid var(--border-color)'
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}
          
          <h1 className="display-5 fw-bold">{course.title}</h1>
          <p className="lead text-muted">{course.description}</p>
          
          <div className="d-flex align-items-center gap-3 mb-3">
            <Badge bg="primary">
              <FaGraduationCap className="me-1" />
              {course.instructor?.firstName} {course.instructor?.lastName}
            </Badge>
            <Badge bg="info">
              <FaUsers className="me-1" />
              {course.enrollmentCount || 0} Students
            </Badge>
            <Badge bg="success">
              <FaBook className="me-1" />
              {course.contentCount || 0} Lessons
            </Badge>
            <Badge bg="warning">
              <FaPlay className="me-1" />
              {course.quizCount || 0} Quizzes
            </Badge>
          </div>

          {course.price > 0 ? (
            <h4 className="text-primary">₹{course.price}</h4>
          ) : (
            <Badge bg="success" className="fs-5">Free</Badge>
          )}
        </Col>
        
        <Col lg={4} className="text-end">
          {isStudent && !enrolled && (
            <Button 
              variant="success" 
              size="lg" 
              onClick={handleEnroll}
              disabled={enrolling}
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now'}
            </Button>
          )}
          
          {isStudent && enrolled && (
            <div className="d-grid gap-2">
              <Button 
                variant="primary" 
                size="lg"
                onClick={handleContinueLearning}
              >
                <FaPlay className="me-2" />
                Continue Learning
              </Button>
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => navigate(`/student/content/${id}`)}
              >
                <FaBook className="me-2" />
                View All Content
              </Button>
            </div>
          )}
          
          {isInstructor && course.instructor?.id === user?.id && (
            <Button 
              variant="outline-primary" 
              size="lg"
              onClick={() => navigate(`/instructor/courses/${id}/edit`)}
            >
              Edit Course
            </Button>
          )}
        </Col>
      </Row>

      {/* Course Content */}
      {course.contents && course.contents.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h4 className="mb-0">
                  <FaBook className="me-2" />
                  Course Content ({course.contents.length} items)
                </h4>
                {enrolled && (
                  <Button variant="outline-primary" size="sm" onClick={handleContinueLearning}>
                    <FaPlay className="me-2" />
                    Continue Learning
                  </Button>
                )}
              </Card.Header>
              <Card.Body>
                <ListGroup variant="flush">
                  {course.contents.map((content, index) => (
                    <ListGroup.Item 
                      key={content.id}
                      className="d-flex justify-content-between align-items-center"
                    >
                      <div className="d-flex align-items-center">
                        <span className="me-3 fw-bold">#{index + 1}</span>
                        <div>
                          <h6 className="mb-1">{content.title}</h6>
                          {content.description && (
                            <small className="text-muted">{content.description}</small>
                          )}
                          <div className="mt-1">
                            <Badge bg="secondary" className="me-2">
                              {content.contentType}
                            </Badge>
                            {content.fileSize && (
                              <small className="text-muted">
                                {content.fileSize > 1024 * 1024 
                                  ? `${(content.fileSize / 1024 / 1024).toFixed(1)} MB`
                                  : `${(content.fileSize / 1024).toFixed(1)} KB`
                                }
                              </small>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="d-flex align-items-center gap-2">
                        {enrolled || isInstructor ? (
                          getContentAction(content)
                        ) : (
                          <FaEye className="text-muted" />
                        )}
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Quizzes */}
      {course.quizzes && course.quizzes.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>
                <h4 className="mb-0">
                  <FaPlay className="me-2" />
                  Quizzes
                </h4>
              </Card.Header>
              <Card.Body>
                <ListGroup variant="flush">
                  {course.quizzes.map((quiz) => (
                    <ListGroup.Item 
                      key={quiz.id}
                      className="d-flex justify-content-between align-items-center"
                    >
                      <div>
                        <h6 className="mb-1">{quiz.title}</h6>
                        {quiz.description && (
                          <small className="text-muted">{quiz.description}</small>
                        )}
                      </div>
                      
                      <div className="d-flex align-items-center gap-2">
                        <Badge bg="info">
                          <FaClock className="me-1" />
                          {quiz.timeLimitMinutes} min
                        </Badge>
                        <Badge bg="secondary">
                          {quiz.questionCount || 0} Questions
                        </Badge>
                        {enrolled && (
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => navigate(`/quiz/${quiz.id}`)}
                          >
                            Take Quiz
                          </Button>
                        )}
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Course Information */}
      <Row>
        <Col lg={8}>
          <Card>
            <Card.Header>
              <h4 className="mb-0">About This Course</h4>
            </Card.Header>
            <Card.Body>
              <p>{course.description}</p>
              
              <div className="row text-center">
                <div className="col-4">
                  <h5 className="text-primary">{course.contentCount || 0}</h5>
                  <small className="text-muted">Lessons</small>
                </div>
                <div className="col-4">
                  <h5 className="text-success">{course.quizCount || 0}</h5>
                  <small className="text-muted">Quizzes</small>
                </div>
                <div className="col-4">
                  <h5 className="text-info">{course.enrollmentCount || 0}</h5>
                  <small className="text-muted">Students</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card>
            <Card.Header>
              <h4 className="mb-0">Instructor</h4>
            </Card.Header>
            <Card.Body className="text-center">
              <div className="mb-3">
                <div className="bg-light text-dark rounded-circle d-inline-flex align-items-center justify-content-center"
                     style={{ width: '80px', height: '80px' }}>
                  <FaGraduationCap size={40} />
                </div>
              </div>
              <h5>{course.instructor?.firstName} {course.instructor?.lastName}</h5>
              <p className="text-muted">Course Instructor</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Content Modal */}
      <Modal show={showContentModal} onHide={() => setShowContentModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedContent?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {contentLoading ? (
            <div className="text-center">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : (
            <div>
              <p>{selectedContent?.description}</p>
              
              {selectedContent?.contentType === 'Video' && (
                <div className="mb-3">
                  <h6>Video Content</h6>
                  <p className="text-muted">Click below to watch the video</p>
                </div>
              )}
              
              {selectedContent?.contentType === 'PDF' && (
                <div className="mb-3">
                  <h6>PDF Document</h6>
                  <p className="text-muted">Click below to view or download the document</p>
                </div>
              )}
              
              <div className="d-flex justify-content-center gap-2">
                {selectedContent?.contentType === 'Video' && (
                  <Button variant="primary" onClick={() => handleViewContent(selectedContent)}>
                    <FaPlay className="me-2" />
                    Watch Video
                  </Button>
                )}
                {selectedContent?.contentType === 'PDF' && (
                  <Button variant="primary" onClick={() => handleViewContent(selectedContent)}>
                    <FaEye className="me-2" />
                    View PDF
                  </Button>
                )}
                <Button variant="success" onClick={() => handleDownloadContent(selectedContent)}>
                  <FaDownload className="me-2" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default CourseDetail; 