import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Modal, ProgressBar } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { contentAPI, enrollmentAPI } from '../services/api';
import { FaBook, FaPlay, FaDownload, FaEye, FaFile, FaVideo, FaImage, FaArrowLeft, FaCheck } from 'react-icons/fa';
import BackButton from '../components/BackButton';

const StudentContent = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, isStudent } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolled, setEnrolled] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [showContentModal, setShowContentModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [progress, setProgress] = useState({});
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isStudent) {
      navigate('/unauthorized');
      return;
    }
    fetchCourseContent();
  }, [courseId, isStudent]);

  const fetchCourseContent = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Validate courseId parameter
      if (!courseId || courseId === 'undefined') {
        setError('Invalid course ID. Please try accessing the course from your enrollments.');
        setLoading(false);
        return;
      }
      
      // Check if user is enrolled
      try {
        await enrollmentAPI.getCourseProgress(courseId);
        setEnrolled(true);
      } catch (err) {
        console.error('Enrollment check failed:', err);
        setEnrolled(false);
        setError('You must be enrolled in this course to view its content');
        return;
      }

      // Fetch course content and course details in parallel
      const [contentResponse, courseResponse] = await Promise.all([
        contentAPI.getEnrolledCourseContents(courseId).catch(err => {
          console.error('Error fetching course content:', err);
          return { data: [] };
        }),
        contentAPI.getCourseDetails(courseId).catch(err => {
          console.error('Error fetching course details:', err);
          return { data: null };
        })
      ]);
      
      setContents(contentResponse.data || []);
      setCourse(courseResponse.data);
      
    } catch (err) {
      console.error('Error fetching course content:', err);
      setError('Failed to load course details. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContentClick = (content) => {
    setSelectedContent(content);
    setShowContentModal(true);
  };

  const handleDownloadContent = async (content) => {
    try {
      setDownloading(true);
      
      // Show download progress
      const progressInterval = setInterval(() => {
        setProgress(prev => ({
          ...prev,
          [content.id]: { ...prev[content.id], downloading: true }
        }));
      }, 100);
      
      const response = await contentAPI.downloadContent(content.id);
      
      clearInterval(progressInterval);
      
      // Create blob and download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Set proper filename with extension
      const fileName = content.fileName || content.title;
      const extension = getFileExtension(content.contentType);
      link.download = fileName.endsWith(extension) ? fileName : `${fileName}${extension}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Update progress
      setProgress(prev => ({
        ...prev,
        [content.id]: { ...prev[content.id], downloaded: true, downloading: false }
      }));
      
      setSuccess(`Successfully downloaded ${content.title}`);
      
    } catch (error) {
      console.error('Error downloading content:', error);
      setError('Failed to download content: ' + error.message);
      
      // Reset progress
      setProgress(prev => ({
        ...prev,
        [content.id]: { ...prev[content.id], downloading: false }
      }));
    } finally {
      setDownloading(false);
    }
  };

  const handleViewContent = async (content) => {
    try {
      setViewing(true);
      
      // Get the content type as a string for comparison
      const contentType = content.contentType?.toString() || content.contentType;
      
      if (contentType === 'Video') {
        // Handle video content
        if (content.externalUrl) {
          // External video (YouTube, etc.)
          window.open(content.externalUrl, '_blank');
        } else {
          // Local video file
          const response = await contentAPI.viewContent(content.id);
          const blob = new Blob([response.data], { type: 'video/mp4' });
          const url = window.URL.createObjectURL(blob);
          window.open(url, '_blank');
          window.URL.revokeObjectURL(url);
        }
      } else if (contentType === 'PDF') {
        // Handle PDF content
        const response = await contentAPI.viewContent(content.id);
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        window.URL.revokeObjectURL(url);
      } else if (contentType === 'Image') {
        // Handle image content
        const response = await contentAPI.viewContent(content.id);
        const blob = new Blob([response.data], { type: 'image/jpeg' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        window.URL.revokeObjectURL(url);
      } else {
        // For other content types, download
        await handleDownloadContent(content);
        return;
      }
      
      // Update progress for viewed content
      setProgress(prev => ({
        ...prev,
        [content.id]: { ...prev[content.id], viewed: true }
      }));
      
    } catch (error) {
      console.error('Error viewing content:', error);
      setError('Failed to view content: ' + error.message);
    } finally {
      setViewing(false);
    }
  };

  const getFileExtension = (contentType) => {
    // Get the content type as a string for comparison
    const type = contentType?.toString() || contentType;
    
    switch (type) {
      case 'Video':
        return '.mp4';
      case 'PDF':
        return '.pdf';
      case 'Image':
        return '.jpg';
      case 'Audio':
        return '.mp3';
      case 'Document':
        return '.doc';
      case 'Archive':
        return '.zip';
      case 'APK':
        return '.apk';
      case 'Code':
        return '.txt';
      default:
        return '';
    }
  };

  const getContentIcon = (contentType) => {
    // Get the content type as a string for comparison
    const type = contentType?.toString() || contentType;
    
    switch (type) {
      case 'Video':
        return <FaVideo className="text-primary" />;
      case 'PDF':
        return <FaFile className="text-danger" />;
      case 'Image':
        return <FaImage className="text-success" />;
      case 'Audio':
        return <FaFile className="text-warning" />;
      case 'Document':
        return <FaFile className="text-info" />;
      case 'Archive':
        return <FaFile className="text-secondary" />;
      case 'APK':
        return <FaFile className="text-success" />;
      case 'Code':
        return <FaFile className="text-dark" />;
      default:
        return <FaFile className="text-info" />;
    }
  };

  const getContentAction = (content) => {
    const isDownloading = progress[content.id]?.downloading;
    const isViewed = progress[content.id]?.viewed;
    const isDownloaded = progress[content.id]?.downloaded;
    
    // Get the content type as a string for comparison
    const contentType = content.contentType?.toString() || content.contentType;

    if (contentType === 'Video') {
      return (
        <div className="d-grid gap-1">
          <Button 
            variant="outline-primary" 
            size="sm"
            onClick={() => handleViewContent(content)}
            disabled={viewing}
          >
            <FaPlay className="me-1" />
            {isViewed ? 'Replay' : 'Watch'}
          </Button>
          <Button 
            variant="outline-success" 
            size="sm"
            onClick={() => handleDownloadContent(content)}
            disabled={downloading || isDownloading}
          >
            <FaDownload className="me-1" />
            {isDownloading ? 'Downloading...' : isDownloaded ? 'Downloaded' : 'Download'}
          </Button>
        </div>
      );
    } else if (contentType === 'PDF') {
      return (
        <div className="d-grid gap-1">
          <Button 
            variant="outline-primary" 
            size="sm"
            onClick={() => handleViewContent(content)}
            disabled={viewing}
          >
            <FaEye className="me-1" />
            {isViewed ? 'Viewed' : 'View'}
          </Button>
          <Button 
            variant="outline-success" 
            size="sm"
            onClick={() => handleDownloadContent(content)}
            disabled={downloading || isDownloading}
          >
            <FaDownload className="me-1" />
            {isDownloading ? 'Downloading...' : isDownloaded ? 'Downloaded' : 'Download'}
          </Button>
        </div>
      );
    } else {
      return (
        <Button 
          variant="outline-success" 
          size="sm"
          onClick={() => handleDownloadContent(content)}
          disabled={downloading || isDownloading}
          className="w-100"
        >
          <FaDownload className="me-1" />
          {isDownloading ? 'Downloading...' : isDownloaded ? 'Downloaded' : 'Download'}
        </Button>
      );
    }
  };

  const getProgressPercentage = () => {
    if (contents.length === 0) return 0;
    const completed = contents.filter(content => 
      progress[content.id]?.viewed || progress[content.id]?.downloaded
    ).length;
    return Math.round((completed / contents.length) * 100);
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <h3 className="mt-3">Loading course content...</h3>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <h4>Error</h4>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => navigate('/courses')}>
            Back to Courses
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!enrolled) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">
          <h4>Not Enrolled</h4>
          <p>You must be enrolled in this course to view its content.</p>
          <Button variant="outline-warning" onClick={() => navigate(`/courses/${courseId}`)}>
            View Course Details
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <div className="dashboard-container">
      <Container>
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
              {course?.title || `Course ${courseId}`}
            </h2>
            </div>
            <p className="text-muted">Access your course materials and resources</p>
          </Col>
        </Row>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        {/* Progress Overview */}
        <Row className="mb-4">
          <Col>
            <Card className="content-viewer-header">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h5 className="mb-0">Learning Progress</h5>
                  <Badge bg="info">{getProgressPercentage()}% Complete</Badge>
                </div>
                <ProgressBar 
                  now={getProgressPercentage()} 
                  variant="success" 
                  className="mb-2"
                />
                <small className="text-muted">
                  {contents.filter(c => progress[c.id]?.viewed || progress[c.id]?.downloaded).length} of {contents.length} items completed
                </small>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Course Content */}
        <Row>
          <Col>
            <Card className="content-viewer">
              <Card.Header>
                <h5 className="mb-0">
                  <FaBook className="me-2" />
                  Course Content ({contents.length})
                </h5>
              </Card.Header>
              <Card.Body>
                {contents.length === 0 ? (
                  <div className="text-center py-5">
                    <FaBook size="3em" className="text-muted mb-3" />
                    <h5>No content available yet</h5>
                    <p className="text-muted">Your instructor will upload content soon.</p>
                  </div>
                ) : (
                  <div className="row">
                    {contents.map((content, index) => (
                      <Col key={content.id} md={6} lg={4} className="mb-3">
                        <Card className="h-100 content-card">
                          <Card.Body className="d-flex flex-column">
                            <div className="d-flex align-items-center mb-2">
                              <div className={`file-type-icon ${(content.contentType?.toString() || '').toLowerCase()}`}>
                                {getContentIcon(content.contentType)}
                              </div>
                              <Badge bg="secondary" className="ms-2">
                                {content.contentType}
                              </Badge>
                              {(progress[content.id]?.viewed || progress[content.id]?.downloaded) && (
                                <FaCheck className="text-success ms-auto" />
                              )}
                            </div>
                            
                            <Card.Title className="h6 mb-2">{content.title}</Card.Title>
                            
                            {content.description && (
                              <Card.Text className="text-muted small flex-grow-1">
                                {content.description.substring(0, 80)}...
                              </Card.Text>
                            )}
                            
                            <div className="mt-auto">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-muted">
                                  {content.fileSize ? 
                                    (content.fileSize > 1024 * 1024 
                                      ? `${(content.fileSize / 1024 / 1024).toFixed(1)} MB`
                                      : `${(content.fileSize / 1024).toFixed(1)} KB`
                                    ) : 'N/A'
                                  }
                                </small>
                                <small className="text-muted">#{index + 1}</small>
                              </div>
                              
                              {getContentAction(content)}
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

        {/* Content Modal */}
        <Modal show={showContentModal} onHide={() => setShowContentModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>{selectedContent?.title}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <p>{selectedContent?.description}</p>
              <div className="d-flex justify-content-center gap-2">
                {selectedContent?.contentType === 'Video' && (
                  <Button variant="primary" onClick={() => handleViewContent(selectedContent)}>
                    <FaPlay className="me-2" />
                    Watch Video
                  </Button>
                )}
                <Button variant="success" onClick={() => handleDownloadContent(selectedContent)}>
                  <FaDownload className="me-2" />
                  Download
                </Button>
              </div>
            </div>
          </Modal.Body>
        </Modal>
      </Container>
    </div>
  );
};

export default StudentContent; 