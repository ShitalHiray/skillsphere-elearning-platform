package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.CourseRequestDTO;
import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/instructor/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    // ✅ Create new course with files (FormData)
    @PostMapping(value = "/with-files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CourseResponseDTO> createCourseWithFiles(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "durationMinutes", required = false) Integer durationMinutes,
            @RequestParam(value = "coverImage", required = false) MultipartFile coverImage,
            @RequestParam(value = "learningMaterials", required = false) MultipartFile[] learningMaterials,
            Authentication auth) {

        System.out.println("=== COURSE CREATION WITH FILES REQUEST RECEIVED ===");
        System.out.println("Authentication: " + (auth != null ? auth.getName() : "null"));
        System.out.println("Title: " + title);
        System.out.println("Description: " + description);
        System.out.println("Duration: " + durationMinutes);
        System.out.println("Cover Image: " + (coverImage != null ? coverImage.getOriginalFilename() : "null"));
        System.out.println("Learning Materials count: " + (learningMaterials != null ? learningMaterials.length : 0));
        
        CourseRequestDTO dto = new CourseRequestDTO();
        dto.setTitle(title);
        dto.setDescription(description);
        dto.setDurationMinutes(durationMinutes);
        
        CourseResponseDTO created = courseService.createCourseWithLearningMaterials(dto, coverImage, learningMaterials, auth);
        return ResponseEntity.ok(created);
    }

    // ✅ Create new course without files (JSON)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<CourseResponseDTO> createCourse(
            @RequestBody CourseRequestDTO requestDTO,
            Authentication auth) {

        System.out.println("=== COURSE CREATION JSON REQUEST RECEIVED ===");
        System.out.println("Authentication: " + (auth != null ? auth.getName() : "null"));
        System.out.println("Title: " + requestDTO.getTitle());
        System.out.println("Description: " + requestDTO.getDescription());
        
        CourseResponseDTO created = courseService.createCourse(requestDTO, auth);
        return ResponseEntity.ok(created);
    }

    // ✅ Update course
    @PutMapping("/{courseId}")
    public ResponseEntity<CourseResponseDTO> updateCourse(
            @PathVariable Long courseId,
            @RequestBody CourseRequestDTO requestDTO,
            Authentication auth) {

        CourseResponseDTO updated = courseService.updateCourse(courseId, requestDTO, auth);
        return ResponseEntity.ok(updated);
    }

    // ✅ Update course with files (FormData)
    @PutMapping(value = "/{courseId}/with-files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CourseResponseDTO> updateCourseWithFiles(
            @PathVariable Long courseId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam(value = "durationMinutes", required = false) Integer durationMinutes,
            @RequestParam(value = "coverImage", required = false) MultipartFile coverImage,
            @RequestParam(value = "learningMaterials", required = false) MultipartFile[] learningMaterials,
            Authentication auth) {

        System.out.println("=== COURSE UPDATE WITH FILES REQUEST RECEIVED ===");
        System.out.println("Course ID: " + courseId);
        System.out.println("Authentication: " + (auth != null ? auth.getName() : "null"));
        System.out.println("Title: " + title);
        System.out.println("Description: " + description);
        System.out.println("Duration: " + durationMinutes);
        System.out.println("Cover Image: " + (coverImage != null ? coverImage.getOriginalFilename() : "null"));
        System.out.println("Learning Materials count: " + (learningMaterials != null ? learningMaterials.length : 0));
        
        CourseRequestDTO dto = new CourseRequestDTO();
        dto.setTitle(title);
        dto.setDescription(description);
        dto.setDurationMinutes(durationMinutes);
        
        CourseResponseDTO updated = courseService.updateCourseWithLearningMaterials(courseId, dto, coverImage, learningMaterials, auth);
        return ResponseEntity.ok(updated);
    }

    // ✅ Delete course
    @DeleteMapping("/{courseId}")
    public ResponseEntity<String> deleteCourse(
            @PathVariable Long courseId,
            Authentication auth) {

        courseService.deleteCourse(courseId, auth);
        return ResponseEntity.ok("Course deleted successfully");
    }

    // ✅ Get instructor's all courses
    @GetMapping
    public ResponseEntity<List<CourseResponseDTO>> getInstructorCourses(Authentication auth) {
        List<CourseResponseDTO> courses = courseService.getInstructorCourses(auth);
        return ResponseEntity.ok(courses);
    }

    // ✅ Get course by ID
    @GetMapping("/{courseId}")
    public ResponseEntity<CourseResponseDTO> getCourseById(
            @PathVariable Long courseId,
            Authentication auth) {

        CourseResponseDTO course = courseService.getCourseById(courseId, auth);
        return ResponseEntity.ok(course);
    }
}
