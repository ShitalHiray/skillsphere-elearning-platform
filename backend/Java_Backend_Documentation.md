# SkillSphere Java Backend - Complete Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [File Structure](#file-structure)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Authentication & Security](#authentication--security)
7. [Features & Functionality](#features--functionality)
8. [Configuration](#configuration)
9. [Dependencies](#dependencies)
10. [Setup & Deployment](#setup--deployment)

---

## 🎯 Project Overview

**SkillSphere** is a comprehensive Learning Management System (LMS) built with Spring Boot that provides:
- **User Management** with Role-Based Access Control (RBAC)
- **Course Management** for instructors
- **Quiz System** with automated grading
- **File Upload & Management** for course content
- **Enrollment System** for students
- **Progress Tracking** and analytics
- **JWT Authentication** for secure access

---

## 🛠️ Technology Stack

### Core Framework
- **Spring Boot 3.2.4** - Main application framework
- **Java 21** - Programming language
- **Spring Security** - Authentication and authorization
- **Spring Data JPA** - Database operations
- **Hibernate** - ORM framework

### Database
- **PostgreSQL** - Primary database
- **H2 Database** - Testing database

### Security
- **JWT (JSON Web Tokens)** - Stateless authentication
- **Spring Security** - Security framework
- **BCrypt** - Password hashing

### Development Tools
- **Lombok** - Reduces boilerplate code
- **Maven** - Build tool and dependency management
- **Spring Boot DevTools** - Development utilities

---

## 📁 File Structure

```
backend/
├── src/
│   └── main/
│       ├── java/com/skillsphere/backend/
│       │   ├── BackendApplication.java                 # Main application class
│       │   ├── controller/                             # REST API Controllers
│       │   │   ├── AdminController.java               # Admin operations
│       │   │   ├── AuthenticationController.java      # Login/Register
│       │   │   ├── CourseController.java              # Course management
│       │   │   ├── InstructorController.java          # Instructor operations
│       │   │   ├── MediaContentController.java        # File upload/download
│       │   │   ├── QuizController.java                # Quiz management
│       │   │   ├── StudentController.java             # Student operations
│       │   │   └── TestController.java                # Testing endpoints
│       │   ├── model/                                 # Entity classes
│       │   │   ├── Course.java                        # Course entity
│       │   │   ├── Enrollment.java                    # Enrollment entity
│       │   │   ├── MediaContent.java                  # File entity
│       │   │   ├── Quiz.java                          # Quiz entity
│       │   │   ├── QuizQuestion.java                  # Question entity
│       │   │   ├── QuizResult.java                    # Quiz result entity
│       │   │   ├── Role.java                          # Role enum
│       │   │   └── User.java                          # User entity
│       │   ├── dto/                                   # Data Transfer Objects
│       │   │   ├── AuthResponseDTO.java               # Authentication response
│       │   │   ├── CompletedCourseDTO.java            # Completed course data
│       │   │   ├── CourseRequestDTO.java              # Course creation request
│       │   │   ├── CourseResponseDTO.java             # Course response data
│       │   │   ├── CourseStatsDTO.java                # Course statistics
│       │   │   ├── EnrolledCourseDTO.java             # Enrolled course data
│       │   │   ├── LoginRequest.java                  # Login request
│       │   │   ├── MediaContentDTO.java               # File data
│       │   │   ├── QuizDTO.java                       # Quiz data
│       │   │   ├── QuizQuestionDTO.java               # Question data
│       │   │   ├── QuizResultDTO.java                 # Quiz result data
│       │   │   ├── QuizSubmissionRequest.java         # Quiz submission
│       │   │   ├── QuizSummaryDTO.java                # Quiz summary
│       │   │   ├── RegisterRequest.java               # Registration request
│       │   │   ├── StatsDTO.java                      # Statistics data
│       │   │   ├── UserDTO.java                       # User data
│       │   │   └── UserUpdateRequestDTO.java          # User update request
│       │   ├── service/                               # Business Logic Layer
│       │   │   ├── AdminService.java                  # Admin service interface
│       │   │   ├── AdminServiceImpl.java              # Admin service implementation
│       │   │   ├── CourseService.java                 # Course service interface
│       │   │   ├── CourseServiceImpl.java             # Course service implementation
│       │   │   ├── CustomUserDetailsService.java      # User details service
│       │   │   ├── EnrollmentService.java             # Enrollment service interface
│       │   │   ├── EnrollmentServiceImpl.java         # Enrollment service implementation
│       │   │   ├── FileStorageService.java            # File storage service
│       │   │   ├── MediaContentService.java           # Media service interface
│       │   │   ├── MediaContentServiceImpl.java       # Media service implementation
│       │   │   ├── QuizService.java                   # Quiz service interface
│       │   │   ├── QuizServiceImpl.java               # Quiz service implementation
│       │   │   ├── UserService.java                   # User service interface
│       │   │   └── UserServiceImpl.java               # User service implementation
│       │   ├── repository/                            # Data Access Layer
│       │   │   ├── CourseRepository.java              # Course data access
│       │   │   ├── EnrollmentRepository.java          # Enrollment data access
│       │   │   ├── MediaContentRepository.java        # Media data access
│       │   │   ├── QuizQuestionRepository.java        # Question data access
│       │   │   ├── QuizRepository.java                # Quiz data access
│       │   │   ├── QuizResultRepository.java          # Quiz result data access
│       │   │   └── UserRepository.java                # User data access
│       │   ├── config/                                # Configuration Classes
│       │   │   ├── DataInitializer.java               # Database initialization
│       │   │   ├── FileUploadConfig.java              # File upload configuration
│       │   │   ├── SecurityConfig.java                # Security configuration
│       │   │   └── WebConfig.java                     # Web configuration
│       │   ├── util/                                  # Utility Classes
│       │   │   ├── JwtFilter.java                     # JWT authentication filter
│       │   │   └── JwtUtil.java                       # JWT utility functions
│       │   └── exception/                             # Exception Handling
│       │       ├── GlobalExceptionHandler.java        # Global exception handler
│       │       ├── JwtException.java                  # JWT exceptions
│       │       └── ResourceNotFoundException.java     # Resource not found
│       └── resources/
│           ├── application.properties                 # Application configuration
│           ├── application-test.properties            # Test configuration
│           └── static/                                # Static resources
├── uploads/                                           # File upload directory
├── pom.xml                                           # Maven configuration
├── README.md                                         # Project documentation
└── database_migration.sql                            # Database schema
```

---

## 🗄️ Database Schema

### Core Entities

#### 1. User Entity
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String username;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    @Enumerated(EnumType.STRING)
    private Role role;
    
    private boolean banned = false;
}
```

#### 2. Course Entity
```java
@Entity
@Table(name = "courses")
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private Integer durationMinutes;
    
    private String coverImagePath;
    
    @ManyToOne
    @JoinColumn(name = "instructor_id", nullable = false)
    private User instructor;
}
```

#### 3. Quiz Entity
```java
@Entity
@Table(name = "quizzes")
public class Quiz {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private Integer timeLimitMinutes;
    
    private Integer passingScore;
    
    private boolean isActive = true;
    
    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;
}
```

#### 4. Enrollment Entity
```java
@Entity
@Table(name = "enrollments")
public class Enrollment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private User student;
    
    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;
    
    private LocalDateTime enrolledAt;
    
    private LocalDateTime completedAt;
    
    private boolean completed = false;
}
```

---

## 🔌 API Endpoints

### Authentication Endpoints

#### 1. User Registration
```
POST /api/auth/register
Content-Type: application/json

{
    "username": "string",
    "email": "string",
    "password": "string",
    "role": "STUDENT|INSTRUCTOR|ADMIN"
}

Response: AuthResponseDTO
```

#### 2. User Login
```
POST /api/auth/login
Content-Type: application/json

{
    "username": "string",
    "password": "string"
}

Response: AuthResponseDTO
```

### Admin Endpoints

#### 1. Dashboard Statistics
```
GET /api/admin/dashboard
Authorization: Bearer {JWT_TOKEN}

Response: Dashboard statistics
```

#### 2. User Management
```
GET /api/admin/users                    # Get all users
GET /api/admin/users/{id}               # Get user by ID
POST /api/admin/users                   # Create user
PUT /api/admin/users/{id}               # Update user
DELETE /api/admin/users/{id}            # Delete user
POST /api/admin/users/{id}/ban          # Ban user
POST /api/admin/users/{id}/unban        # Unban user
POST /api/admin/users/{id}/change-password  # Change password
```

#### 3. Course Management
```
GET /api/admin/courses                  # Get all courses
DELETE /api/admin/courses/{id}          # Delete course
```

#### 4. Quiz Management
```
GET /api/admin/quizzes                  # Get all quizzes
DELETE /api/admin/quizzes/{id}          # Delete quiz
```

### Instructor Endpoints

#### 1. Course Management
```
GET /api/instructor/courses             # Get instructor's courses
POST /api/instructor/courses            # Create course
PUT /api/instructor/courses/{id}        # Update course
DELETE /api/instructor/courses/{id}     # Delete course
GET /api/instructor/courses/{id}/stats  # Get course statistics
```

#### 2. Quiz Management
```
GET /api/instructor/quizzes             # Get instructor's quizzes
POST /api/instructor/quizzes            # Create quiz
PUT /api/instructor/quizzes/{id}        # Update quiz
DELETE /api/instructor/quizzes/{id}     # Delete quiz
GET /api/instructor/quizzes/{id}/results # Get quiz results
```

### Student Endpoints

#### 1. Course Management
```
GET /api/student/courses                # Get available courses
GET /api/student/courses/{id}           # Get course details
POST /api/student/courses/{id}/enroll   # Enroll in course
GET /api/student/enrolled-courses       # Get enrolled courses
GET /api/student/completed-courses      # Get completed courses
```

#### 2. Quiz Management
```
GET /api/student/quizzes                # Get available quizzes
GET /api/student/quizzes/{id}           # Get quiz details
POST /api/student/quizzes/{id}/submit   # Submit quiz
GET /api/student/quiz-results           # Get quiz results
```

### Media Content Endpoints

#### 1. File Upload
```
POST /api/media/upload
Content-Type: multipart/form-data

file: File
courseId: Long

Response: MediaContentDTO
```

#### 2. File Download
```
GET /api/media/download/{filename}
Authorization: Bearer {JWT_TOKEN}

Response: File download
```

#### 3. File Management
```
GET /api/media/course/{courseId}        # Get course files
DELETE /api/media/{id}                  # Delete file
```

### General Endpoints

#### 1. Course Endpoints
```
GET /api/courses                        # Get all courses
GET /api/courses/{id}                   # Get course by ID
```

#### 2. Quiz Endpoints
```
GET /api/quizzes                        # Get all quizzes
GET /api/quizzes/{id}                   # Get quiz by ID
```

#### 3. Test Endpoints
```
GET /api/test/connection                # Test database connection
GET /api/test/users                     # Test user creation
```

---

## 🔐 Authentication & Security

### JWT Implementation

#### 1. JWT Token Structure
```java
// Token contains:
{
    "sub": "username",
    "role": "USER_ROLE",
    "iat": "issued_at",
    "exp": "expiration_time"
}
```

#### 2. Security Configuration
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    // Configure security rules
    // JWT filter setup
    // CORS configuration
    // Password encoder
}
```

#### 3. JWT Filter
```java
@Component
public class JwtFilter extends OncePerRequestFilter {
    // Extract JWT from request
    // Validate token
    // Set authentication context
}
```

### Role-Based Access Control (RBAC)

#### User Roles
- **STUDENT**: Can enroll in courses, take quizzes, view progress
- **INSTRUCTOR**: Can create/manage courses and quizzes, view student progress
- **ADMIN**: Full system access, user management, analytics

#### Security Rules
- Public endpoints: `/api/auth/**`, `/api/test/**`
- Role-specific endpoints: `/api/admin/**`, `/api/instructor/**`, `/api/student/**`
- JWT required for all protected endpoints

---

## ⚡ Features & Functionality

### 1. User Management
- **User Registration**: Multi-role user creation
- **User Authentication**: JWT-based secure login
- **User Profiles**: Profile management and updates
- **Role Management**: Role-based access control
- **User Banning**: Admin can ban/unban users

### 2. Course Management
- **Course Creation**: Instructors can create courses
- **Course Updates**: Edit course details and content
- **Course Deletion**: Remove courses (with proper authorization)
- **Course Statistics**: Track enrollment and completion rates
- **Course Media**: Upload and manage course files

### 3. Quiz System
- **Quiz Creation**: Multiple choice question creation
- **Quiz Management**: Edit, activate/deactivate quizzes
- **Quiz Taking**: Students can take timed quizzes
- **Auto Grading**: Automatic scoring and pass/fail determination
- **Quiz Results**: Detailed result analysis and statistics

### 4. Enrollment System
- **Course Enrollment**: Students can enroll in courses
- **Progress Tracking**: Track course completion status
- **Completion Management**: Mark courses as completed
- **Enrollment Analytics**: View enrollment statistics

### 5. File Management
- **File Upload**: Support for various file types
- **File Storage**: Local file system storage
- **File Download**: Secure file access
- **File Organization**: Course-based file organization
- **File Deletion**: Remove uploaded files

### 6. Analytics & Reporting
- **Dashboard Statistics**: Overview of system metrics
- **Course Analytics**: Course performance metrics
- **User Analytics**: User activity and progress
- **Quiz Analytics**: Quiz performance and results

### 7. Security Features
- **JWT Authentication**: Stateless authentication
- **Password Hashing**: BCrypt password encryption
- **Role-Based Access**: Granular permission system
- **CORS Configuration**: Cross-origin resource sharing
- **Input Validation**: Request data validation

---

## ⚙️ Configuration

### Application Properties
```properties
# Server Configuration
server.port=8080

# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/skill_sphere3
spring.datasource.username=postgres
spring.datasource.password=cdac
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# JWT Configuration
jwt.secret=your-secret-key
jwt.expirationMs=604800000

# File Upload Configuration
spring.servlet.multipart.max-file-size=200MB
spring.servlet.multipart.max-request-size=200MB
media.upload.dir=C:/CDAC/merimehnat/uploads
media.base.url=/media/download/
```

### Security Configuration
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    // Configure security rules
    // Set up JWT authentication
    // Configure CORS
    // Set up password encoder
}
```

### Web Configuration
```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    // Configure CORS
    // Set up file upload handlers
    // Configure static resource handling
}
```

---

## 📦 Dependencies

### Core Dependencies
```xml
<!-- Spring Boot Starters -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>

