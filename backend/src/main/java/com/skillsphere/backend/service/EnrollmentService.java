package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.CourseStatsDTO;

import java.util.List;

public interface EnrollmentService {
    
    /**
     * Enroll a student in a course
     */
    void enrollStudentInCourse(Long studentId, Long courseId);
    
    /**
     * Get all courses a student is enrolled in
     */
    List<CourseResponseDTO> getEnrolledCourses(Long studentId);
    
    /**
     * Check if a student is enrolled in a specific course
     */
    boolean isStudentEnrolled(Long studentId, Long courseId);
    
    /**
     * Unenroll a student from a course
     */
    void unenrollStudentFromCourse(Long studentId, Long courseId);
    
    /**
     * Mark a course as completed for a student
     */
    void markCourseAsCompleted(Long studentId, Long courseId);
    
    /**
     * Update course progress for a student
     */
    void updateCourseProgress(Long studentId, Long courseId, Integer progressPercentage);
    
    /**
     * Get course statistics for an instructor
     */
    List<CourseStatsDTO> getCourseStatsForInstructor(Long instructorId);
    
    /**
     * Get course statistics for a specific course
     */
    CourseStatsDTO getCourseStats(Long courseId);
} 