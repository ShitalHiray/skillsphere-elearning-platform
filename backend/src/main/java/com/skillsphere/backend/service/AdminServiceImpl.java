package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.StatsDTO;
import com.skillsphere.backend.dto.UserUpdateRequestDTO;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.Role;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.CourseRepository;
import com.skillsphere.backend.repository.EnrollmentRepository;
import com.skillsphere.backend.repository.QuizRepository;
import com.skillsphere.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepo;
    private final CourseRepository courseRepo;
    private final QuizRepository quizRepo;
    private final EnrollmentRepository enrollmentRepo;

    @Override
    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    @Override
    public User getUserById(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    @Override
    public User updateUser(Long id, UserUpdateRequestDTO updateRequest) {
        User user = getUserById(id);
        
        if (updateRequest.getUsername() != null) {
            user.setUsername(updateRequest.getUsername());
        }
        if (updateRequest.getEmail() != null) {
            user.setEmail(updateRequest.getEmail());
        }
        if (updateRequest.getRole() != null) {
            user.setRole(updateRequest.getRole());
        }
        if (updateRequest.getBanned() != null) {
            user.setBanned(updateRequest.getBanned());
        }
        
        return userRepo.save(user);
    }

    @Override
    public void deleteUser(Long userId) {
        if (!userRepo.existsById(userId)) {
            throw new RuntimeException("User not found");
        }
        userRepo.deleteById(userId);
    }

    @Override
    public User changeUserRole(Long userId, Role newRole) {
        User user = getUserById(userId);
        user.setRole(newRole);
        return userRepo.save(user);
    }

    @Override
    public void banUser(Long userId) {
        User user = getUserById(userId);
        user.setBanned(true);
        userRepo.save(user);
    }

    @Override
    public void unbanUser(Long userId) {
        User user = getUserById(userId);
        user.setBanned(false);
        userRepo.save(user);
    }

    @Override
    public List<User> getUsersByRole(Role role) {
        return userRepo.findByRole(role);
    }

    @Override
    public List<Course> getAllCourses() {
        return courseRepo.findAll();
    }

    @Override
    public void deleteCourse(Long courseId) {
        if (!courseRepo.existsById(courseId)) {
            throw new RuntimeException("Course not found");
        }
        courseRepo.deleteById(courseId);
    }

    @Override
    public List<Quiz> getAllQuizzes() {
        return quizRepo.findAll();
    }

    @Override
    public void deleteQuiz(Long quizId) {
        if (!quizRepo.existsById(quizId)) {
            throw new RuntimeException("Quiz not found");
        }
        quizRepo.deleteById(quizId);
    }

    @Override
    public StatsDTO getPlatformStats() {
        long totalUsers = userRepo.count();
        long totalInstructors = userRepo.countByRole(Role.INSTRUCTOR);
        long totalStudents = userRepo.countByRole(Role.STUDENT);
        // Active students = students who are not banned
        long activeStudents = userRepo.findByRole(Role.STUDENT).stream()
                .filter(user -> !Boolean.TRUE.equals(user.getBanned()))
                .count();
        long totalCourses = courseRepo.count();
        long totalQuizzes = quizRepo.count();
        long totalEnrollments = enrollmentRepo.count();

        System.out.println("=== PLATFORM STATS ===");
        System.out.println("Total Users: " + totalUsers);
        System.out.println("Total Students: " + totalStudents);
        System.out.println("Active Students: " + activeStudents);
        System.out.println("Total Courses: " + totalCourses);
        System.out.println("Total Quizzes: " + totalQuizzes);
        System.out.println("Total Enrollments: " + totalEnrollments);

        return StatsDTO.builder()
                .totalUsers(totalUsers)
                .totalInstructors(totalInstructors)
                .totalStudents(totalStudents)
                .activeStudents(activeStudents)
                .totalCourses(totalCourses)
                .totalQuizzes(totalQuizzes)
                .totalEnrollments(totalEnrollments)
                .build();
    }
}
