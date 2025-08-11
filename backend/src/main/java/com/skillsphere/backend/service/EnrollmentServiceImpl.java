package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.CourseStatsDTO;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Enrollment;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.CourseRepository;
import com.skillsphere.backend.repository.EnrollmentRepository;
import com.skillsphere.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EnrollmentServiceImpl implements EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    @Override
    public void enrollStudentInCourse(Long studentId, Long courseId) {
        System.out.println("=== ENROLLMENT SERVICE - ENROLL STUDENT IN COURSE ===");
        System.out.println("Student ID: " + studentId);
        System.out.println("Course ID: " + courseId);
        
        // Check if already enrolled
        if (isStudentEnrolled(studentId, courseId)) {
            System.err.println("Student is already enrolled in this course");
            throw new IllegalArgumentException("Student is already enrolled in this course");
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        System.out.println("Student found: " + student.getUsername());
        
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        System.out.println("Course found: " + course.getTitle());

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(course)
                .enrollmentDate(LocalDate.now())
                .isCompleted(false)
                .progressPercentage(0)
                .build();

        enrollmentRepository.save(enrollment);
        System.out.println("Enrollment saved successfully");
        System.out.println("=== ENROLLMENT SERVICE - ENROLL STUDENT IN COURSE COMPLETE ===");
    }

    @Override
    public List<CourseResponseDTO> getEnrolledCourses(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        
        return enrollments.stream()
                .map(enrollment -> CourseResponseDTO.builder()
                        .id(enrollment.getCourse().getId())
                        .title(enrollment.getCourse().getTitle())
                        .description(enrollment.getCourse().getDescription())
                        .instructorId(enrollment.getCourse().getInstructor().getId())
                        .instructorName(enrollment.getCourse().getInstructor().getUsername())
                        .coverImagePath(enrollment.getCourse().getCoverImagePath())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public boolean isStudentEnrolled(Long studentId, Long courseId) {
        return enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId);
    }

    @Override
    public void unenrollStudentFromCourse(Long studentId, Long courseId) {
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new IllegalArgumentException("Enrollment not found"));
        
        enrollmentRepository.delete(enrollment);
    }

    @Override
    public void markCourseAsCompleted(Long studentId, Long courseId) {
        System.out.println("=== MARK COURSE AS COMPLETED ===");
        System.out.println("Student ID: " + studentId);
        System.out.println("Course ID: " + courseId);
        
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new IllegalArgumentException("Enrollment not found"));
        
        System.out.println("Found enrollment: " + enrollment.getId());
        System.out.println("Current completion status: " + enrollment.getIsCompleted());
        System.out.println("Current progress: " + enrollment.getProgressPercentage());
        
        enrollment.setIsCompleted(true);
        enrollment.setCompletionDate(LocalDate.now());
        enrollment.setProgressPercentage(100);
        
        System.out.println("Setting completion status to: true");
        System.out.println("Setting progress to: 100%");
        
        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        System.out.println("Saved enrollment with completion status: " + savedEnrollment.getIsCompleted());
        System.out.println("=== MARK COURSE AS COMPLETED - DONE ===");
    }

    @Override
    public void updateCourseProgress(Long studentId, Long courseId, Integer progressPercentage) {
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new IllegalArgumentException("Enrollment not found"));
        
        enrollment.setProgressPercentage(progressPercentage);
        
        // Auto-complete if progress reaches 100%
        if (progressPercentage >= 100 && !enrollment.getIsCompleted()) {
            enrollment.setIsCompleted(true);
            enrollment.setCompletionDate(LocalDate.now());
        }
        
        enrollmentRepository.save(enrollment);
    }

    @Override
    public List<CourseStatsDTO> getCourseStatsForInstructor(Long instructorId) {
        List<Enrollment> enrollments = enrollmentRepository.findByInstructorId(instructorId);
        
        // Group by course
        return enrollments.stream()
                .collect(Collectors.groupingBy(enrollment -> enrollment.getCourse()))
                .entrySet()
                .stream()
                .map(entry -> {
                    Course course = entry.getKey();
                    List<Enrollment> courseEnrollments = entry.getValue();
                    
                    long totalEnrollments = courseEnrollments.size();
                    long completedEnrollments = courseEnrollments.stream()
                            .filter(e -> e.getIsCompleted())
                            .count();
                    long inProgressEnrollments = totalEnrollments - completedEnrollments;
                    
                    double averageProgress = courseEnrollments.stream()
                            .mapToInt(Enrollment::getProgressPercentage)
                            .average()
                            .orElse(0.0);
                    
                    return CourseStatsDTO.builder()
                            .courseId(course.getId())
                            .courseTitle(course.getTitle())
                            .courseDescription(course.getDescription())
                            .coverImagePath(course.getCoverImagePath())
                            .totalEnrollments((int) totalEnrollments)
                            .completedEnrollments((int) completedEnrollments)
                            .inProgressEnrollments((int) inProgressEnrollments)
                            .averageProgress(averageProgress)
                            .totalMaterials(course.getMediaContents() != null ? course.getMediaContents().size() : 0)
                            .totalQuizzes(course.getQuizzes() != null ? course.getQuizzes().size() : 0)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Override
    public CourseStatsDTO getCourseStats(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));
        
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(courseId);
        
        long totalEnrollments = enrollments.size();
        long completedEnrollments = enrollments.stream()
                .filter(e -> e.getIsCompleted())
                .count();
        long inProgressEnrollments = totalEnrollments - completedEnrollments;
        
        double averageProgress = enrollments.stream()
                .mapToInt(Enrollment::getProgressPercentage)
                .average()
                .orElse(0.0);
        
        return CourseStatsDTO.builder()
                .courseId(course.getId())
                .courseTitle(course.getTitle())
                .courseDescription(course.getDescription())
                .coverImagePath(course.getCoverImagePath())
                .totalEnrollments((int) totalEnrollments)
                .completedEnrollments((int) completedEnrollments)
                .inProgressEnrollments((int) inProgressEnrollments)
                .averageProgress(averageProgress)
                .totalMaterials(course.getMediaContents() != null ? course.getMediaContents().size() : 0)
                .totalQuizzes(course.getQuizzes() != null ? course.getQuizzes().size() : 0)
                .build();
    }
} 