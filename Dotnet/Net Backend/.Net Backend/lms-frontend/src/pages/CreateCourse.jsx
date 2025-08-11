import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { courseAPI } from '../services/api';
import { FaPlus, FaImage, FaYoutube, FaSave, FaEye } from 'react-icons/fa';

const CreateCourse = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [coverImagePreview, setCoverImagePreview] = useState(null);
  
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    price: 0,
    category: '',
    level: 'Beginner',
    duration: '',
    coverImage: null,
    youtubeIntroUrl: '',
    requirements: '',
    learningOutcomes: '',
    isPublished: true,
    // New fields for enhanced content support
    contentTypes: [],
    maxFileSize: '500MB',
    allowDownloads: true,
    certificateOnCompletion: true
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'coverImage' && files) {
      const file = files[0];
      setCourseData({
        ...courseData,
        coverImage: file
      });
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => setCoverImagePreview(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setCourseData({
        ...courseData,
        [name]: value
      });
    }
  };

  const validateForm = () => {
    if (!courseData.title.trim()) {
      setError('Course title is required');
      return false;
    }
    
    if (!courseData.description.trim()) {
      setError('Course description is required');
      return false;
    }
    
    if (courseData.price < 0) {
      setError('Price cannot be negative');
      return false;
    }
    
    if (courseData.youtubeIntroUrl && !isValidYouTubeUrl(courseData.youtubeIntroUrl)) {
      setError('Please enter a valid YouTube URL');
      return false;
    }
    
    return true;
  };

  const isValidYouTubeUrl = (url) => {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    return youtubeRegex.test(url);
  };

  const extractYouTubeVideoId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('title', courseData.title.trim());
      formData.append('description', courseData.description.trim());
      formData.append('price', courseData.price);
      formData.append('category', courseData.category?.trim() || '');
      formData.append('level', courseData.level);
      formData.append('duration', courseData.duration?.trim() || '');
      formData.append('youtubeIntroUrl', courseData.youtubeIntroUrl?.trim() || '');
      formData.append('requirements', courseData.requirements?.trim() || '');
      formData.append('learningOutcomes', courseData.learningOutcomes?.trim() || '');
      formData.append('isPublished', courseData.isPublished);
      
      if (courseData.coverImage) {
        formData.append('coverImage', courseData.coverImage);
      }
      
      console.log('Creating course with data:', {
        title: courseData.title,
        description: courseData.description,
        price: courseData.price,
        isPublished: courseData.isPublished
      });
      
      let response;
      try {
        // Try FormData first
        response = await courseAPI.createCourse(formData);
        console.log('Course creation response (FormData):', response);
      } catch (formDataError) {
        console.log('FormData failed, trying JSON endpoint:', formDataError);
        
        // If FormData fails, try JSON endpoint (without image)
        const jsonData = {
          title: courseData.title.trim(),
          description: courseData.description.trim(),
          price: courseData.price,
          category: courseData.category?.trim() || '',
          level: courseData.level,
          duration: courseData.duration?.trim() || '',
          youtubeIntroUrl: courseData.youtubeIntroUrl?.trim() || '',
          requirements: courseData.requirements?.trim() || '',
          learningOutcomes: courseData.learningOutcomes?.trim() || '',
          isPublished: courseData.isPublished
        };
        
        response = await courseAPI.createCourseJson(jsonData);
        console.log('Course creation response (JSON):', response);
      }
      
      setSuccess('Course created successfully! Redirecting to course management...');
      
      // Redirect to course management after successful creation
      setTimeout(() => {
        navigate('/manage-courses');
      }, 2000);
      
      // Reset form
      setCourseData({
        title: '',
        description: '',
        price: 0,
        category: '',
        level: 'Beginner',
        duration: '',
        coverImage: null,
        youtubeIntroUrl: '',
        requirements: '',
        learningOutcomes: '',
        isPublished: true,
        contentTypes: [],
        maxFileSize: '500MB',
        allowDownloads: true,
        certificateOnCompletion: true
      });
      setCoverImagePreview(null);
      
      // Reset file input
      const fileInput = document.getElementById('cover-image');
      if (fileInput) fileInput.value = '';
      
    } catch (error) {
      console.error('Error creating course:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.details || error.message || 'Failed to create course';
      setError('Failed to create course: ' + errorMessage);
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
            Create New Course
          </h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Course Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={courseData.title}
                    onChange={handleChange}
                    placeholder="Enter course title"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Price (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    value={courseData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                  <Form.Text className="text-muted">
                    Set to 0 for free courses
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                name="description"
                value={courseData.description}
                onChange={handleChange}
                placeholder="Enter course description"
                rows="4"
                required
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    name="category"
                    value={courseData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Programming">Programming</option>
                    <option value="Design">Design</option>
                    <option value="Business">Business</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Music">Music</option>
                    <option value="Photography">Photography</option>
                    <option value="Health">Health & Fitness</option>
                    <option value="Language">Language</option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Level</Form.Label>
                  <Form.Select
                    name="level"
                    value={courseData.level}
                    onChange={handleChange}
                    required
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Duration</Form.Label>
                  <Form.Control
                    type="text"
                    name="duration"
                    value={courseData.duration}
                    onChange={handleChange}
                    placeholder="e.g., 5 hours, 30 minutes"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>YouTube Introduction Video</Form.Label>
                  <Form.Control
                    type="url"
                    name="youtubeIntroUrl"
                    value={courseData.youtubeIntroUrl}
                    onChange={handleChange}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                  <Form.Text className="text-muted">
                    Optional: Add a YouTube video as course introduction
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            {coverImagePreview && (
              <Row className="mb-3">
                <Col>
                  <Form.Label>Cover Image Preview</Form.Label>
                  <div className="border rounded p-2">
                    <img 
                      src={coverImagePreview} 
                      alt="Cover preview" 
                      className="img-fluid" 
                      style={{ maxHeight: '200px' }}
                    />
                  </div>
                </Col>
              </Row>
            )}

            {courseData.youtubeIntroUrl && extractYouTubeVideoId(courseData.youtubeIntroUrl) && (
              <Row className="mb-3">
                <Col>
                  <Form.Label>YouTube Video Preview</Form.Label>
                  <div className="border rounded p-2">
                    <iframe
                      width="100%"
                      height="315"
                      src={`https://www.youtube.com/embed/${extractYouTubeVideoId(courseData.youtubeIntroUrl)}`}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </Col>
              </Row>
            )}

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Content Types Supported</Form.Label>
                  <div className="border rounded p-3">
                    <Form.Check
                      type="checkbox"
                      label="📹 Video Files (MP4, AVI, MOV, WebM)"
                      checked={courseData.contentTypes.includes('video')}
                      onChange={(e) => {
                        const types = e.target.checked 
                          ? [...courseData.contentTypes, 'video']
                          : courseData.contentTypes.filter(t => t !== 'video');
                        setCourseData({ ...courseData, contentTypes: types });
                      }}
                    />
                    <Form.Check
                      type="checkbox"
                      label="📄 PDF Documents"
                      checked={courseData.contentTypes.includes('pdf')}
                      onChange={(e) => {
                        const types = e.target.checked 
                          ? [...courseData.contentTypes, 'pdf']
                          : courseData.contentTypes.filter(t => t !== 'pdf');
                        setCourseData({ ...courseData, contentTypes: types });
                      }}
                    />
                    <Form.Check
                      type="checkbox"
                      label="📱 APK Files (Android Apps)"
                      checked={courseData.contentTypes.includes('apk')}
                      onChange={(e) => {
                        const types = e.target.checked 
                          ? [...courseData.contentTypes, 'apk']
                          : courseData.contentTypes.filter(t => t !== 'apk');
                        setCourseData({ ...courseData, contentTypes: types });
                      }}
                    />
                    <Form.Check
                      type="checkbox"
                      label="🔗 External Links (YouTube, etc.)"
                      checked={courseData.contentTypes.includes('link')}
                      onChange={(e) => {
                        const types = e.target.checked 
                          ? [...courseData.contentTypes, 'link']
                          : courseData.contentTypes.filter(t => t !== 'link');
                        setCourseData({ ...courseData, contentTypes: types });
                      }}
                    />
                    <Form.Check
                      type="checkbox"
                      label="📦 Archive Files (ZIP, RAR)"
                      checked={courseData.contentTypes.includes('archive')}
                      onChange={(e) => {
                        const types = e.target.checked 
                          ? [...courseData.contentTypes, 'archive']
                          : courseData.contentTypes.filter(t => t !== 'archive');
                        setCourseData({ ...courseData, contentTypes: types });
                      }}
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course Settings</Form.Label>
                  <div className="border rounded p-3">
                    <Form.Check
                      type="checkbox"
                      label="Allow content downloads"
                      checked={courseData.allowDownloads}
                      onChange={(e) => setCourseData({ ...courseData, allowDownloads: e.target.checked })}
                    />
                    <Form.Check
                      type="checkbox"
                      label="Issue certificate on completion"
                      checked={courseData.certificateOnCompletion}
                      onChange={(e) => setCourseData({ ...courseData, certificateOnCompletion: e.target.checked })}
                    />
                    <Form.Group className="mt-3">
                      <Form.Label>Maximum file size</Form.Label>
                      <Form.Select
                        value={courseData.maxFileSize}
                        onChange={(e) => setCourseData({ ...courseData, maxFileSize: e.target.value })}
                      >
                        <option value="50MB">50MB</option>
                        <option value="100MB">100MB</option>
                        <option value="500MB">500MB</option>
                        <option value="1GB">1GB</option>
                      </Form.Select>
                    </Form.Group>
                  </div>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Requirements</Form.Label>
              <Form.Control
                as="textarea"
                name="requirements"
                value={courseData.requirements}
                onChange={handleChange}
                placeholder="What students need to know before taking this course"
                rows="3"
              />
              <Form.Text className="text-muted">
                List any prerequisites or requirements for this course
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Learning Outcomes</Form.Label>
              <Form.Control
                as="textarea"
                name="learningOutcomes"
                value={courseData.learningOutcomes}
                onChange={handleChange}
                placeholder="What students will learn from this course"
                rows="3"
              />
              <Form.Text className="text-muted">
                Describe what students will be able to do after completing this course
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                name="isPublished"
                checked={courseData.isPublished}
                onChange={(e) => setCourseData({
                  ...courseData,
                  isPublished: e.target.checked
                })}
                label="Publish course (uncheck to save as draft)"
              />
              <Form.Text className="text-muted">
                Published courses will be visible to all students. Uncheck to save as a draft.
              </Form.Text>
            </Form.Group>

            <div className="d-flex gap-2">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
              >
                {loading ? 'Creating Course...' : (
                  <>
                    <FaSave className="me-2" />
                    Create Course
                  </>
                )}
              </Button>
              
              <Button
                type="button"
                variant="outline-secondary"
                onClick={() => navigate('/instructor/dashboard')}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default CreateCourse; 