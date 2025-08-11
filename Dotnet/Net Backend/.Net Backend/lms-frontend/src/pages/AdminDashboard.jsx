import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Nav, Tab, Modal, Form, Table, ProgressBar } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { adminAPI } from '../services/api';
import { 
  FaUsers, FaBook, FaQuestionCircle, FaChartLine, FaEdit, FaTrash, FaEye, 
  FaUserGraduate, FaChalkboardTeacher, FaCrown, FaPlus, FaTrophy, 
  FaGraduationCap, FaChartBar, FaUserCheck, FaSearch, FaFilter, 
  FaDownload, FaUpload, FaCog, FaBell, FaHome, FaSignOutAlt,
  FaUserPlus, FaUserEdit, FaUserTimes, FaCheckCircle, FaTimesCircle,
  FaCalendarAlt, FaClock, FaStar, FaMoneyBillWave, FaGlobe
} from 'react-icons/fa';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  // Debug function to log tab changes
  const handleTabChange = (key) => {
    console.log('Tab changed to:', key);
    setActiveTab(key);
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Data states
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalInstructors: 0,
    totalAdmins: 0,
    totalCourses: 0,
    totalQuizzes: 0,
    totalEnrollments: 0,
    totalQuizAttempts: 0,
    activeUsers: 0,
    publishedCourses: 0,
    completedEnrollments: 0,
    totalRevenue: 0
  });
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showUserDetailsModal, setShowUserDetailsModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] = useState(null);
  const [selectedCourseDetails, setSelectedCourseDetails] = useState(null);
  const [selectedQuizDetails, setSelectedQuizDetails] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [modalMode, setModalMode] = useState('create');
  
  // Form states
  const [userForm, setUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'Learner',
    isActive: true
  });

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: 0,
    isPublished: false,
    instructorId: ''
  });

  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    timeLimitMinutes: 30,
    isActive: true,
    courseId: '',
    questions: []
  });

  const [questionForm, setQuestionForm] = useState({
    text: '',
    points: 1,
    options: [
      { text: '', isCorrect: false, orderIndex: 0 },
      { text: '', isCorrect: false, orderIndex: 1 },
      { text: '', isCorrect: false, orderIndex: 2 },
      { text: '', isCorrect: false, orderIndex: 3 }
    ]
  });
  
  // Search and filter states
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectAllUsers, setSelectAllUsers] = useState(false);
  
  // Loading states
  const [submittingUser, setSubmittingUser] = useState(false);
  const [submittingCourse, setSubmittingCourse] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  useEffect(() => {
    console.log('AdminDashboard mounted, user:', user);
    console.log('Current activeTab:', activeTab);
    if (user && (user.role === 'Admin' || user.role === 2)) {
      console.log('User is admin, fetching dashboard data...');
      fetchDashboardData();
    } else {
      console.log('User is not admin or not logged in');
      setError('Access denied. Admin privileges required.');
    }
  }, [user]);

  // Debug effect to log tab changes
  useEffect(() => {
    console.log('Active tab changed to:', activeTab);
  }, [activeTab]);

  // Clear success/error messages after 5 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('🔄 Fetching admin dashboard data...');
      console.log('Current user:', user);
      
      // Fetch all data in parallel using API service
      const [statsRes, usersRes, coursesRes, quizzesRes] = await Promise.allSettled([
        adminAPI.getDashboardStats(),
        adminAPI.getAllUsers(),
        adminAPI.getAllCourses(),
        adminAPI.getAllQuizzes()
      ]);

      // Handle stats
      if (statsRes.status === 'fulfilled') {
        console.log('Stats received:', statsRes.value.data);
        setStats(statsRes.value.data);
      } else {
        console.error('Failed to fetch stats:', statsRes.reason);
        setError('Failed to load dashboard statistics');
      }

      // Handle users
      if (usersRes.status === 'fulfilled') {
        console.log('Users received:', usersRes.value.data);
        setUsers(usersRes.value.data || []);
      } else {
        console.error('Failed to fetch users:', usersRes.reason);
        setError('Failed to load user data');
      }

      // Handle courses
      if (coursesRes.status === 'fulfilled') {
        console.log('Courses received:', coursesRes.value.data);
        setCourses(coursesRes.value.data || []);
      } else {
        console.error('Failed to fetch courses:', coursesRes.reason);
        setError('Failed to load course data');
      }

      // Handle quizzes
      if (quizzesRes.status === 'fulfilled') {
        console.log('Quizzes received:', quizzesRes.value.data);
        setQuizzes(quizzesRes.value.data || []);
      } else {
        console.error('Failed to fetch quizzes:', quizzesRes.reason);
        setError('Failed to load quiz data');
      }
      
      // Generate recent activities
      generateRecentActivities();
      
    } catch (error) {
      console.error('Error in fetchDashboardData:', error);
      setError('Failed to load dashboard data: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const generateRecentActivities = () => {
    const activities = [
      { type: 'user', message: 'New learner registered', time: '2 minutes ago', icon: FaUserPlus },
      { type: 'course', message: 'New course created by instructor', time: '15 minutes ago', icon: FaBook },
      { type: 'quiz', message: 'Quiz completed by learner', time: '1 hour ago', icon: FaQuestionCircle },
      { type: 'enrollment', message: 'New course enrollment', time: '2 hours ago', icon: FaUserCheck }
    ];
    setRecentActivities(activities);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await adminAPI.deleteUser(userId);
        setUsers(users.filter(u => u.id !== userId));
        setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
        setSuccess('User deleted successfully');
      } catch (error) {
        console.error('Error deleting user:', error);
        setError('Failed to delete user');
      }
    }
  };

  const handleEditUser = (user) => {
    setEditingItem(user);
    setModalMode('edit');
    setUserForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: '', // Don't show password in edit mode
      role: user.role === 'Student' ? 'Learner' : user.role,
      isActive: user.isActive
    });
    setError('');
    setShowUserModal(true);
  };

  const handleCreateUser = () => {
    setEditingItem(null);
    setModalMode('create');
    setUserForm({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: 'Learner',
      isActive: true
    });
    setError('');
    setShowUserModal(true);
  };

  const getRoleIcon = (role) => {
    const displayRole = role === 'Student' ? 'Learner' : role;
    switch (displayRole) {
      case 'Admin': return <FaCrown className="text-warning" />;
      case 'Instructor': return <FaChalkboardTeacher className="text-primary" />;
      case 'Learner': return <FaUserGraduate className="text-success" />;
      default: return <FaUsers className="text-muted" />;
    }
  };

  const getRoleBadge = (role) => {
    const displayRole = role === 'Student' ? 'Learner' : role;
    const variants = {
      'Admin': 'warning',
      'Instructor': 'primary',
      'Learner': 'success'
    };
    return <Badge bg={variants[displayRole] || 'secondary'}>{displayRole}</Badge>;
  };

  // Filter and search functions
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.firstName.toLowerCase().includes(userSearch.toLowerCase()) ||
                         user.lastName.toLowerCase().includes(userSearch.toLowerCase()) ||
                         user.email.toLowerCase().includes(userSearch.toLowerCase());
    
    const matchesRole = userRoleFilter === 'all' || 
                       (userRoleFilter === 'Learner' && user.role === 'Student') ||
                       (userRoleFilter === user.role);
    
    const matchesStatus = userStatusFilter === 'all' || 
                         (userStatusFilter === 'active' && user.isActive) ||
                         (userStatusFilter === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Bulk actions
  const handleSelectAllUsers = (checked) => {
    setSelectAllUsers(checked);
    if (checked) {
      setSelectedUsers(filteredUsers.map(user => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectUser = (userId, checked) => {
    if (checked) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    }
  };

  const handleBulkDeleteUsers = async () => {
    if (selectedUsers.length === 0) {
      setError('Please select users to delete');
      return;
    }
    
    if (window.confirm(`Are you sure you want to delete ${selectedUsers.length} users?`)) {
      try {
        await Promise.all(selectedUsers.map(id => adminAPI.deleteUser(id)));
        setUsers(users.filter(u => !selectedUsers.includes(u.id)));
        setSelectedUsers([]);
        setSelectAllUsers(false);
        setSuccess(`${selectedUsers.length} users deleted successfully`);
      } catch (error) {
        console.error('Error deleting users:', error);
        setError('Failed to delete some users');
      }
    }
  };

  const handleBulkActivateUsers = async () => {
    if (selectedUsers.length === 0) {
      setError('Please select users to activate');
      return;
    }
    
    try {
      await Promise.all(selectedUsers.map(id => 
        adminAPI.updateUser(id, { isActive: true })
      ));
      setUsers(users.map(u => 
        selectedUsers.includes(u.id) ? { ...u, isActive: true } : u
      ));
      setSelectedUsers([]);
      setSelectAllUsers(false);
      setSuccess(`${selectedUsers.length} users activated successfully`);
    } catch (error) {
      console.error('Error activating users:', error);
      setError('Failed to activate some users');
    }
  };

  const handleBulkDeactivateUsers = async () => {
    if (selectedUsers.length === 0) {
      setError('Please select users to deactivate');
      return;
    }
    
    try {
      await Promise.all(selectedUsers.map(id => 
        adminAPI.updateUser(id, { isActive: false })
      ));
      setUsers(users.map(u => 
        selectedUsers.includes(u.id) ? { ...u, isActive: false } : u
      ));
      setSelectedUsers([]);
      setSelectAllUsers(false);
      setSuccess(`${selectedUsers.length} users deactivated successfully`);
    } catch (error) {
      console.error('Error deactivating users:', error);
      setError('Failed to deactivate some users');
    }
  };

  const handleViewUserDetails = (user) => {
    setSelectedUserDetails(user);
    setShowUserDetailsModal(true);
  };

  // Form handlers
  const handleUserFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleUserSubmit = async () => {
    if (!validateUserForm()) return;
    
    try {
      setSubmittingUser(true);
      if (modalMode === 'create') {
        await adminAPI.createUser(userForm);
        setSuccess('User created successfully');
      } else {
        const { password, ...updateData } = userForm;
        await adminAPI.updateUser(editingItem.id, updateData);
        setSuccess('User updated successfully');
      }
      setShowUserModal(false);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error saving user:', error);
      setError('Failed to save user');
    } finally {
      setSubmittingUser(false);
    }
  };

  // Validation functions
  const validateUserForm = () => {
    if (!userForm.firstName.trim() || !userForm.lastName.trim() || !userForm.email.trim()) {
      setError('All fields are required');
      return false;
    }
    if (!userForm.email.includes('@')) {
      setError('Please enter a valid email address');
      return false;
    }
    if (modalMode === 'create' && !userForm.password.trim()) {
      setError('Password is required for new users');
      return false;
    }
    if (modalMode === 'create' && userForm.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    return true;
  };

  // Course Management Functions
  const handleCreateCourse = () => {
    setEditingItem(null);
    setModalMode('create');
    setCourseForm({
      title: '',
      description: '',
      price: 0,
      isPublished: false,
      instructorId: ''
    });
    setError('');
    setShowCourseModal(true);
  };

  const handleEditCourse = (course) => {
    setEditingItem(course);
    setModalMode('edit');
    setCourseForm({
      title: course.title,
      description: course.description,
      price: course.price,
      isPublished: course.isPublished,
      instructorId: course.instructorId
    });
    setError('');
    setShowCourseModal(true);
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await adminAPI.deleteCourse(courseId);
        setCourses(courses.filter(c => c.id !== courseId));
        setSuccess('Course deleted successfully');
      } catch (error) {
        console.error('Error deleting course:', error);
        setError('Failed to delete course');
      }
    }
  };

  const handleCourseFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCourseForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCourseSubmit = async () => {
    if (!courseForm.title.trim() || !courseForm.description.trim()) {
      setError('Title and description are required');
      return;
    }
    
    try {
      setSubmittingCourse(true);
      if (modalMode === 'create') {
        await adminAPI.createCourse(courseForm);
        setSuccess('Course created successfully');
      } else {
        await adminAPI.updateCourse(editingItem.id, courseForm);
        setSuccess('Course updated successfully');
      }
      setShowCourseModal(false);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error saving course:', error);
      setError('Failed to save course');
    } finally {
      setSubmittingCourse(false);
    }
  };

  // Quiz Management Functions
  const handleCreateQuiz = () => {
    setEditingItem(null);
    setModalMode('create');
    setQuizForm({
      title: '',
      description: '',
      timeLimitMinutes: 30,
      isActive: true,
      courseId: ''
    });
    setError('');
    setShowQuizModal(true);
  };

  const handleEditQuiz = (quiz) => {
    setEditingItem(quiz);
    setModalMode('edit');
    setQuizForm({
      title: quiz.title,
      description: quiz.description,
      timeLimitMinutes: quiz.timeLimitMinutes,
      isActive: quiz.isActive,
      courseId: quiz.courseId
    });
    setError('');
    setShowQuizModal(true);
  };

  const handleDeleteQuiz = async (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        await adminAPI.deleteQuiz(quizId);
        setQuizzes(quizzes.filter(q => q.id !== quizId));
        setSuccess('Quiz deleted successfully');
      } catch (error) {
        console.error('Error deleting quiz:', error);
        setError('Failed to delete quiz');
      }
    }
  };

  const handleQuizFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setQuizForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Question Management Functions
  const handleAddQuestion = () => {
    if (!questionForm.text.trim()) {
      setError('Question text is required');
      return;
    }

    const hasCorrectOption = questionForm.options.some(option => option.isCorrect);
    if (!hasCorrectOption) {
      setError('At least one option must be marked as correct');
      return;
    }

    const hasValidOptions = questionForm.options.every(option => option.text.trim() !== '');
    if (!hasValidOptions) {
      setError('All options must have text');
      return;
    }

    const newQuestion = {
      ...questionForm,
      id: Date.now() // Temporary ID for frontend
    };

    setQuizForm(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));

    // Reset question form
    setQuestionForm({
      text: '',
      points: 1,
      options: [
        { text: '', isCorrect: false, orderIndex: 0 },
        { text: '', isCorrect: false, orderIndex: 1 },
        { text: '', isCorrect: false, orderIndex: 2 },
        { text: '', isCorrect: false, orderIndex: 3 }
      ]
    });

    setSuccess('Question added successfully');
  };

  const handleRemoveQuestion = (questionIndex) => {
    setQuizForm(prev => ({
      ...prev,
      questions: prev.questions.filter((_, index) => index !== questionIndex)
    }));
    setSuccess('Question removed successfully');
  };

  const handleQuestionFormChange = (e) => {
    const { name, value } = e.target;
    setQuestionForm(prev => ({
      ...prev,
      [name]: name === 'points' ? parseInt(value) : value
    }));
  };

  const handleOptionChange = (optionIndex, field, value) => {
    setQuestionForm(prev => ({
      ...prev,
      options: prev.options.map((option, index) => 
        index === optionIndex 
          ? { ...option, [field]: field === 'isCorrect' ? value : value }
          : field === 'isCorrect' && value 
            ? { ...option, isCorrect: false } // Only one correct answer
            : option
      )
    }));
  };

  const handleQuizSubmit = async () => {
    if (!quizForm.title.trim() || !quizForm.description.trim()) {
      setError('Title and description are required');
      return;
    }

    if (quizForm.questions.length === 0) {
      setError('At least one question is required');
      return;
    }
    
    try {
      setSubmittingQuiz(true);
      if (modalMode === 'create') {
        await adminAPI.createQuiz(quizForm);
        setSuccess('Quiz created successfully');
      } else {
        await adminAPI.updateQuiz(editingItem.id, quizForm);
        setSuccess('Quiz updated successfully');
      }
      setShowQuizModal(false);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error saving quiz:', error);
      setError('Failed to save quiz');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const canEditQuiz = () => {
    return user && (user.role === 'Admin' || user.role === 'Instructor');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  console.log('AdminDashboard rendering, loading:', loading, 'activeTab:', activeTab, 'user:', user);

  if (loading) {
    return (
      <div className="admin-dashboard">
        <Container className="py-5">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading admin dashboard...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Professional Header */}
      <div className="admin-header">
        <Container fluid>
          <Row className="align-items-center">
            <Col>
              <div className="d-flex align-items-center">
                <FaCrown className="admin-logo me-3" />
                <div>
                  <h1 className="admin-title mb-0">Admin Dashboard</h1>
                  <p className="admin-subtitle mb-0">Welcome back, {user?.firstName} {user?.lastName}</p>
                </div>
              </div>
            </Col>
            <Col xs="auto">
              <div className="d-flex align-items-center gap-3">
                
              
                
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <Container fluid className="admin-content">
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col lg={2} md={4} sm={6} className="mb-3">
            <Card className="stats-card primary">
              <Card.Body className="text-center">
                <div className="stats-icon">
                  <FaUsers />
                </div>
                <div className="stats-number">{stats.totalUsers}</div>
                <div className="stats-label">Total Users</div>
                <small className="opacity-75">+{stats.activeUsers} Active</small>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={2} md={4} sm={6} className="mb-3">
            <Card className="stats-card success">
              <Card.Body className="text-center">
                <div className="stats-icon">
                  <FaUserGraduate />
                </div>
                <div className="stats-number">{stats.totalStudents}</div>
                <div className="stats-label">Learners</div>
                <small className="opacity-75">{stats.completedEnrollments} Completed</small>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={2} md={4} sm={6} className="mb-3">
            <Card className="stats-card info">
              <Card.Body className="text-center">
                <div className="stats-icon">
                  <FaChalkboardTeacher />
                </div>
                <div className="stats-number">{stats.totalInstructors}</div>
                <div className="stats-label">Instructors</div>
                <small className="opacity-75">{stats.publishedCourses} Courses</small>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={2} md={4} sm={6} className="mb-3">
            <Card className="stats-card warning">
              <Card.Body className="text-center">
                <div className="stats-icon">
                  <FaBook />
                </div>
                <div className="stats-number">{stats.totalCourses}</div>
                <div className="stats-label">Courses</div>
                <small className="opacity-75">{stats.publishedCourses} Published</small>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={2} md={4} sm={6} className="mb-3">
            <Card className="stats-card danger">
              <Card.Body className="text-center">
                <div className="stats-icon">
                  <FaQuestionCircle />
                </div>
                <div className="stats-number">{stats.totalQuizzes}</div>
                <div className="stats-label">Quizzes</div>
                <small className="opacity-75">{stats.totalQuizAttempts} Attempts</small>
              </Card.Body>
            </Card>
          </Col>
          
        </Row>

        {/* Main Content Tabs */}
        <Card className="admin-main-card">
          <Card.Header className="admin-tab-header">
            <Nav variant="tabs" activeKey={activeTab} onSelect={handleTabChange}>
              <Nav.Item>
                <Nav.Link 
                  eventKey="overview" 
                  onClick={() => console.log('Overview tab clicked')}
                >
                  <FaChartBar className="me-2" />
                  Overview
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link 
                  eventKey="users" 
                  onClick={() => console.log('Users tab clicked')}
                >
                  <FaUsers className="me-2" />
                  User Management
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link 
                  eventKey="courses" 
                  onClick={() => console.log('Courses tab clicked')}
                >
                  <FaBook className="me-2" />
                  Course Management
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link 
                  eventKey="quizzes" 
                  onClick={() => console.log('Quizzes tab clicked')}
                >
                  <FaQuestionCircle className="me-2" />
                  Quiz Management
                </Nav.Link>
              </Nav.Item>
              
            </Nav>
          </Card.Header>
          <Card.Body className="admin-tab-content">
            <Tab.Container activeKey={activeTab}>
              <Tab.Content>
              
              {/* Overview Tab */}
              <Tab.Pane eventKey="overview">
                <Row>
                  <Col lg={8}>
                    
                    
                    
                    <hr className="my-4" />
                    
                    <h5 className="mb-3">Platform Overview</h5>
                    <Row>
                      <Col md={6}>
                        <Card className="border-primary">
                          <Card.Body>
                            <h6 className="text-primary">User Distribution</h6>
                            <div className="progress-item">
                              <div className="d-flex justify-content-between mb-2">
                                <span>Learners</span>
                                <span className="text-success">{stats.totalStudents}</span>
                              </div>
                              <ProgressBar 
                                variant="success" 
                                now={(stats.totalStudents / stats.totalUsers) * 100} 
                                className="mb-3"
                              />
                            </div>
                            
                            <div className="progress-item">
                              <div className="d-flex justify-content-between mb-2">
                                <span>Instructors</span>
                                <span className="text-info">{stats.totalInstructors}</span>
                              </div>
                              <ProgressBar 
                                variant="info" 
                                now={(stats.totalInstructors / stats.totalUsers) * 100} 
                                className="mb-3"
                              />
                            </div>
                            
                            <div className="progress-item">
                              <div className="d-flex justify-content-between mb-2">
                                <span>Admins</span>
                                <span className="text-warning">{stats.totalAdmins}</span>
                              </div>
                              <ProgressBar 
                                variant="warning" 
                                now={(stats.totalAdmins / stats.totalUsers) * 100} 
                                className="mb-3"
                              />
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={6}>
                        <Card className="border-success">
                          <Card.Body>
                            <h6 className="text-success">Course Analytics</h6>
                            <div className="progress-item">
                              <div className="d-flex justify-content-between mb-2">
                                <span>Total Courses</span>
                                <span className="text-warning">{stats.totalCourses}</span>
                              </div>
                              <ProgressBar 
                                variant="warning" 
                                now={(stats.totalCourses / Math.max(stats.totalInstructors, 1)) * 20} 
                                className="mb-3"
                              />
                            </div>
                            
                            <div className="progress-item">
                              <div className="d-flex justify-content-between mb-2">
                                <span>Published</span>
                                <span className="text-success">{stats.publishedCourses}</span>
                              </div>
                              <ProgressBar 
                                variant="success" 
                                now={(stats.publishedCourses / stats.totalCourses) * 100} 
                                className="mb-3"
                              />
                            </div>
                            
                            <div className="progress-item">
                              <div className="d-flex justify-content-between mb-2">
                                <span>Total Enrollments</span>
                                <span className="text-info">{stats.totalEnrollments}</span>
                              </div>
                              <ProgressBar 
                                variant="info" 
                                now={Math.min((stats.totalEnrollments / (stats.totalCourses * 10)) * 100, 100)} 
                                className="mb-3"
                              />
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </Col>
                  <Col lg={4}>
                    <h5 className="mb-3">Quick Actions</h5>
                    <div className="quick-actions">
                      <Button variant="outline-primary" className="w-100 mb-2" onClick={() => setActiveTab('users')}>
                        <FaUsers className="me-2" />
                        Manage Users
                      </Button>
                      <Button variant="outline-success" className="w-100 mb-2" onClick={() => setActiveTab('courses')}>
                        <FaBook className="me-2" />
                        View All Courses
                      </Button>
                      <Button variant="outline-warning" className="w-100 mb-2" onClick={() => setActiveTab('quizzes')}>
                        <FaQuestionCircle className="me-2" />
                        View All Quizzes
                      </Button>
                      
                    </div>
                    
                    <hr className="my-4" />
                    
                    <h6 className="mb-3">System Health</h6>
                    <div className="system-health">
                      <div className="health-item">
                        <div className="d-flex justify-content-between">
                          <span>Active Users</span>
                          <span className="text-success">{stats.activeUsers}</span>
                        </div>
                        <ProgressBar variant="success" now={(stats.activeUsers / stats.totalUsers) * 100} />
                      </div>
                      
                      <div className="health-item">
                        <div className="d-flex justify-content-between">
                          <span>Published Courses</span>
                          <span className="text-warning">{stats.publishedCourses}</span>
                        </div>
                        <ProgressBar variant="warning" now={(stats.publishedCourses / stats.totalCourses) * 100} />
                      </div>
                      
                      <div className="health-item">
                        <div className="d-flex justify-content-between">
                          <span>Completed Enrollments</span>
                          <span className="text-info">{stats.completedEnrollments}</span>
                        </div>
                        <ProgressBar variant="info" now={stats.totalEnrollments > 0 ? (stats.completedEnrollments / stats.totalEnrollments) * 100 : 0} />
                      </div>
                    </div>
                  </Col>
                </Row>
              </Tab.Pane>

              {/* Users Tab */}
              <Tab.Pane eventKey="users">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="mb-0">User Management</h5>
                  <div className="d-flex gap-2">
                    <Button variant="success" size="sm" onClick={handleCreateUser}>
                      <FaUserPlus className="me-2" />
                      Add User
                    </Button>
                    
                    <Button variant="outline-info" size="sm" onClick={fetchDashboardData}>
                      <FaCog className="me-2" />
                      Refresh
                    </Button>
                  </div>
                </div>
                
                {/* User Statistics Summary */}
                <Row className="mb-4">
                  <Col md={3}>
                    <Card className="border-success text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-success mb-1">{stats.totalStudents}</h6>
                        <small className="text-muted">Total Learners</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-info text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-info mb-1">{stats.totalInstructors}</h6>
                        <small className="text-muted">Total Instructors</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-warning text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-warning mb-1">{stats.totalAdmins}</h6>
                        <small className="text-muted">Total Admins</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-primary text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-primary mb-1">{stats.activeUsers}</h6>
                        <small className="text-muted">Active Users</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {/* Search and Filter Controls */}
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="search-box">
                      <FaSearch className="search-icon" />
                      <Form.Control
                        type="text"
                        placeholder="Search users..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="search-input"
                      />
                    </div>
                  </Col>
                  <Col md={3}>
                    <Form.Select
                      value={userRoleFilter}
                      onChange={(e) => setUserRoleFilter(e.target.value)}
                    >
                      <option value="all">All Roles</option>
                      <option value="Learner">Learners</option>
                      <option value="Instructor">Instructors</option>
                      <option value="Admin">Admins</option>
                    </Form.Select>
                  </Col>
                  <Col md={3}>
                    <Form.Select
                      value={userStatusFilter}
                      onChange={(e) => setUserStatusFilter(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Badge bg="info" className="p-2 w-100 text-center">
                      {filteredUsers.length} of {users.length} users
                    </Badge>
                  </Col>
                </Row>

                {/* Bulk Actions */}
                {selectedUsers.length > 0 && (
                  <Row className="mb-3">
                    <Col>
                      <Card className="border-warning">
                        <Card.Body className="py-2">
                          <div className="d-flex align-items-center justify-content-between">
                            <span className="text-warning">
                              <strong>{selectedUsers.length} users selected</strong>
                            </span>
                            <div className="btn-group btn-group-sm">
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={handleBulkActivateUsers}
                              >
                                <FaCheckCircle className="me-1" />
                                Activate
                              </Button>
                              <Button 
                                variant="outline-warning" 
                                size="sm"
                                onClick={handleBulkDeactivateUsers}
                              >
                                <FaTimesCircle className="me-1" />
                                Deactivate
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={handleBulkDeleteUsers}
                              >
                                <FaTrash className="me-1" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                )}

                {/* Users Table */}
                <div className="table-responsive">
                  <Table className="table-hover">
                    <thead>
                      <tr>
                        <th>
                          <Form.Check
                            type="checkbox"
                            checked={selectAllUsers}
                            onChange={(e) => handleSelectAllUsers(e.target.checked)}
                          />
                        </th>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="text-center py-5">
                            <div className="empty-state">
                              <FaUsers className="empty-icon mb-3" />
                              <h6>No users found</h6>
                              <p className="text-muted">Try adjusting your search or filter settings.</p>
                              <Button variant="outline-primary" size="sm" onClick={handleCreateUser}>
                                <FaUserPlus className="me-2" />
                                Add First User
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map(user => (
                          <tr key={user.id}>
                            <td>
                              <Form.Check
                                type="checkbox"
                                checked={selectedUsers.includes(user.id)}
                                onChange={(e) => handleSelectUser(user.id, e.target.checked)}
                              />
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                {getRoleIcon(user.role)}
                                <div className="ms-2">
                                  <strong>{user.firstName} {user.lastName}</strong>
                                  <br />
                                  <small className="text-muted">ID: {user.id}</small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                {user.email}
                                <br />
                                <small className="text-muted">
                                  {user.role === 'Student' ? 'Learner' : user.role}
                                </small>
                              </div>
                            </td>
                            <td>{getRoleBadge(user.role)}</td>
                            <td>
                              <Badge bg={user.isActive ? 'success' : 'danger'}>
                                {user.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td>
                              <div>
                                {new Date(user.createdAt).toLocaleDateString()}
                                <br />
                                <small className="text-muted">
                                  {Math.floor((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24))} days ago
                                </small>
                              </div>
                            </td>
                            <td>
                              <div className="btn-group btn-group-sm">
                                <Button 
                                  variant="outline-primary" 
                                  size="sm"
                                  onClick={() => handleViewUserDetails(user)}
                                  title="View Details"
                                >
                                  <FaEye />
                                </Button>
                                <Button 
                                  variant="outline-warning" 
                                  size="sm"
                                  onClick={() => handleEditUser(user)}
                                  title="Edit User"
                                >
                                  <FaEdit />
                                </Button>
                                <Button 
                                  variant="outline-danger" 
                                  size="sm"
                                  onClick={() => handleDeleteUser(user.id)}
                                  title="Delete User"
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </Tab.Pane>

              {/* Courses Tab */}
              <Tab.Pane eventKey="courses">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="mb-0">Course Management</h5>
                  <div className="d-flex gap-2">
                    <Button 
                      variant="success" 
                      size="sm"
                      onClick={() => {
                        console.log('Add Course button clicked');
                        handleCreateCourse();
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <FaPlus className="me-2" />
                      Add Course
                    </Button>
                    
                     
                    <Button 
                      variant="outline-info" 
                      size="sm" 
                      onClick={() => {
                        console.log('Refresh courses button clicked');
                        fetchDashboardData();
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <FaCog className="me-2" />
                      Refresh
                    </Button>
                  </div>
                </div>

                {/* Course Statistics Summary */}
                <Row className="mb-4">
                  <Col md={3}>
                    <Card className="border-primary text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-primary mb-1">{stats.totalCourses}</h6>
                        <small className="text-muted">Total Courses</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-success text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-success mb-1">{stats.publishedCourses}</h6>
                        <small className="text-muted">Published</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-info text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-info mb-1">{stats.totalEnrollments}</h6>
                        <small className="text-muted">Total Enrollments</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-warning text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-warning mb-1">{stats.completedEnrollments}</h6>
                        <small className="text-muted">Completed</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {/* Courses Table */}
                <div className="table-responsive">
                  <Table className="table-hover">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Instructor</th>
                        <th>Status</th>
                        <th>Enrollments</th>
                        <th>Content</th>
                        <th>Price</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-5">
                            <div className="empty-state">
                              <FaBook className="empty-icon mb-3" />
                              <h6>No courses found</h6>
                              <p className="text-muted">No courses have been created yet.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        courses.map(course => (
                          <tr key={course.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="course-avatar me-3">
                                  {course.imageUrl ? (
                                    <img 
                                      src={course.imageUrl} 
                                      alt={course.title}
                                      className="rounded"
                                      style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                    />
                                  ) : (
                                    <div className="bg-light text-dark rounded d-flex align-items-center justify-content-center" 
                                         style={{ width: '40px', height: '40px' }}>
                                      <FaBook />
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <strong>{course.title}</strong>
                                  <br />
                                  <small className="text-muted">{course.description?.substring(0, 50)}...</small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                <strong>{course.instructor?.firstName} {course.instructor?.lastName}</strong>
                                <br />
                                <small className="text-muted">{course.instructor?.email}</small>
                              </div>
                            </td>
                            <td>
                              <Badge bg={course.isPublished ? 'success' : 'warning'}>
                                {course.isPublished ? 'Published' : 'Draft'}
                              </Badge>
                            </td>
                            <td>
                              <div className="text-center">
                                <strong>{course.enrollmentCount || 0}</strong>
                                <br />
                                <small className="text-muted">enrolled</small>
                              </div>
                            </td>
                            <td>
                              <div className="text-center">
                                <strong>{course.contentCount || 0}</strong>
                                <br />
                                <small className="text-muted">items</small>
                              </div>
                            </td>
                            <td>
                              <strong>₹{course.price || 0}</strong>
                            </td>
                            <td>
                              <div>
                                {new Date(course.createdAt).toLocaleDateString()}
                                <br />
                                <small className="text-muted">
                                  {Math.floor((new Date() - new Date(course.createdAt)) / (1000 * 60 * 60 * 24))} days ago
                                </small>
                              </div>
                            </td>
                            <td>
                              <div className="btn-group btn-group-sm">
                                <Button 
                                  variant="outline-primary" 
                                  size="sm"
                                  title="View Details"
                                  onClick={() => {
                                    console.log('View course details clicked');
                                    setSelectedCourseDetails(course);
                                    // TODO: Implement course details modal
                                    setSuccess('Course details view coming soon!');
                                  }}
                                  style={{ cursor: 'pointer' }}
                                >
                                  <FaEye />
                                </Button>
                                <Button 
                                  variant="outline-warning" 
                                  size="sm"
                                  title="Edit Course"
                                  onClick={() => {
                                    console.log('Edit course clicked');
                                    handleEditCourse(course);
                                  }}
                                  style={{ cursor: 'pointer' }}
                                >
                                  <FaEdit />
                                </Button>
                                <Button 
                                  variant="outline-danger" 
                                  size="sm"
                                  title="Delete Course"
                                  onClick={() => {
                                    console.log('Delete course clicked');
                                    handleDeleteCourse(course.id);
                                  }}
                                  style={{ cursor: 'pointer' }}
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </Tab.Pane>

              {/* Quizzes Tab */}
              <Tab.Pane eventKey="quizzes">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="mb-0">Quiz Management</h5>
                  <div className="d-flex gap-2">
                    
                    
                    <Button 
                      variant="outline-info" 
                      size="sm" 
                      onClick={() => {
                        console.log('Refresh quizzes button clicked');
                        fetchDashboardData();
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <FaCog className="me-2" />
                      Refresh
                    </Button>
                  </div>
                </div>

                {/* Quiz Statistics Summary */}
                <Row className="mb-4">
                  <Col md={3}>
                    <Card className="border-primary text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-primary mb-1">{stats.totalQuizzes}</h6>
                        <small className="text-muted">Total Quizzes</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-success text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-success mb-1">{quizzes.filter(q => q.isActive).length}</h6>
                        <small className="text-muted">Active</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-info text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-info mb-1">{stats.totalQuizAttempts}</h6>
                        <small className="text-muted">Total Attempts</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="border-warning text-center">
                      <Card.Body className="py-3">
                        <h6 className="text-warning mb-1">
                          {quizzes.length > 0 ? Math.round(quizzes.reduce((acc, quiz) => acc + (quiz.questionCount || 0), 0) / quizzes.length) : 0}
                        </h6>
                        <small className="text-muted">Avg Questions</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {/* Quizzes Table */}
                <div className="table-responsive">
                  <Table className="table-hover">
                    <thead>
                      <tr>
                        <th>Quiz</th>
                        <th>Course</th>
                        <th>Status</th>
                        <th>Questions</th>
                        <th>Attempts</th>
                        <th>Time Limit</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quizzes.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-5">
                            <div className="empty-state">
                              <FaQuestionCircle className="empty-icon mb-3" />
                              <h6>No quizzes found</h6>
                              <p className="text-muted">No quizzes have been created yet.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        quizzes.map(quiz => (
                          <tr key={quiz.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="quiz-avatar me-3">
                                  <div className="bg-warning text-white rounded d-flex align-items-center justify-content-center" 
                                       style={{ width: '40px', height: '40px' }}>
                                    <FaQuestionCircle />
                                  </div>
                                </div>
                                <div>
                                  <strong>{quiz.title}</strong>
                                  <br />
                                  <small className="text-muted">{quiz.description?.substring(0, 50)}...</small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                <strong>{quiz.course?.title}</strong>
                                <br />
                                <small className="text-muted">Course ID: {quiz.courseId}</small>
                              </div>
                            </td>
                            <td>
                              <Badge bg={quiz.isActive ? 'success' : 'secondary'}>
                                {quiz.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td>
                              <div className="text-center">
                                <strong>{quiz.questionCount || 0}</strong>
                                <br />
                                <small className="text-muted">questions</small>
                              </div>
                            </td>
                            <td>
                              <div className="text-center">
                                <strong>{quiz.attemptCount || 0}</strong>
                                <br />
                                <small className="text-muted">attempts</small>
                              </div>
                            </td>
                            <td>
                              <div>
                                <strong>{quiz.timeLimitMinutes || 0} min</strong>
                                {quiz.startTime && quiz.endTime && (
                                  <>
                                    <br />
                                    <small className="text-muted">
                                      {new Date(quiz.startTime).toLocaleDateString()} - {new Date(quiz.endTime).toLocaleDateString()}
                                    </small>
                                  </>
                                )}
                              </div>
                            </td>
                            <td>
                              <div>
                                {new Date(quiz.createdAt).toLocaleDateString()}
                                <br />
                                <small className="text-muted">
                                  {Math.floor((new Date() - new Date(quiz.createdAt)) / (1000 * 60 * 60 * 24))} days ago
                                </small>
                              </div>
                            </td>
                            <td>
                              <div className="btn-group btn-group-sm">
                                
                                {canEditQuiz() && (
                                  <>
                                    
                                    <Button 
                                      variant="outline-danger" 
                                      size="sm"
                                      title="Delete Quiz"
                                      onClick={() => {
                                        console.log('Delete quiz clicked');
                                        handleDeleteQuiz(quiz.id);
                                      }}
                                      style={{ cursor: 'pointer' }}
                                    >
                                      <FaTrash />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </Tab.Pane>

              {/* Analytics Tab */}
              <Tab.Pane eventKey="analytics">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  
                  <div className="d-flex gap-2">
                   
                    <Button variant="outline-info" size="sm" onClick={fetchDashboardData}>
                      <FaCog className="me-2" />
                      Refresh
                    </Button>
                  </div>
                </div>

                <Row>
                  <Col lg={6}>
                    <Card className="mb-4">
                      <Card.Header>
                        <h6 className="mb-0">User Growth</h6>
                      </Card.Header>
                      <Card.Body>
                        <div className="text-center py-4">
                          <FaUsers className="mb-3" style={{ fontSize: '3rem', color: 'var(--primary-color)' }} />
                          <h5>User Growth Analytics</h5>
                          <p className="text-muted">User growth data will be displayed here with charts.</p>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col lg={6}>
                    <Card className="mb-4">
                      <Card.Header>
                        <h6 className="mb-0">Course Performance</h6>
                      </Card.Header>
                      <Card.Body>
                        <div className="text-center py-4">
                          <FaBook className="mb-3" style={{ fontSize: '3rem', color: 'var(--success-color)' }} />
                          <h5>Course Performance Analytics</h5>
                          <p className="text-muted">Course performance metrics will be displayed here.</p>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                <Row>
                  <Col lg={6}>
                    <Card className="mb-4">
                      <Card.Header>
                        <h6 className="mb-0">Quiz Analytics</h6>
                      </Card.Header>
                      <Card.Body>
                        <div className="text-center py-4">
                          <FaQuestionCircle className="mb-3" style={{ fontSize: '3rem', color: 'var(--warning-color)' }} />
                          <h5>Quiz Performance Analytics</h5>
                          <p className="text-muted">Quiz performance and completion rates will be shown here.</p>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col lg={6}>
                    <Card className="mb-4">
                      <Card.Header>
                        <h6 className="mb-0">Revenue Analytics</h6>
                      </Card.Header>
                      <Card.Body>
                        <div className="text-center py-4">
                          <FaMoneyBillWave className="mb-3" style={{ fontSize: '3rem', color: 'var(--info-color)' }} />
                          <h5>Revenue Analytics</h5>
                          <p className="text-muted">Revenue and financial metrics will be displayed here.</p>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Tab.Pane>
              </Tab.Content>
            </Tab.Container>
          </Card.Body>
        </Card>
      </Container>

      {/* User Modal */}
      <Modal show={showUserModal} onHide={() => setShowUserModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalMode === 'create' ? (
              <>
                <FaUserPlus className="me-2" />
                Create New User
              </>
            ) : (
              <>
                <FaUserEdit className="me-2" />
                Edit User
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="firstName"
                    value={userForm.firstName}
                    onChange={handleUserFormChange}
                    placeholder="Enter first name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="lastName"
                    value={userForm.lastName}
                    onChange={handleUserFormChange}
                    placeholder="Enter last name"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control 
                type="email" 
                name="email"
                value={userForm.email}
                onChange={handleUserFormChange}
                placeholder="Enter email"
              />
            </Form.Group>
            {modalMode === 'create' && (
              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control 
                  type="password" 
                  name="password"
                  value={userForm.password}
                  onChange={handleUserFormChange}
                  placeholder="Enter password"
                />
                <Form.Text className="text-muted">
                  Password must be at least 6 characters long
                </Form.Text>
              </Form.Group>
            )}
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select 
                name="role"
                value={userForm.role}
                onChange={handleUserFormChange}
              >
                <option value="Learner">Learner</option>
                <option value="Instructor">Instructor</option>
                <option value="Admin">Admin</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check 
                type="checkbox" 
                name="isActive"
                checked={userForm.isActive}
                onChange={handleUserFormChange}
                label="Active Account"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUserModal(false)} disabled={submittingUser}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUserSubmit} disabled={submittingUser}>
            {submittingUser ? (
              <>
                <div className="spinner-border spinner-border-sm me-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                Saving...
              </>
            ) : (
              modalMode === 'create' ? 'Create User' : 'Update User'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* User Details Modal */}
      <Modal show={showUserDetailsModal} onHide={() => setShowUserDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaEye className="me-2" />
            User Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUserDetails && (
            <Row>
              <Col md={6}>
                <h6>Personal Information</h6>
                <p><strong>Name:</strong> {selectedUserDetails.firstName} {selectedUserDetails.lastName}</p>
                <p><strong>Email:</strong> {selectedUserDetails.email}</p>
                <p><strong>Role:</strong> {getRoleBadge(selectedUserDetails.role)}</p>
                <p><strong>Status:</strong> 
                  <Badge bg={selectedUserDetails.isActive ? 'success' : 'danger'} className="ms-2">
                    {selectedUserDetails.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </p>
                <p><strong>Joined:</strong> {new Date(selectedUserDetails.createdAt).toLocaleDateString()}</p>
              </Col>
              <Col md={6}>
                <h6>Account Statistics</h6>
                <div className="text-center">
                  <div className="mb-3">
                    <h4 className="text-primary">0</h4>
                    <p className="text-muted mb-0">Courses Enrolled</p>
                  </div>
                  <div className="mb-3">
                    <h4 className="text-success">0</h4>
                    <p className="text-muted mb-0">Courses Completed</p>
                  </div>
                  <div className="mb-3">
                    <h4 className="text-warning">0</h4>
                    <p className="text-muted mb-0">Quizzes Taken</p>
                  </div>
                  <div>
                    <h4 className="text-info">0%</h4>
                    <p className="text-muted mb-0">Average Score</p>
                  </div>
                </div>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUserDetailsModal(false)}>
            Close
          </Button>
          <Button 
            variant="warning" 
            onClick={() => {
              setShowUserDetailsModal(false);
              handleEditUser(selectedUserDetails);
            }}
          >
            <FaUserEdit className="me-2" />
            Edit User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Course Modal */}
      <Modal show={showCourseModal} onHide={() => setShowCourseModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalMode === 'create' ? (
              <>
                <FaPlus className="me-2" />
                Create New Course
              </>
            ) : (
              <>
                <FaEdit className="me-2" />
                Edit Course
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Course Title</Form.Label>
              <Form.Control 
                type="text" 
                name="title"
                value={courseForm.title}
                onChange={handleCourseFormChange}
                placeholder="Enter course title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                name="description"
                value={courseForm.description}
                onChange={handleCourseFormChange}
                placeholder="Enter course description"
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="price"
                    value={courseForm.price}
                    onChange={handleCourseFormChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Instructor ID</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="instructorId"
                    value={courseForm.instructorId}
                    onChange={handleCourseFormChange}
                    placeholder="Enter instructor ID"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Check 
                type="checkbox" 
                name="isPublished"
                checked={courseForm.isPublished}
                onChange={handleCourseFormChange}
                label="Published Course"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCourseModal(false)} disabled={submittingCourse}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCourseSubmit} disabled={submittingCourse}>
            {submittingCourse ? (
              <>
                <div className="spinner-border spinner-border-sm me-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                Saving...
              </>
            ) : (
              modalMode === 'create' ? 'Create Course' : 'Update Course'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Quiz Modal */}
      <Modal show={showQuizModal} onHide={() => setShowQuizModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalMode === 'create' ? (
              <>
                <FaPlus className="me-2" />
                Create New Quiz
              </>
            ) : (
              <>
                <FaEdit className="me-2" />
                Edit Quiz
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Row>
            <Col md={6}>
              <h6>Quiz Details</h6>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Quiz Title</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="title"
                    value={quizForm.title}
                    onChange={handleQuizFormChange}
                    placeholder="Enter quiz title"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={3}
                    name="description"
                    value={quizForm.description}
                    onChange={handleQuizFormChange}
                    placeholder="Enter quiz description"
                  />
                </Form.Group>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Time Limit (minutes)</Form.Label>
                      <Form.Control 
                        type="number" 
                        name="timeLimitMinutes"
                        value={quizForm.timeLimitMinutes}
                        onChange={handleQuizFormChange}
                        placeholder="30"
                        min="1"
                        max="180"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Course ID</Form.Label>
                      <Form.Control 
                        type="number" 
                        name="courseId"
                        value={quizForm.courseId}
                        onChange={handleQuizFormChange}
                        placeholder="Enter course ID"
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Check 
                    type="checkbox" 
                    name="isActive"
                    checked={quizForm.isActive}
                    onChange={handleQuizFormChange}
                    label="Active Quiz"
                  />
                </Form.Group>
              </Form>
            </Col>
            
            <Col md={6}>
              <h6>Add Questions</h6>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Question Text</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={2}
                    name="text"
                    value={questionForm.text}
                    onChange={handleQuestionFormChange}
                    placeholder="Enter question text"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Points</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="points"
                    value={questionForm.points}
                    onChange={handleQuestionFormChange}
                    min="1"
                    max="10"
                  />
                </Form.Group>
                
                <h6>Options</h6>
                {questionForm.options.map((option, index) => (
                  <div key={index} className="mb-2">
                    <Row>
                      <Col md={8}>
                        <Form.Control 
                          type="text"
                          value={option.text}
                          onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                          placeholder={`Option ${index + 1}`}
                        />
                      </Col>
                      <Col md={4}>
                        <Form.Check 
                          type="radio"
                          name="correctOption"
                          checked={option.isCorrect}
                          onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                          label="Correct"
                        />
                      </Col>
                    </Row>
                  </div>
                ))}
                
                <Button 
                  variant="success" 
                  size="sm" 
                  onClick={handleAddQuestion}
                  className="mt-2"
                >
                  <FaPlus className="me-2" />
                  Add Question
                </Button>
              </Form>
            </Col>
          </Row>
          
          {/* Questions List */}
          {quizForm.questions.length > 0 && (
            <div className="mt-4">
              <h6>Questions ({quizForm.questions.length})</h6>
              {quizForm.questions.map((question, index) => (
                <Card key={index} className="mb-3">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6>Question {index + 1}: {question.text}</h6>
                        <p className="text-muted">Points: {question.points}</p>
                        <div className="ms-3">
                          {question.options.map((option, optIndex) => (
                            <div key={optIndex} className="mb-1">
                              <small className={option.isCorrect ? 'text-success fw-bold' : 'text-muted'}>
                                {String.fromCharCode(65 + optIndex)}. {option.text}
                                {option.isCorrect && ' ✓'}
                              </small>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleRemoveQuestion(index)}
                      >
                        <FaTrash />
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowQuizModal(false)} disabled={submittingQuiz}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleQuizSubmit} disabled={submittingQuiz}>
            {submittingQuiz ? (
              <>
                <div className="spinner-border spinner-border-sm me-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                Saving...
              </>
            ) : (
              modalMode === 'create' ? 'Create Quiz' : 'Update Quiz'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminDashboard;