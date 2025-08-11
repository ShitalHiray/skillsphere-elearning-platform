# SkillSphere Backend

A comprehensive Spring Boot backend application for an e-learning platform that supports course management, quiz creation, student enrollment, and media content upload.

## 🚀 Features

- **User Management**: Registration, authentication, and role-based access control (Admin, Instructor, Student)
- **Course Management**: Create, update, delete, and manage courses
- **Quiz System**: Create quizzes with multiple-choice questions, take quizzes, and view results
- **Student Enrollment**: Students can enroll in courses and access course content
- **Media Content**: Upload and manage course materials (videos, PDFs, images)
- **JWT Authentication**: Secure API access with JSON Web Tokens
- **Role-based Authorization**: Different endpoints for different user roles

## 🛠️ Technology Stack

- **Java 21**
- **Spring Boot 3.5.4**
- **Spring Security** with JWT
- **Spring Data JPA**
- **PostgreSQL** Database
- **Lombok** for boilerplate reduction
- **Maven** for dependency management

## 📋 Prerequisites

- Java 21 or higher
- PostgreSQL 12 or higher
- Maven 3.6 or higher

## 🚀 Quick Start

### 1. Database Setup

Create a PostgreSQL database named `skill_sphere2` and update the database credentials in `application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/skill_sphere2
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 2. Build and Run

```bash
# Clone the repository
git clone <repository-url>
cd backend

# Build the project
./mvnw clean compile

# Run the application
./mvnw spring-boot:run
```

The application will start on `http://localhost:8080`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "message": "Login successful",
  "role": "STUDENT",
  "email": "john@example.com",
  "username": "john_doe"
}
```

### Instructor Endpoints

All instructor endpoints require `INSTRUCTOR` role and JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

#### Course Management

**Create Course**
```http
POST /api/instructor/courses
{
  "title": "Java Programming",
  "description": "Learn Java from basics to advanced"
}
```

**Get Instructor's Courses**
```http
GET /api/instructor/courses
```

**Update Course**
```http
PUT /api/instructor/courses/{courseId}
{
  "title": "Updated Java Programming",
  "description": "Updated description"
}
```

**Delete Course**
```http
DELETE /api/instructor/courses/{courseId}
```

#### Quiz Management

**Create Quiz**
```http
POST /api/instructor/quizzes/course/{courseId}
{
  "title": "Java Basics Quiz",
  "description": "Test your Java knowledge",
  "timeLimitMinutes": 30,
  "startTime": "2024-01-01T10:00:00",
  "endTime": "2024-01-01T11:00:00",
  "questions": [
    {
      "question": "What is Java?",
      "optionA": "A programming language",
      "optionB": "A coffee brand",
      "optionC": "An operating system",
      "optionD": "A database",
      "correctOption": "A"
    }
  ]
}
```

**Get Quizzes by Course**
```http
GET /api/instructor/quizzes/course/{courseId}
```

**Get All Instructor Quizzes**
```http
GET /api/instructor/quizzes
```

#### Media Content Management

**Upload Media**
```http
POST /api/instructor/media/upload/{courseId}
Content-Type: multipart/form-data

file: <file>
```

**Get Course Media**
```http
GET /api/instructor/media/course/{courseId}
```

**Download Media**
```http
GET /api/instructor/media/download/{mediaId}
```

**Delete Media**
```http
DELETE /api/instructor/media/delete/{mediaId}
```

### Student Endpoints

All student endpoints require `STUDENT` role and JWT token in Authorization header.

#### Course Enrollment

**Get Available Courses**
```http
GET /api/student/courses
```

**Enroll in Course**
```http
POST /api/student/courses/{courseId}/enroll
```

**Get Enrolled Courses**
```http
GET /api/student/enrolled-courses
```

#### Quiz Taking

**Get Available Quizzes**
```http
GET /api/student/quizzes
```

**Get Quiz Details**
```http
GET /api/student/quizzes/{quizId}
```

**Submit Quiz**
```http
POST /api/student/quizzes/{quizId}/submit
{
  "answers": [
    {
      "questionId": 1,
      "selectedOption": "A"
    },
    {
      "questionId": 2,
      "selectedOption": "B"
    }
  ]
}
```

**Get Quiz Results**
```http
GET /api/student/quiz-results
```

### Admin Endpoints

All admin endpoints require `ADMIN` role and JWT token in Authorization header.

#### User Management

**Get All Users**
```http
GET /api/admin/users
```

**Delete User**
```http
DELETE /api/admin/users/{id}
```

#### Platform Statistics

**Get Platform Stats**
```http
GET /api/admin/stats
```

**Get All Courses**
```http
GET /api/admin/courses
```

**Get All Quizzes**
```http
GET /api/admin/quizzes
```

## 🔐 Security

- JWT-based authentication
- Role-based authorization (ADMIN, INSTRUCTOR, STUDENT)
- Password encryption using BCrypt
- CORS configuration for frontend integration

## 📁 Project Structure

```
src/main/java/com/skillsphere/backend/
├── config/                 # Configuration classes
│   ├── SecurityConfig.java
│   └── FileUploadConfig.java
├── controller/             # REST controllers
│   ├── AuthenticationController.java
│   ├── CourseController.java
│   ├── QuizController.java
│   ├── MediaContentController.java
│   ├── StudentController.java
│   └── AdminController.java
├── dto/                   # Data Transfer Objects
│   ├── AuthResponseDTO.java
│   ├── CourseRequestDTO.java
│   ├── CourseResponseDTO.java
│   ├── QuizDTO.java
│   ├── QuizResultDTO.java
│   └── QuizSubmissionRequest.java
├── exception/             # Exception handling
│   ├── GlobalExceptionHandler.java
│   ├── JwtException.java
│   └── ResourceNotFoundException.java
├── model/                 # Entity classes
│   ├── User.java
│   ├── Course.java
│   ├── Quiz.java
│   ├── QuizQuestion.java
│   ├── QuizResult.java
│   ├── Enrollment.java
│   ├── MediaContent.java
│   └── Role.java
├── repository/            # Data access layer
│   ├── UserRepository.java
│   ├── CourseRepository.java
│   ├── QuizRepository.java
│   ├── QuizResultRepository.java
│   ├── EnrollmentRepository.java
│   └── MediaContentRepository.java
├── service/               # Business logic
│   ├── UserService.java
│   ├── CourseService.java
│   ├── QuizService.java
│   ├── EnrollmentService.java
│   ├── MediaContentService.java
│   └── AdminService.java
└── util/                  # Utility classes
    ├── JwtUtil.java
    └── JwtFilter.java
```

## 🔧 Configuration

### Application Properties

Key configuration options in `application.properties`:

```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/skill_sphere2
spring.datasource.username=postgres
spring.datasource.password=cdac

# JWT
jwt.secret=your-secret-key
jwt.expirationMs=86400000

# File Upload
spring.servlet.multipart.max-file-size=200MB
spring.servlet.multipart.max-request-size=200MB
media.upload.dir=C:/CDAC/merimehnat/uploads
```

## 🧪 Testing

Run tests with:
```bash
./mvnw test
```

## 📝 Notes

- Default role for new users is `STUDENT`
- File uploads are stored in the configured directory
- JWT tokens expire after 24 hours
- All endpoints return appropriate HTTP status codes
- Comprehensive error handling with meaningful error messages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License. 