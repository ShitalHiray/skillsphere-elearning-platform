package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.QuizDTO;
import com.skillsphere.backend.dto.QuizResultDTO;
import com.skillsphere.backend.dto.QuizSubmissionRequest;
import com.skillsphere.backend.dto.MediaContentDTO;
import com.skillsphere.backend.dto.EnrolledCourseDTO;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.service.CourseService;
import com.skillsphere.backend.service.EnrollmentService;
import com.skillsphere.backend.service.QuizService;
import com.skillsphere.backend.service.UserService;
import com.skillsphere.backend.service.MediaContentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.ArrayList;
import java.util.stream.Collectors;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Enrollment;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.repository.EnrollmentRepository;
import com.skillsphere.backend.repository.QuizResultRepository;

import java.util.Map;
import java.util.HashMap;


@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final CourseService courseService;
    private final EnrollmentService enrollmentService;
    private final QuizService quizService;
    private final UserService userService;
    private final MediaContentService mediaContentService;
    private final EnrollmentRepository enrollmentRepository;
    private final QuizResultRepository quizResultRepository;

    // Get all available courses for enrollment
    @GetMapping("/courses")
    public ResponseEntity<List<CourseResponseDTO>> getAvailableCourses() {
        List<CourseResponseDTO> courses = courseService.getAllAvailableCourses();
        return ResponseEntity.ok(courses);
    }

    // Enroll in a course
    @PostMapping("/courses/{courseId}/enroll")
    public ResponseEntity<String> enrollInCourse(
            @PathVariable Long courseId,
            Authentication auth) {
        
        System.out.println("=== STUDENT CONTROLLER - ENROLL IN COURSE ===");
        System.out.println("Course ID: " + courseId);
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            enrollmentService.enrollStudentInCourse(student.getId(), courseId);
            System.out.println("Enrollment successful");
            System.out.println("=== STUDENT CONTROLLER - ENROLL IN COURSE COMPLETE ===");
            
            return ResponseEntity.ok("Successfully enrolled in course");
        } catch (Exception e) {
            System.err.println("Enrollment failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to enroll in course: " + e.getMessage());
        }
    }

    // Unenroll from a course
    @DeleteMapping("/courses/{courseId}/unenroll")
    public ResponseEntity<String> unenrollFromCourse(
            @PathVariable Long courseId,
            Authentication auth) {
        
        System.out.println("=== STUDENT CONTROLLER - UNENROLL FROM COURSE ===");
        System.out.println("Course ID: " + courseId);
        System.out.println("User: " + auth.getName());
        
        User student = userService.getUserByEmail(auth.getName());
        System.out.println("Student found: " + student.getUsername());
        
        enrollmentService.unenrollStudentFromCourse(student.getId(), courseId);
        System.out.println("Unenrollment successful");
        System.out.println("=== STUDENT CONTROLLER - UNENROLL FROM COURSE COMPLETE ===");
        
        return ResponseEntity.ok("Successfully unenrolled from course");
    }

    // Get enrolled courses for student
    @GetMapping("/enrolled-courses")
    public ResponseEntity<List<EnrolledCourseDTO>> getEnrolledCourses(Authentication auth) {
        System.out.println("=== STUDENT CONTROLLER - GET ENROLLED COURSES ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            List<EnrolledCourseDTO> enrolledCourses = courseService.getEnrolledCoursesWithProgress(student);
            System.out.println("Found " + enrolledCourses.size() + " enrolled courses with progress");
            System.out.println("=== STUDENT CONTROLLER - GET ENROLLED COURSES COMPLETE ===");
            
            return ResponseEntity.ok(enrolledCourses);
        } catch (Exception e) {
            System.err.println("Error getting enrolled courses: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Get completed courses for student
    @GetMapping("/completed-courses")
    public ResponseEntity<List<EnrolledCourseDTO>> getCompletedCourses(Authentication auth) {
        System.out.println("=== STUDENT CONTROLLER - GET COMPLETED COURSES ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            // Get all enrollments for the student
            List<Enrollment> enrollments = enrollmentRepository.findByStudent(student);
            
            // Filter only completed enrollments
            List<Enrollment> completedEnrollments = enrollments.stream()
                    .filter(enrollment -> enrollment.getIsCompleted() != null && enrollment.getIsCompleted())
                    .collect(Collectors.toList());
            
            System.out.println("Found " + completedEnrollments.size() + " completed courses");
            
            List<EnrolledCourseDTO> completedCourses = new ArrayList<>();
            
            for (Enrollment enrollment : completedEnrollments) {
                Course course = enrollment.getCourse();
                
                // Get quiz count for this course
                int quizCount = course.getQuizzes() != null ? course.getQuizzes().size() : 0;
                
                // Get completed quizzes count for this student in this course
                int completedQuizzesCount = 0;
                if (course.getQuizzes() != null) {
                    for (Quiz quiz : course.getQuizzes()) {
                        // Check if student has taken this quiz
                        boolean hasTakenQuiz = quizResultRepository.existsByQuizAndUser(quiz, student);
                        if (hasTakenQuiz) {
                            completedQuizzesCount++;
                        }
                    }
                }
                
                EnrolledCourseDTO completedCourse = EnrolledCourseDTO.builder()
                        .id(course.getId())
                        .title(course.getTitle())
                        .description(course.getDescription())
                        .instructorId(course.getInstructor().getId())
                        .instructorName(course.getInstructor().getUsername())
                        .coverImagePath(course.getCoverImagePath())
                        .enrolledStudentsCount(course.getEnrollments() != null ? course.getEnrollments().size() : 0)
                        .quizCount(quizCount)
                        .completedQuizzesCount(completedQuizzesCount)
                        .isCompleted(true)
                        .progressPercentage(100)
                        .build();
                
                completedCourses.add(completedCourse);
            }
            
            System.out.println("=== STUDENT CONTROLLER - GET COMPLETED COURSES COMPLETE ===");
            return ResponseEntity.ok(completedCourses);
        } catch (Exception e) {
            System.err.println("Error getting completed courses: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Start Learning - marks course as completed on first click
    @PostMapping("/courses/{courseId}/start-learning")
    public ResponseEntity<String> startLearningCourse(
            @PathVariable Long courseId,
            Authentication auth) {
        
        System.out.println("=== STUDENT CONTROLLER - START LEARNING ===");
        System.out.println("Course ID: " + courseId);
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            // Mark course as completed immediately when starting learning
            enrollmentService.markCourseAsCompleted(student.getId(), courseId);
            System.out.println("Course marked as completed on start learning");
            
            return ResponseEntity.ok("Course started and marked as completed successfully");
        } catch (Exception e) {
            System.err.println("Start learning failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to start learning: " + e.getMessage());
        }
    }

    // Mark course as completed
    @PostMapping("/courses/{courseId}/complete")
    public ResponseEntity<String> markCourseAsCompleted(
            @PathVariable Long courseId,
            Authentication auth) {
        
        User student = userService.getUserByEmail(auth.getName());
        enrollmentService.markCourseAsCompleted(student.getId(), courseId);
        return ResponseEntity.ok("Course marked as completed");
    }

    // Update course progress
    @PutMapping("/courses/{courseId}/progress")
    public ResponseEntity<String> updateCourseProgress(
            @PathVariable Long courseId,
            @RequestParam Integer progressPercentage,
            Authentication auth) {
        
        User student = userService.getUserByEmail(auth.getName());
        enrollmentService.updateCourseProgress(student.getId(), courseId, progressPercentage);
        return ResponseEntity.ok("Course progress updated");
    }

    // Get course materials
    @GetMapping("/courses/{courseId}/materials")
    public ResponseEntity<?> getCourseMaterials(
            @PathVariable Long courseId,
            Authentication auth) {
        
        User student = userService.getUserByEmail(auth.getName());
        
        // Check if student is enrolled in the course
        if (!enrollmentService.isStudentEnrolled(student.getId(), courseId)) {
            return ResponseEntity.badRequest().body("Student is not enrolled in this course");
        }
        
        return ResponseEntity.ok(mediaContentService.getCourseMaterialsForStudent(courseId, student));
    }

    // Get available quizzes for student
    @GetMapping("/quizzes")
    public ResponseEntity<?> getAvailableQuizzes(Authentication auth) {
        System.out.println("=== STUDENT CONTROLLER - GET AVAILABLE QUIZZES ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername() + " (ID: " + student.getId() + ")");
            
            List<QuizDTO> quizzes = quizService.getAvailableQuizzesForStudent(student);
            System.out.println("Returning " + quizzes.size() + " quizzes to student");
            System.out.println("=== STUDENT CONTROLLER - GET AVAILABLE QUIZZES COMPLETE ===");
            
            return ResponseEntity.ok(quizzes);
        } catch (Exception e) {
            System.err.println("Error getting student quizzes: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to get quizzes: " + e.getMessage());
        }
    }

    // DEBUG: Comprehensive quiz visibility analysis
    @GetMapping("/debug/quiz-visibility-analysis")
    public ResponseEntity<?> getQuizVisibilityAnalysis(Authentication auth) {
        System.out.println("=== COMPREHENSIVE QUIZ VISIBILITY ANALYSIS ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student: " + student.getUsername() + " (ID: " + student.getId() + ")");
            
            Map<String, Object> analysis = new HashMap<>();
            
            // 1. Get student enrollments
            List<com.skillsphere.backend.model.Enrollment> enrollments = enrollmentRepository.findByStudentId(student.getId());
            List<Long> enrolledCourseIds = enrollments.stream()
                    .map(enrollment -> enrollment.getCourse().getId())
                    .collect(java.util.stream.Collectors.toList());
            
            analysis.put("enrolledCourseIds", enrolledCourseIds);
            analysis.put("enrolledCoursesCount", enrollments.size());
            
            // 2. Get ALL quizzes in system
            List<com.skillsphere.backend.model.Quiz> allQuizzes = quizService.getQuizRepository().findAll();
            analysis.put("totalQuizzesInSystem", allQuizzes.size());
            
            // 3. Get quizzes for enrolled courses
            List<com.skillsphere.backend.model.Quiz> enrolledCourseQuizzes = quizService.getQuizRepository().findByCourseIdIn(enrolledCourseIds);
            analysis.put("quizzesInEnrolledCourses", enrolledCourseQuizzes.size());
            
            // 4. Get quizzes from service (with filters)
            List<QuizDTO> serviceQuizzes = quizService.getAvailableQuizzesForStudent(student);
            analysis.put("quizzesFromService", serviceQuizzes.size());
            
            // 5. Detailed breakdown
            List<Map<String, Object>> quizBreakdown = new ArrayList<>();
            for (com.skillsphere.backend.model.Quiz quiz : enrolledCourseQuizzes) {
                Map<String, Object> quizInfo = new HashMap<>();
                quizInfo.put("id", quiz.getId());
                quizInfo.put("title", quiz.getTitle());
                quizInfo.put("courseId", quiz.getCourse().getId());
                quizInfo.put("courseTitle", quiz.getCourse().getTitle());
                quizInfo.put("startTime", quiz.getStartTime());
                quizInfo.put("endTime", quiz.getEndTime());
                quizInfo.put("hasScheduling", quiz.getStartTime() != null || quiz.getEndTime() != null);
                
                // Check availability manually
                boolean isAvailable = true;
                if (quiz.getStartTime() != null || quiz.getEndTime() != null) {
                    java.time.LocalDateTime now = java.time.LocalDateTime.now();
                    boolean afterStart = quiz.getStartTime() == null || now.isAfter(quiz.getStartTime()) || now.isEqual(quiz.getStartTime());
                    boolean beforeEnd = quiz.getEndTime() == null || now.isBefore(quiz.getEndTime()) || now.isEqual(quiz.getEndTime());
                    isAvailable = afterStart && beforeEnd;
                }
                quizInfo.put("isCurrentlyAvailable", isAvailable);
                
                // Check if student has completed
                boolean hasCompleted = quizResultRepository.existsByQuizAndUser(quiz, student);
                quizInfo.put("studentCompleted", hasCompleted);
                
                // Check if it appears in service result
                boolean appearsInService = serviceQuizzes.stream().anyMatch(dto -> dto.getId().equals(quiz.getId()));
                quizInfo.put("appearsInServiceResult", appearsInService);
                
                quizBreakdown.add(quizInfo);
            }
            
            analysis.put("detailedQuizBreakdown", quizBreakdown);
            
            // 6. Course enrollment details
            List<Map<String, Object>> courseDetails = new ArrayList<>();
            for (com.skillsphere.backend.model.Enrollment enrollment : enrollments) {
                Map<String, Object> courseInfo = new HashMap<>();
                courseInfo.put("courseId", enrollment.getCourse().getId());
                courseInfo.put("courseTitle", enrollment.getCourse().getTitle());
                courseInfo.put("enrollmentDate", enrollment.getEnrollmentDate());
                courseInfo.put("isCompleted", enrollment.getIsCompleted());
                courseInfo.put("progressPercentage", enrollment.getProgressPercentage());
                
                // Count quizzes in this course
                long quizCount = allQuizzes.stream()
                        .filter(quiz -> quiz.getCourse().getId().equals(enrollment.getCourse().getId()))
                        .count();
                courseInfo.put("quizCountInCourse", quizCount);
                
                courseDetails.add(courseInfo);
            }
            
            analysis.put("enrollmentDetails", courseDetails);
            
            System.out.println("Analysis complete - returning " + analysis.size() + " analysis points");
            return ResponseEntity.ok(analysis);
            
        } catch (Exception e) {
            System.err.println("Error in quiz visibility analysis: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Analysis failed: " + e.getMessage());
        }
    }

    // DEBUG: Scheduled quiz specific analysis
    @GetMapping("/debug/scheduled-quiz-analysis")
    public ResponseEntity<?> getScheduledQuizAnalysis(Authentication auth) {
        System.out.println("=== SCHEDULED QUIZ ANALYSIS ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student: " + student.getUsername() + " (ID: " + student.getId() + ")");
            
            // Get enrolled course IDs
            List<Long> enrolledCourseIds = enrollmentRepository.findByStudentId(student.getId())
                    .stream()
                    .map(enrollment -> enrollment.getCourse().getId())
                    .collect(java.util.stream.Collectors.toList());
            
            System.out.println("Enrolled course IDs: " + enrolledCourseIds);
            
            if (enrolledCourseIds.isEmpty()) {
                return ResponseEntity.ok("No enrolled courses found");
            }
            
            // Get ALL quizzes for enrolled courses
            List<com.skillsphere.backend.model.Quiz> allQuizzes = quizService.getQuizRepository().findByCourseIdIn(enrolledCourseIds);
            System.out.println("Total quizzes in enrolled courses: " + allQuizzes.size());
            
            Map<String, Object> analysis = new HashMap<>();
            analysis.put("totalQuizzesInEnrolledCourses", allQuizzes.size());
            
            List<Map<String, Object>> scheduledQuizzes = new ArrayList<>();
            List<Map<String, Object>> nonScheduledQuizzes = new ArrayList<>();
            
            // Use system timezone for comparison
            java.time.ZoneId systemZone = java.time.ZoneId.systemDefault();
            java.time.ZonedDateTime nowWithZone = java.time.ZonedDateTime.now(systemZone);
            java.time.LocalDateTime now = nowWithZone.toLocalDateTime();
            
            analysis.put("systemTimezone", systemZone.toString());
            analysis.put("currentTimeWithZone", nowWithZone.toString());
            
            for (com.skillsphere.backend.model.Quiz quiz : allQuizzes) {
                Map<String, Object> quizInfo = new HashMap<>();
                quizInfo.put("id", quiz.getId());
                quizInfo.put("title", quiz.getTitle());
                quizInfo.put("courseTitle", quiz.getCourse().getTitle());
                quizInfo.put("startTime", quiz.getStartTime() != null ? quiz.getStartTime().toString() : null);
                quizInfo.put("endTime", quiz.getEndTime() != null ? quiz.getEndTime().toString() : null);
                quizInfo.put("currentTime", now.toString());
                
                boolean isScheduled = (quiz.getStartTime() != null || quiz.getEndTime() != null);
                quizInfo.put("isScheduled", isScheduled);
                
                if (isScheduled) {
                    // Check availability manually (timezone-aware)
                    boolean afterStart = quiz.getStartTime() == null || now.isAfter(quiz.getStartTime()) || now.isEqual(quiz.getStartTime());
                    boolean beforeEnd = quiz.getEndTime() == null || now.isBefore(quiz.getEndTime()) || now.isEqual(quiz.getEndTime());
                    boolean isCurrentlyAvailable = afterStart && beforeEnd;
                    
                    // Add timezone debug info
                    if (quiz.getStartTime() != null && !afterStart) {
                        long minutesUntilStart = java.time.Duration.between(now, quiz.getStartTime()).toMinutes();
                        quizInfo.put("minutesUntilStart", minutesUntilStart);
                    }
                    
                    if (quiz.getEndTime() != null && !beforeEnd) {
                        long minutesSinceEnd = java.time.Duration.between(quiz.getEndTime(), now).toMinutes();
                        quizInfo.put("minutesSinceEnd", minutesSinceEnd);
                    }
                    
                    quizInfo.put("afterStart", afterStart);
                    quizInfo.put("beforeEnd", beforeEnd);
                    quizInfo.put("isCurrentlyAvailable", isCurrentlyAvailable);
                    
                    if (!afterStart) {
                        quizInfo.put("status", "NOT_STARTED");
                        quizInfo.put("reason", "Quiz hasn't started yet");
                    } else if (!beforeEnd) {
                        quizInfo.put("status", "EXPIRED");
                        quizInfo.put("reason", "Quiz has ended");
                    } else {
                        quizInfo.put("status", "ACTIVE");
                        quizInfo.put("reason", "Quiz is currently active");
                    }
                    
                    scheduledQuizzes.add(quizInfo);
                } else {
                    quizInfo.put("status", "ALWAYS_AVAILABLE");
                    quizInfo.put("reason", "No scheduling restrictions");
                    nonScheduledQuizzes.add(quizInfo);
                }
            }
            
            analysis.put("scheduledQuizzes", scheduledQuizzes);
            analysis.put("nonScheduledQuizzes", nonScheduledQuizzes);
            analysis.put("scheduledCount", scheduledQuizzes.size());
            analysis.put("nonScheduledCount", nonScheduledQuizzes.size());
            
            // Test what student service returns
            List<QuizDTO> serviceResult = quizService.getAvailableQuizzesForStudent(student);
            analysis.put("serviceReturnedCount", serviceResult.size());
            
            List<Long> serviceQuizIds = serviceResult.stream().map(QuizDTO::getId).collect(java.util.stream.Collectors.toList());
            analysis.put("serviceReturnedQuizIds", serviceQuizIds);
            
            // Check which scheduled quizzes are missing from service result
            List<Map<String, Object>> missingScheduledQuizzes = new ArrayList<>();
            for (Map<String, Object> scheduledQuiz : scheduledQuizzes) {
                Long quizId = (Long) scheduledQuiz.get("id");
                if (!serviceQuizIds.contains(quizId)) {
                    missingScheduledQuizzes.add(scheduledQuiz);
                }
            }
            analysis.put("missingScheduledQuizzes", missingScheduledQuizzes);
            analysis.put("missingScheduledCount", missingScheduledQuizzes.size());
            
            System.out.println("Analysis complete");
            return ResponseEntity.ok(analysis);
            
        } catch (Exception e) {
            System.err.println("Error in scheduled quiz analysis: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Analysis failed: " + e.getMessage());
        }
    }

    // DEBUG: Get all quizzes for enrolled courses (bypass scheduling)
    @GetMapping("/debug/all-enrolled-quizzes")
    public ResponseEntity<?> getAllEnrolledQuizzes(Authentication auth) {
        System.out.println("=== DEBUG - GET ALL ENROLLED QUIZZES (BYPASS SCHEDULING) ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername() + " (ID: " + student.getId() + ")");
            
            // Get enrolled course IDs
            List<Long> enrolledCourseIds = enrollmentRepository.findByStudentId(student.getId())
                    .stream()
                    .map(enrollment -> enrollment.getCourse().getId())
                    .collect(java.util.stream.Collectors.toList());
            
            System.out.println("Enrolled course IDs: " + enrolledCourseIds);
            
            if (enrolledCourseIds.isEmpty()) {
                return ResponseEntity.ok("No enrolled courses found");
            }
            
            // Get ALL quizzes for enrolled courses (no scheduling filter)
            List<com.skillsphere.backend.model.Quiz> allQuizzes = quizService.getQuizRepository().findByCourseIdIn(enrolledCourseIds);
            System.out.println("Found " + allQuizzes.size() + " total quizzes in enrolled courses");
            
            // Convert to simple DTO for debugging
            List<Map<String, Object>> quizDebugInfo = allQuizzes.stream()
                    .map(quiz -> {
                        Map<String, Object> info = new HashMap<>();
                        info.put("id", quiz.getId());
                        info.put("title", quiz.getTitle());
                        info.put("courseTitle", quiz.getCourse().getTitle());
                        info.put("startTime", quiz.getStartTime());
                        info.put("endTime", quiz.getEndTime());
                        info.put("hasScheduling", quiz.getStartTime() != null || quiz.getEndTime() != null);
                        return info;
                    })
                    .collect(java.util.stream.Collectors.toList());
            
            System.out.println("=== DEBUG - ALL ENROLLED QUIZZES COMPLETE ===");
            return ResponseEntity.ok(quizDebugInfo);
        } catch (Exception e) {
            System.err.println("Error getting debug quizzes: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to get debug quizzes: " + e.getMessage());
        }
    }

    // Get quiz by ID (for taking the quiz)
    @GetMapping("/quizzes/{quizId}")
    public ResponseEntity<QuizDTO> getQuizById(
            @PathVariable Long quizId,
            Authentication auth) {
        
        System.out.println("=== STUDENT CONTROLLER - GET QUIZ BY ID ===");
        System.out.println("Quiz ID: " + quizId);
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            QuizDTO quiz = quizService.getQuizForStudent(quizId, student);
            System.out.println("Quiz found: " + quiz.getTitle());
            System.out.println("=== STUDENT CONTROLLER - GET QUIZ BY ID COMPLETE ===");
            
            return ResponseEntity.ok(quiz);
        } catch (Exception e) {
            System.err.println("Error getting quiz: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Submit quiz answers
    @PostMapping("/quizzes/{quizId}/submit")
    public ResponseEntity<?> submitQuiz(
            @PathVariable Long quizId,
            @RequestBody QuizSubmissionRequest submission,
            Authentication auth) {
        
        System.out.println("=== STUDENT CONTROLLER - SUBMIT QUIZ ===");
        System.out.println("Quiz ID: " + quizId);
        System.out.println("User: " + auth.getName());
        System.out.println("Submission: " + submission);
        System.out.println("Answers count: " + (submission.getAnswers() != null ? submission.getAnswers().size() : 0));
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            QuizResultDTO result = quizService.submitQuiz(quizId, submission, student);
            
            System.out.println("Quiz result created with ID: " + result.getId());
            System.out.println("=== STUDENT CONTROLLER - SUBMIT QUIZ COMPLETE ===");
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.err.println("Error submitting quiz: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to submit quiz: " + e.getMessage());
        }
    }

    // Get quiz results for student
    @GetMapping("/quiz-results")
    public ResponseEntity<?> getQuizResults(Authentication auth) {
        System.out.println("=== STUDENT CONTROLLER - GET QUIZ RESULTS ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            List<QuizResultDTO> results = quizService.getStudentQuizResults(student);
            System.out.println("Found " + results.size() + " quiz results");
            System.out.println("=== STUDENT CONTROLLER - GET QUIZ RESULTS COMPLETE ===");
            
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            System.err.println("Error getting quiz results: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Get individual quiz result by result ID
    @GetMapping("/quiz-results/{resultId}")
    public ResponseEntity<QuizResultDTO> getQuizResultById(
            @PathVariable Long resultId,
            Authentication auth) {
        
        System.out.println("=== STUDENT CONTROLLER - GET QUIZ RESULT BY ID ===");
        System.out.println("Result ID: " + resultId);
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            QuizResultDTO result = quizService.getQuizResultById(resultId, student);
            System.out.println("Quiz result found: " + result.getQuizTitle());
            System.out.println("=== STUDENT CONTROLLER - GET QUIZ RESULT BY ID COMPLETE ===");
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.err.println("Error getting quiz result: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Get course details with materials for enrolled students
    @GetMapping("/courses/{courseId}")
    public ResponseEntity<CourseResponseDTO> getCourseDetails(
            @PathVariable Long courseId,
            Authentication auth) {
        
        User student = userService.getUserByEmail(auth.getName());
        CourseResponseDTO course = courseService.getCourseDetailsForStudent(courseId, student);
        return ResponseEntity.ok(course);
    }

    // Download course material
    @GetMapping("/materials/{mediaId}/download")
    public ResponseEntity<?> downloadCourseMaterial(
            @PathVariable Long mediaId,
            Authentication auth) {
        
        User student = userService.getUserByEmail(auth.getName());
        try {
            return mediaContentService.downloadMaterialForStudent(mediaId, student);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Download failed: " + e.getMessage());
        }
    }

    // Stream course material (for video/audio playback)
    @GetMapping("/materials/{mediaId}/stream")
    public ResponseEntity<?> streamCourseMaterial(
            @PathVariable Long mediaId,
            @RequestHeader(value = "Range", required = false) String rangeHeader,
            Authentication auth) {
        
        User student = userService.getUserByEmail(auth.getName());
        try {
            return mediaContentService.streamMaterialForStudent(mediaId, student, rangeHeader);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Stream failed: " + e.getMessage());
        }
    }

    // Debug endpoint to check enrollment status directly from database
    @GetMapping("/debug/enrollment-status")
    public ResponseEntity<?> debugEnrollmentStatus(Authentication auth) {
        System.out.println("=== DEBUG ENROLLMENT STATUS ===");
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student: " + student.getUsername() + " (ID: " + student.getId() + ")");
            
            List<Enrollment> enrollments = enrollmentRepository.findByStudent(student);
            System.out.println("Found " + enrollments.size() + " enrollments");
            
            Map<String, Object> debugInfo = new HashMap<>();
            debugInfo.put("studentId", student.getId());
            debugInfo.put("studentName", student.getUsername());
            debugInfo.put("totalEnrollments", enrollments.size());
            
            List<Map<String, Object>> enrollmentDetails = new ArrayList<>();
            
            for (Enrollment enrollment : enrollments) {
                Map<String, Object> detail = new HashMap<>();
                detail.put("enrollmentId", enrollment.getId());
                detail.put("courseId", enrollment.getCourse().getId());
                detail.put("courseTitle", enrollment.getCourse().getTitle());
                detail.put("isCompleted", enrollment.getIsCompleted());
                detail.put("progressPercentage", enrollment.getProgressPercentage());
                detail.put("completionDate", enrollment.getCompletionDate());
                detail.put("enrollmentDate", enrollment.getEnrollmentDate());
                
                enrollmentDetails.add(detail);
                
                System.out.println("Enrollment " + enrollment.getId() + ":");
                System.out.println("  Course: " + enrollment.getCourse().getTitle());
                System.out.println("  Completed: " + enrollment.getIsCompleted());
                System.out.println("  Progress: " + enrollment.getProgressPercentage() + "%");
            }
            
            debugInfo.put("enrollments", enrollmentDetails);
            
            long completedCount = enrollments.stream().filter(e -> Boolean.TRUE.equals(e.getIsCompleted())).count();
            long inProgressCount = enrollments.size() - completedCount;
            
            debugInfo.put("completedCount", completedCount);
            debugInfo.put("inProgressCount", inProgressCount);
            
            System.out.println("Completed count: " + completedCount);
            System.out.println("In progress count: " + inProgressCount);
            System.out.println("=== DEBUG ENROLLMENT STATUS - DONE ===");
            
            return ResponseEntity.ok(debugInfo);
        } catch (Exception e) {
            System.err.println("Debug enrollment status failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Debug failed: " + e.getMessage());
        }
    }

    // Debug endpoint to check quiz results and course completion
    @GetMapping("/debug/quiz-results")
    public ResponseEntity<?> getDebugQuizResults(Authentication auth) {
        System.out.println("=== DEBUG QUIZ RESULTS ===");
        System.out.println("User: " + auth.getName());
        
        try {
            User student = userService.getUserByEmail(auth.getName());
            System.out.println("Student found: " + student.getUsername());
            
            // Get all quiz results for the student
            List<QuizResultDTO> results = quizService.getStudentQuizResults(student);
            System.out.println("Found " + results.size() + " quiz results");
            
            // Get enrolled courses
            List<EnrolledCourseDTO> enrolledCourses = courseService.getEnrolledCoursesWithProgress(student);
            System.out.println("Found " + enrolledCourses.size() + " enrolled courses");
            
            // Create debug response
            Map<String, Object> debugInfo = new HashMap<>();
            debugInfo.put("student", student.getUsername());
            debugInfo.put("quizResults", results);
            debugInfo.put("enrolledCourses", enrolledCourses);
            
            System.out.println("=== DEBUG QUIZ RESULTS COMPLETE ===");
            return ResponseEntity.ok(debugInfo);
        } catch (Exception e) {
            System.err.println("Error in debug endpoint: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Debug failed: " + e.getMessage());
        }
    }
} 