<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>

<!-- Database -->
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
</dependency>
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
</dependency>

<!-- Utilities -->
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
</dependency>
```

---

## 🚀 Setup & Deployment

### Prerequisites
- Java 21 or higher
- Maven 3.6 or higher
- PostgreSQL 12 or higher
- Git

### Local Development Setup

#### 1. Clone Repository
```bash
git clone <repository-url>
cd backend
```

#### 2. Database Setup
```sql
-- Create PostgreSQL database
CREATE DATABASE skill_sphere3;

-- Run migration script
\i database_migration.sql
```

#### 3. Configuration
```properties
# Update application.properties
spring.datasource.url=jdbc:postgresql://localhost:5432/skill_sphere3
spring.datasource.username=your_username
spring.datasource.password=your_password
```

#### 4. Build and Run
```bash
# Build project
mvn clean install

# Run application
mvn spring-boot:run
```

### Production Deployment

#### 1. Build JAR
```bash
mvn clean package -DskipTests
```

#### 2. Run Application
```bash
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

#### 3. Environment Variables
```bash
export SPRING_PROFILES_ACTIVE=production
export DB_URL=jdbc:postgresql://your-db-host:5432/skill_sphere3
export DB_USERNAME=your_username
export DB_PASSWORD=your_password
export JWT_SECRET=your-secret-key
```

