package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.CourseRequestDTO;
import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.CourseStatsDTO;
import com.skillsphere.backend.dto.MediaContentDTO;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.service.CourseService;
import com.skillsphere.backend.service.EnrollmentService;
import com.skillsphere.backend.service.UserService;
import com.skillsphere.backend.service.MediaContentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/instructor")
@RequiredArgsConstructor
public class InstructorController {

    private final CourseService courseService;
    private final UserService userService;
    private final MediaContentService mediaContentService;
    private final EnrollmentService enrollmentService;

    // Get course statistics for instructor
    @GetMapping("/courses/stats")
    public ResponseEntity<List<CourseStatsDTO>> getCourseStats(Authentication auth) {
        User instructor = userService.getUserByEmail(auth.getName());
        List<CourseStatsDTO> stats = enrollmentService.getCourseStatsForInstructor(instructor.getId());
        return ResponseEntity.ok(stats);
    }

    // Get specific course statistics
    @GetMapping("/courses/{courseId}/stats")
    public ResponseEntity<CourseStatsDTO> getCourseStats(
            @PathVariable Long courseId,
            Authentication auth) {
        
        User instructor = userService.getUserByEmail(auth.getName());
        
        // Verify the course belongs to the instructor
        CourseResponseDTO course = courseService.getCourseById(courseId, auth);
        if (!course.getInstructorName().equals(instructor.getUsername())) {
            return ResponseEntity.badRequest().build();
        }
        
        CourseStatsDTO stats = enrollmentService.getCourseStats(courseId);
        return ResponseEntity.ok(stats);
    }

    // Upload course material
    @PostMapping("/courses/{courseId}/materials")
    public ResponseEntity<MediaContentDTO> uploadCourseMaterial(
            @PathVariable Long courseId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            Authentication auth) throws Exception {
        
        User instructor = userService.getUserByEmail(auth.getName());
        
        // Verify the course belongs to the instructor
        CourseResponseDTO course = courseService.getCourseById(courseId, auth);
        if (!course.getInstructorName().equals(instructor.getUsername())) {
            return ResponseEntity.badRequest().build();
        }
        
        MediaContentDTO material = mediaContentService.uploadMedia(courseId, file, instructor);
        return ResponseEntity.ok(material);
    }

    // Get course materials
    @GetMapping("/courses/{courseId}/materials")
    public ResponseEntity<List<MediaContentDTO>> getCourseMaterials(
            @PathVariable Long courseId,
            Authentication auth) {
        
        User instructor = userService.getUserByEmail(auth.getName());
        
        // Verify the course belongs to the instructor
        CourseResponseDTO course = courseService.getCourseById(courseId, auth);
        if (!course.getInstructorName().equals(instructor.getUsername())) {
            return ResponseEntity.badRequest().build();
        }
        
        List<MediaContentDTO> materials = mediaContentService.getMediaByCourse(courseId, instructor);
        return ResponseEntity.ok(materials);
    }

    // Delete course material
    @DeleteMapping("/courses/{courseId}/materials/{materialId}")
    public ResponseEntity<String> deleteCourseMaterial(
            @PathVariable Long courseId,
            @PathVariable Long materialId,
            Authentication auth) {
        
        User instructor = userService.getUserByEmail(auth.getName());
        
        // Verify the course belongs to the instructor
        CourseResponseDTO course = courseService.getCourseById(courseId, auth);
        if (!course.getInstructorName().equals(instructor.getUsername())) {
            return ResponseEntity.badRequest().build();
        }
        
        mediaContentService.deleteMedia(materialId, instructor);
        return ResponseEntity.ok("Material deleted successfully");
    }
} 