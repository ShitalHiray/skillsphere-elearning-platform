package com.skillsphere.backend.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillsphere.backend.dto.CourseResponseDTO;
import com.skillsphere.backend.dto.QuizDTO;
import com.skillsphere.backend.dto.StatsDTO;
import com.skillsphere.backend.dto.UserDTO;
import com.skillsphere.backend.dto.UserUpdateRequestDTO;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Role;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.service.AdminService;
import com.skillsphere.backend.service.QuizService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final QuizService quizService;

    // ✅ Get all users
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        List<User> users = adminService.getAllUsers();
        List<UserDTO> userDTOs = users.stream().map(this::mapToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(userDTOs);
    }

    // ✅ Get user by ID
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        User user = adminService.getUserById(id);
        return ResponseEntity.ok(mapToDTO(user));
    }

    // ✅ Update user (role, username, email)
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/users/{id}")
    public ResponseEntity<UserDTO> updateUser(
            @PathVariable Long id,
            @RequestBody UserUpdateRequestDTO updateRequest) {
        User updatedUser = adminService.updateUser(id, updateRequest);
        return ResponseEntity.ok(mapToDTO(updatedUser));
    }

    // ✅ Delete user
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok("User deleted successfully");
    }

    // ✅ Change user role
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserDTO> changeUserRole(
            @PathVariable Long id,
            @RequestParam Role newRole) {
        User updatedUser = adminService.changeUserRole(id, newRole);
        return ResponseEntity.ok(mapToDTO(updatedUser));
    }

    // ✅ Ban/Unban user
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/users/{id}/ban")
    public ResponseEntity<String> banUser(@PathVariable Long id) {
        adminService.banUser(id);
        return ResponseEntity.ok("User banned successfully");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/users/{id}/unban")
    public ResponseEntity<String> unbanUser(@PathVariable Long id) {
        adminService.unbanUser(id);
        return ResponseEntity.ok("User unbanned successfully");
    }

    // ✅ Get all courses
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/courses")
    public ResponseEntity<List<CourseResponseDTO>> getAllCourses() {
        List<Course> courses = adminService.getAllCourses();
        List<CourseResponseDTO> courseDTOs = courses.stream()
                .map(this::mapToCourseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(courseDTOs);
    }

    //  Delete course
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/courses/{id}")
    public ResponseEntity<String> deleteCourse(@PathVariable Long id) {
        adminService.deleteCourse(id);
        return ResponseEntity.ok("Course deleted successfully");
    }

    //  Get all quizzes
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/quizzes")
    public ResponseEntity<List<QuizDTO>> getAllQuizzes() {
        List<QuizDTO> quizzes = quizService.getAllQuizzesForAdmin();
        return ResponseEntity.ok(quizzes);
    }

    // Delete quiz
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<String> deleteQuiz(@PathVariable Long id) {
        try {
            System.out.println("Admin attempting to delete quiz with ID: " + id);
            quizService.deleteQuiz(id, null); // Admin can delete any quiz
            System.out.println("Quiz deleted successfully by admin");
            return ResponseEntity.ok("Quiz deleted successfully");
        } catch (Exception e) {
            System.err.println("Error deleting quiz: " + e.getMessage());
            e.printStackTrace();
            throw e; // Re-throw to let GlobalExceptionHandler handle it
        }
    }

    // ✅ Get platform-wide stats
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats")
    public ResponseEntity<StatsDTO> getPlatformStats() {
        StatsDTO stats = adminService.getPlatformStats();
        return ResponseEntity.ok(stats);
    }

    // ✅ Get users by role
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users/role/{role}")
    public ResponseEntity<List<UserDTO>> getUsersByRole(@PathVariable Role role) {
        List<User> users = adminService.getUsersByRole(role);
        List<UserDTO> userDTOs = users.stream().map(this::mapToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(userDTOs);
    }

    // Recent Activity endpoint
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, String>>> getRecentActivity() {
        List<Map<String, String>> activity = new ArrayList<>();
        Map<String, String> a1 = new HashMap<>();
        a1.put("type", "user");
        a1.put("message", "New student registered: John Doe");
        a1.put("time", "2 minutes ago");
        activity.add(a1);
        Map<String, String> a2 = new HashMap<>();
        a2.put("type", "course");
        a2.put("message", "New course created: React Fundamentals");
        a2.put("time", "1 hour ago");
        activity.add(a2);
        Map<String, String> a3 = new HashMap<>();
        a3.put("type", "quiz");
        a3.put("message", "Quiz completed: JavaScript Basics");
        a3.put("time", "3 hours ago");
        activity.add(a3);
        Map<String, String> a4 = new HashMap<>();
        a4.put("type", "user");
        a4.put("message", "New instructor joined: Jane Smith");
        a4.put("time", "1 day ago");
        activity.add(a4);
        return ResponseEntity.ok(activity);
    }

    // 🔁 Helper: map User to UserDTO
    private UserDTO mapToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        dto.setBanned(user.getBanned());
        return dto;
    }

    // 🔁 Helper: map Course to CourseResponseDTO
    private CourseResponseDTO mapToCourseDTO(Course course) {
        return CourseResponseDTO.builder()
                .id(course.getId())
                .title(course.getTitle())
                .description(course.getDescription())
                .instructorId(course.getInstructor().getId())
                .instructorName(course.getInstructor().getUsername())
                .build();
    }
}