### Docker Deployment

#### 1. Create Dockerfile
```dockerfile
FROM openjdk:21-jdk-slim
COPY target/backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

#### 2. Build and Run
```bash
# Build Docker image
docker build -t skillsphere-backend .

# Run container
docker run -p 8080:8080 skillsphere-backend
```

---

## 📊 API Response Examples

### Authentication Response
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
        "id": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "role": "STUDENT"
    }
}
```

### Course Response
```json
{
    "id": 1,
    "title": "Introduction to Java Programming",
    "description": "Learn the basics of Java programming language",
    "durationMinutes": 120,
    "coverImagePath": "/uploads/course1.jpg",
    "instructor": {
        "id": 2,
        "username": "instructor1",
        "email": "instructor@example.com",
        "role": "INSTRUCTOR"
    },
    "quizCount": 3,
    "enrollmentCount": 25
}
```

### Quiz Response
```json
{
    "id": 1,
    "title": "Java Basics Quiz",
    "description": "Test your knowledge of Java fundamentals",
    "timeLimitMinutes": 30,
    "passingScore": 70,
    "isActive": true,
    "questionCount": 10,
    "course": {
        "id": 1,
        "title": "Introduction to Java Programming"
    }
}
```

---

## 🔧 Development Guidelines

### Code Structure
- **Controllers**: Handle HTTP requests and responses
- **Services**: Contain business logic
- **Repositories**: Handle data access
- **DTOs**: Data transfer objects for API communication
- **Models**: Entity classes for database mapping

