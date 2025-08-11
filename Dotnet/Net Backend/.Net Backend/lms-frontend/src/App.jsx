import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import NavigationBar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import InstructorDashboard from './pages/InstructorDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import CreateCourse from './pages/CreateCourse.jsx';
import CreateQuiz from './pages/CreateQuiz.jsx';
import UploadContent from './pages/UploadContent.jsx';
import ManageContent from './pages/ManageContent.jsx';
import ManageCourses from './pages/ManageCourses.jsx';
import ManageQuizzes from './pages/ManageQuizzes.jsx';
import MyEnrollments from './pages/MyEnrollments.jsx';
import QuizPage from './pages/QuizPage.jsx';
import MyQuizzes from './pages/MyQuizzes.jsx';
import Profile from './pages/Profile.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import StudentContent from './pages/StudentContent.jsx';
import QuizResults from './pages/QuizResults.jsx';
import EnhancedUIDemo from './pages/EnhancedUIDemo.jsx';

function OldCourseRedirect() {
  const { id } = useParams();
  return <Navigate to={`/courses/${id}`} replace />;
}

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <NavigationBar />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          {/* Redirect old course route to new courses route */}
          <Route path="/course/:id" element={<OldCourseRedirect />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/ui-demo" element={<EnhancedUIDemo />} />

          {/* Protected Profile Route - All Authenticated Users */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute allowedRoles={['Student', 'Instructor', 'Admin']}>
                <Profile />
              </ProtectedRoute>
            } 
          />

                      {/* Protected Learner Routes */}
            <Route 
              path="/student/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['Student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            {/* Redirect old learner dashboard route */}
            <Route 
              path="/learner/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['Student']}>
                  <Navigate to="/student/dashboard" replace />
                </ProtectedRoute>
              }
            />
          <Route 
            path="/my-enrollments" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <MyEnrollments />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-quizzes" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <MyQuizzes />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/quiz/:id" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <QuizPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/quiz/:id/results" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <QuizResults />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/content/:courseId" 
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <StudentContent />
              </ProtectedRoute>
            } 
          />

          {/* Protected Instructor Routes */}
          <Route 
            path="/instructor/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <InstructorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/create-course" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <CreateCourse />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/create-quiz" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <CreateQuiz />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/upload-content" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <UploadContent />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/manage-content" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <ManageContent />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/manage-courses" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <ManageCourses />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/manage-quizzes" 
            element={
              <ProtectedRoute allowedRoles={['Instructor']}>
                <ManageQuizzes />
              </ProtectedRoute>
            } 
          />

          {/* Protected Admin Routes */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/courses" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/stats" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App; 