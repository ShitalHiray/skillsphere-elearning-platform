package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.StatsDTO;
import com.skillsphere.backend.dto.UserUpdateRequestDTO;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.Role;
import java.util.List;

public interface AdminService {
    List<User> getAllUsers();
    User getUserById(Long id);
    User updateUser(Long id, UserUpdateRequestDTO updateRequest);
    void deleteUser(Long userId);
    User changeUserRole(Long userId, Role newRole);
    void banUser(Long userId);
    void unbanUser(Long userId);
    List<User> getUsersByRole(Role role);
    
    List<Course> getAllCourses();
    void deleteCourse(Long courseId);
    List<Quiz> getAllQuizzes();
    void deleteQuiz(Long quizId);
    StatsDTO getPlatformStats();
}
