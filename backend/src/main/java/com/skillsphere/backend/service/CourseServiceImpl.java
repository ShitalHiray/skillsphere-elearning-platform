package com.skillsphere.backend.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.skillsphere.backend.dto.CourseRequestDTO;
import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.EnrolledCourseDTO;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Enrollment;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.QuizResult;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.CourseRepository;
import com.skillsphere.backend.repository.EnrollmentRepository;
import com.skillsphere.backend.repository.QuizResultRepository;
import com.skillsphere.backend.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final MediaContentService mediaContentService;
    private final FileStorageService fileStorageService;
    private final EnrollmentRepository enrollmentRepository;
    private final QuizResultRepository quizResultRepository;

    // --- Course Creation with optional Cover Image and Learning Materials ---

    @Override
    public CourseResponseDTO createCourse(CourseRequestDTO dto, Authentication auth) {
        User instructor = getCurrentUser(auth);

        // Always set a default image (can customize this path)
        String coverImagePath = "/default-course.png";

        Course course = Course.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .durationMinutes(dto.getDurationMinutes())
                .coverImagePath(coverImagePath)
                .instructor(instructor)
                .build();

        Course saved = courseRepository.save(course);
        return toDTO(saved);
    }

    @Override
    public CourseResponseDTO createCourseWithLearningMaterials(
            CourseRequestDTO dto,
            MultipartFile coverImage,
            MultipartFile[] learningMaterials,
            Authentication auth) {

        User instructor = getCurrentUser(auth);

        // 1. Save the cover image (if provided), else set default
        String coverImagePath = "/default-course.png";
        if (coverImage != null && !coverImage.isEmpty()) {
            try {
                coverImagePath = fileStorageService.saveFile(coverImage); // Save file and get path
            } catch (IOException e) {
                throw new RuntimeException("Failed to upload cover image: " + e.getMessage(), e);
            }
        }

        // 2. Create and save course (coverImagePath is always set)
        Course course = Course.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .durationMinutes(dto.getDurationMinutes())
                .coverImagePath(coverImagePath)
                .instructor(instructor)
                .build();

        Course saved = courseRepository.save(course);

        // 3. Upload learning materials, if any
        if (learningMaterials != null && learningMaterials.length > 0) {
            for (MultipartFile material : learningMaterials) {
                if (material != null && !material.isEmpty()) {
                    try {
                        // Determine material type based on file extension
                        String materialType = determineMaterialType(material.getOriginalFilename());
                        mediaContentService.uploadMedia(saved.getId(), material, instructor, materialType);
                    } catch (IOException e) {
                        // Log error but continue
                        System.err.println("Error uploading learning material: " + e.getMessage());
                    }
                }
            }
        }

        return toDTO(saved);
    }

    // --- Course Update, Delete, and Fetch methods ---

    @Override
    public CourseResponseDTO updateCourse(Long courseId, CourseRequestDTO dto, Authentication auth) {
        User instructor = getCurrentUser(auth);

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));

        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Not authorized to update this course");
        }

        course.setTitle(dto.getTitle());
        course.setDescription(dto.getDescription());
        course.setDurationMinutes(dto.getDurationMinutes());

        return toDTO(courseRepository.save(course));
    }

    @Override
    public CourseResponseDTO updateCourseWithLearningMaterials(Long courseId, CourseRequestDTO dto, MultipartFile coverImage, MultipartFile[] learningMaterials, Authentication auth) {
        User instructor = getCurrentUser(auth);

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));

        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Not authorized to update this course");
        }

        // Update basic course information
        course.setTitle(dto.getTitle());
        course.setDescription(dto.getDescription());
        course.setDurationMinutes(dto.getDurationMinutes());

        // Update cover image if provided
        if (coverImage != null && !coverImage.isEmpty()) {
            try {
                String coverImagePath = fileStorageService.saveFile(coverImage);
                course.setCoverImagePath(coverImagePath);
            } catch (IOException e) {
                throw new RuntimeException("Failed to upload cover image: " + e.getMessage(), e);
            }
        }

        // Save the updated course
        Course savedCourse = courseRepository.save(course);

        // Upload learning materials, if any
        if (learningMaterials != null && learningMaterials.length > 0) {
            for (MultipartFile material : learningMaterials) {
                if (material != null && !material.isEmpty()) {
                    try {
                        mediaContentService.uploadMedia(savedCourse.getId(), material, instructor);
                    } catch (IOException e) {
                        // Log error but continue
                        System.err.println("Error uploading learning material: " + e.getMessage());
                    }
                }
            }
        }

        return toDTO(savedCourse);
    }

    @Override
    public void deleteCourse(Long courseId, Authentication auth) {
        User instructor = getCurrentUser(auth);

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));

        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Not authorized to delete this course");
        }

        courseRepository.delete(course);
    }

    @Override
    public List<CourseResponseDTO> getInstructorCourses(Authentication auth) {
        User instructor = getCurrentUser(auth);
        return courseRepository.findByInstructor(instructor)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CourseResponseDTO getCourseById(Long courseId, Authentication auth) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));
        return toDTO(course);
    }

    @Override
    public List<CourseResponseDTO> getAllAvailableCourses() {
        return courseRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CourseResponseDTO getCourseDetailsForStudent(Long courseId, User student) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));

        // Check if student is enrolled in this course using enrollment repository
        boolean isEnrolled = enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), courseId);

        if (!isEnrolled) {
            throw new SecurityException("You are not enrolled in this course");
        }

        return toDTO(course);
    }

    @Override
    public int getDistinctStudentCountForInstructor(User instructor) {
        List<Course> courses = courseRepository.findByInstructor(instructor);
        
        Set<Long> uniqueStudentIds = new HashSet<>();
        for (Course course : courses) {
            if (course.getEnrollments() != null) {
                for (Enrollment enrollment : course.getEnrollments()) {
                    uniqueStudentIds.add(enrollment.getStudent().getId());
                }
            }
        }
        
        return uniqueStudentIds.size();
    }

    @Override
    public List<EnrolledCourseDTO> getEnrolledCoursesWithProgress(User student) {
        System.out.println("=== COURSE SERVICE - GET ENROLLED COURSES WITH PROGRESS ===");
        System.out.println("Student: " + student.getUsername());
        
        // Get all enrollments for the student
        List<Enrollment> enrollments = enrollmentRepository.findByStudent(student);
        System.out.println("Found " + enrollments.size() + " enrollments");
        
        List<EnrolledCourseDTO> enrolledCourses = new ArrayList<>();
        
        for (Enrollment enrollment : enrollments) {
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
            
            // Use enrollment progress and completion status
            int progressPercentage = enrollment.getProgressPercentage() != null ? enrollment.getProgressPercentage() : 0;
            boolean isCompleted = enrollment.getIsCompleted() != null ? enrollment.getIsCompleted() : false;
            
            // If no quizzes in course, mark as completed if enrollment is completed
            if (quizCount == 0 && isCompleted) {
                progressPercentage = 100;
            }
            
            EnrolledCourseDTO enrolledCourse = EnrolledCourseDTO.builder()
                    .id(course.getId())
                    .title(course.getTitle())
                    .description(course.getDescription())
                    .instructorId(course.getInstructor().getId())
                    .instructorName(course.getInstructor().getUsername())
                    .coverImagePath(course.getCoverImagePath())
                    .enrolledStudentsCount(course.getEnrollments() != null ? course.getEnrollments().size() : 0)
                    .quizCount(quizCount)
                    .completedQuizzesCount(completedQuizzesCount)
                    .isCompleted(isCompleted)
                    .progressPercentage(progressPercentage)
                    .build();
            
            enrolledCourses.add(enrolledCourse);
            
            System.out.println("Course: " + course.getTitle() + 
                             ", Quiz Count: " + quizCount + 
                             ", Completed Quizzes: " + completedQuizzesCount + 
                             ", Progress: " + progressPercentage + "%" +
                             ", isCompleted (from DB): " + enrollment.getIsCompleted() +
                             ", isCompleted (calculated): " + isCompleted +
                             ", Completed: " + isCompleted);
        }
        
        System.out.println("=== COURSE SERVICE - GET ENROLLED COURSES WITH PROGRESS COMPLETE ===");
        return enrolledCourses;
    }

    // --- Utility methods ---

    private User getCurrentUser(Authentication auth) {
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
    }

    private CourseResponseDTO toDTO(Course course) {
        return CourseResponseDTO.builder()
                .id(course.getId())
                .title(course.getTitle())
                .description(course.getDescription())
                .durationMinutes(course.getDurationMinutes())
                .instructorId(course.getInstructor().getId())
                .instructorName(course.getInstructor().getUsername())
                .coverImagePath(course.getCoverImagePath())
                .enrollmentCount(course.getEnrollments() != null ? course.getEnrollments().size() : 0)
                .build();
    }

    private String determineMaterialType(String filename) {
        if (filename == null) return "document";
        
        String extension = filename.toLowerCase();
        if (extension.endsWith(".pdf")) return "pdf";
        if (extension.endsWith(".doc") || extension.endsWith(".docx")) return "document";
        if (extension.endsWith(".apk")) return "apk";
        if (extension.endsWith(".mp4") || extension.endsWith(".avi") || extension.endsWith(".mov") || 
            extension.endsWith(".wmv") || extension.endsWith(".flv")) return "video";
        if (extension.endsWith(".xls") || extension.endsWith(".xlsx")) return "excel";
        if (extension.endsWith(".zip") || extension.endsWith(".rar") || extension.endsWith(".7z")) return "zip";
        
        return "document"; // default
    }
}