### Best Practices
- Use proper exception handling
- Implement input validation
- Follow REST API conventions
- Use meaningful variable and method names
- Add comprehensive logging
- Write unit tests for services

### Testing
```bash
# Run all tests
mvn test

# Run specific test
mvn test -Dtest=CourseServiceTest

# Run with coverage
mvn jacoco:report
```

---

## 📈 Performance Considerations

### Database Optimization
- Use proper indexes on frequently queried columns
- Implement pagination for large datasets
- Use lazy loading for relationships
- Optimize queries with proper joins

### Caching Strategy
- Implement Redis for session caching
- Cache frequently accessed data
- Use Spring Cache annotations

### File Upload Optimization
- Implement chunked file uploads
- Use async processing for large files
- Implement file compression
- Use CDN for static assets

---

## 🔒 Security Best Practices

### Authentication
- Use strong JWT secrets
- Implement token refresh mechanism
- Set appropriate token expiration times
- Validate all input data

### Authorization
- Implement role-based access control
- Use method-level security annotations
- Validate user permissions for each operation
- Log security events

### Data Protection
- Encrypt sensitive data
- Use HTTPS in production
- Implement rate limiting
- Sanitize user inputs

---

## 📞 Support & Maintenance

### Monitoring
- Implement health check endpoints
- Use Spring Boot Actuator
- Monitor application metrics
- Set up error tracking

### Logging
- Use structured logging
- Implement log rotation
- Monitor error logs
- Set up alerting

### Backup Strategy
- Regular database backups
- File system backups
- Configuration backups
- Disaster recovery plan

---

## 📝 Changelog

### Version 1.0.0
- Initial release
- Basic CRUD operations
- JWT authentication
- Role-based access control
- File upload functionality
- Quiz system implementation

### Future Enhancements
- Real-time notifications
- Advanced analytics
- Mobile API support
- Microservices architecture
- Cloud deployment support

---

*This documentation provides a comprehensive overview of the SkillSphere Java Backend. For specific implementation details, refer to the source code and inline comments.*
