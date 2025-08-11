import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col, ProgressBar } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { contentAPI, courseAPI } from '../services/api';
import { FaUpload, FaVideo, FaFile, FaLink, FaSave } from 'react-icons/fa';

const UploadContent = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [contentData, setContentData] = useState({
    title: '',
    description: '',
    courseId: '',
    contentType: 'video',
    content: null,
    externalUrl: '',
    order: 1
  });

  const supportedFileTypes = {
    video: {
      label: 'Video Files',
      accept: 'video/*',
      extensions: ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm', '.mkv'],
      maxSize: '500MB'
    },
    pdf: {
      label: 'PDF Documents',
      accept: 'application/pdf',
      extensions: ['.pdf'],
      maxSize: '50MB'
    },
    image: {
      label: 'Image Files',
      accept: 'image/*',
      extensions: ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'],
      maxSize: '10MB'
    },
    document: {
      label: 'Document Files',
      accept: '.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.rtf',
      extensions: ['.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.rtf'],
      maxSize: '20MB'
    },
    audio: {
      label: 'Audio Files',
      accept: 'audio/*',
      extensions: ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'],
      maxSize: '100MB'
    },
    archive: {
      label: 'Archive Files',
      accept: '.zip,.rar,.7z,.tar,.gz',
      extensions: ['.zip', '.rar', '.7z', '.tar', '.gz'],
      maxSize: '100MB'
    },
    apk: {
      label: 'APK Files (Android Apps)',
      accept: '.apk',
      extensions: ['.apk'],
      maxSize: '200MB'
    },
    code: {
      label: 'Code Files',
      accept: '.js,.ts,.jsx,.tsx,.html,.css,.py,.java,.cpp,.c,.php,.rb,.go,.rs',
      extensions: ['.js', '.ts', '.jsx', '.tsx', '.html', '.css', '.py', '.java', '.cpp', '.c', '.php', '.rb', '.go', '.rs'],
      maxSize: '10MB'
    }
  };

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

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setContentData({
      ...contentData,
      [name]: files ? files[0] : value
    });
  };

  const validateForm = () => {
    if (!contentData.title.trim()) {
      setError('Content title is required');
      return false;
    }
    
    if (!contentData.courseId) {
      setError('Please select a course');
      return false;
    }
    
    if (contentData.contentType === 'video' && !contentData.content && !contentData.externalUrl) {
      setError('Please upload a video file or provide an external URL');
      return false;
    }
    
    if (contentData.contentType === 'file' && !contentData.content) {
      setError('Please upload a file');
      return false;
    }
    
    if (contentData.contentType === 'link' && !contentData.externalUrl) {
      setError('Please provide an external URL');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append('title', contentData.title);
      formData.append('description', contentData.description);
      formData.append('courseId', contentData.courseId);
      formData.append('contentType', contentData.contentType);
      formData.append('orderIndex', contentData.order);
      
      if (contentData.content) {
        formData.append('file', contentData.content);
      }
      
      if (contentData.externalUrl) {
        formData.append('externalUrl', contentData.externalUrl);
      }
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);
      
      // Call the actual API
      await contentAPI.uploadContent(contentData.courseId, formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setSuccess('Content uploaded successfully!');
      setContentData({
        title: '',
        description: '',
        courseId: '',
        contentType: 'video',
        content: null,
        externalUrl: '',
        order: 1
      });
      
      // Reset file input
      const fileInput = document.getElementById('content-file');
      if (fileInput) fileInput.value = '';
      
    } catch (error) {
      console.error('Error uploading content:', error);
      setError(error.response?.data?.message || 'Failed to upload content');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const getContentTypeIcon = () => {
    switch (contentData.contentType) {
      case 'video':
        return <FaVideo />;
      case 'file':
        return <FaFile />;
      case 'link':
        return <FaLink />;
      default:
        return <FaUpload />;
    }
  };

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header className="bg-light text-dark">
          <h4 className="mb-0">
            <FaUpload className="me-2" />
            Upload Course Content
          </h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          {uploadProgress > 0 && (
            <ProgressBar 
              now={uploadProgress} 
              label={`${uploadProgress}%`} 
              className="mb-3"
            />
          )}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Content Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={contentData.title}
                    onChange={handleChange}
                    placeholder="Enter content title"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Order</Form.Label>
                  <Form.Control
                    type="number"
                    name="order"
                    value={contentData.order}
                    onChange={handleChange}
                    min="1"
                    placeholder="1"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={contentData.description}
                onChange={handleChange}
                placeholder="Enter content description"
                rows="3"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Select Course</Form.Label>
              <Form.Select
                name="courseId"
                value={contentData.courseId}
                onChange={handleChange}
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

            <Form.Group className="mb-3">
              <Form.Label>Content Type</Form.Label>
              <Form.Select
                name="contentType"
                value={contentData.contentType}
                onChange={handleChange}
                required
              >
                <option value="video">🎥 Video Files (MP4, AVI, MOV, etc.)</option>
                <option value="pdf">📄 PDF Documents</option>
                <option value="image">🖼️ Image Files (JPG, PNG, GIF, etc.)</option>
                <option value="document">📝 Document Files (DOC, PPT, XLS, etc.)</option>
                <option value="audio">🎵 Audio Files (MP3, WAV, etc.)</option>
                <option value="archive">📦 Archive Files (ZIP, RAR, etc.)</option>
                <option value="apk">📱 APK Files (Android Apps)</option>
                <option value="code">💻 Code Files (JS, Python, Java, etc.)</option>
                <option value="link">🔗 External Link</option>
              </Form.Select>
            </Form.Group>

            {contentData.contentType === 'video' && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>Upload Video File</Form.Label>
                  <Form.Control
                    id="content-file"
                    type="file"
                    name="content"
                    onChange={handleChange}
                    accept="video/*"
                    className="mb-2"
                  />
                  <Form.Text className="text-muted">
                    Supported formats: MP4, AVI, MOV, WMV, FLV, WebM, MKV (Max 500MB)
                  </Form.Text>
                </Form.Group>
                
                
              </>
            )}

            {contentData.contentType === 'pdf' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload PDF Document</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept="application/pdf"
                  required
                />
                <Form.Text className="text-muted">
                  PDF files only (Max 50MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentData.contentType === 'image' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload Image File</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept="image/*"
                  required
                />
                <Form.Text className="text-muted">
                  Supported formats: JPG, PNG, GIF, BMP, WebP, SVG (Max 10MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentData.contentType === 'document' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload Document File</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept=".doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.rtf"
                  required
                />
                <Form.Text className="text-muted">
                  Supported formats: DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, RTF (Max 20MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentData.contentType === 'audio' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload Audio File</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept="audio/*"
                  required
                />
                <Form.Text className="text-muted">
                  Supported formats: MP3, WAV, OGG, M4A, AAC, FLAC (Max 100MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentData.contentType === 'archive' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload Archive File</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept=".zip,.rar,.7z,.tar,.gz"
                  required
                />
                <Form.Text className="text-muted">
                  Supported formats: ZIP, RAR, 7Z, TAR, GZ (Max 100MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentData.contentType === 'apk' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload APK File (Android App)</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept=".apk"
                  required
                />
                <Form.Text className="text-muted">
                  Android APK files only (Max 200MB)
                </Form.Text>
                <Alert variant="info" className="mt-2">
                  <strong>Note:</strong> APK files will be available for download to enrolled students. 
                  Make sure you have the rights to distribute this application.
                </Alert>
              </Form.Group>
            )}

            {contentData.contentType === 'code' && (
              <Form.Group className="mb-3">
                <Form.Label>Upload Code File</Form.Label>
                <Form.Control
                  id="content-file"
                  type="file"
                  name="content"
                  onChange={handleChange}
                  accept=".js,.ts,.jsx,.tsx,.html,.css,.py,.java,.cpp,.c,.php,.rb,.go,.rs"
                  required
                />
                <Form.Text className="text-muted">
                  Supported formats: JS, TS, JSX, TSX, HTML, CSS, Python, Java, C++, C, PHP, Ruby, Go, Rust (Max 10MB)
                </Form.Text>
              </Form.Group>
            )}

            {contentData.contentType === 'link' && (
              <Form.Group className="mb-3">
                <Form.Label>External URL</Form.Label>
                <Form.Control
                  type="url"
                  name="externalUrl"
                  value={contentData.externalUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/resource"
                  required
                />
                <Form.Text className="text-muted">
                  Link to external resource, article, or website
                </Form.Text>
              </Form.Group>
            )}

            <div className="d-grid">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="mb-3"
              >
                {loading ? 'Uploading...' : (
                  <>
                    {getContentTypeIcon()} 
                    <span className="ms-2">Upload Content</span>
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

export default UploadContent; 