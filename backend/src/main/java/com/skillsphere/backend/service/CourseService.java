package com.skillsphere.backend.service;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

import com.skillsphere.backend.dto.CourseRequestDTO;
import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.EnrolledCourseDTO;
import com.skillsphere.backend.model.User;

public interface CourseService {
    CourseResponseDTO createCourse(CourseRequestDTO dto, Authentication auth);
    CourseResponseDTO createCourseWithLearningMaterials(CourseRequestDTO dto, MultipartFile coverImage, MultipartFile[] learningMaterials, Authentication auth);
    CourseResponseDTO updateCourse(Long courseId, CourseRequestDTO dto, Authentication auth);
    CourseResponseDTO updateCourseWithLearningMaterials(Long courseId, CourseRequestDTO dto, MultipartFile coverImage, MultipartFile[] learningMaterials, Authentication auth);
    void deleteCourse(Long courseId, Authentication auth);
    List<CourseResponseDTO> getInstructorCourses(Authentication auth);
    CourseResponseDTO getCourseById(Long courseId, Authentication auth);
    List<CourseResponseDTO> getAllAvailableCourses();
    CourseResponseDTO getCourseDetailsForStudent(Long courseId, User student);
    List<EnrolledCourseDTO> getEnrolledCoursesWithProgress(User student);
    int getDistinctStudentCountForInstructor(User instructor);
}
