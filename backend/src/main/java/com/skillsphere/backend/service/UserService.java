package com.skillsphere.backend.service;

import com.skillsphere.backend.model.User;

import java.util.List;
import java.util.Optional;

public interface UserService {

    /**
     * Returns a User by email.
     *
     * @param email the email of the user
     * @return User object
     * @throws IllegalArgumentException if user not found
     */
    User getUserByEmail(String email);

    /**
     * Returns user by ID.
     */
    Optional<User> getUserById(Long id);

    /**
     * Returns all users (for admin usage).
     */
    List<User> getAllUsers();

    /**
     * Deletes user by ID (admin action).
     */
    void deleteUser(Long userId);

    /**
     * Bans or unbans a user.
     */
   // void setUserBanned(Long userId, boolean banned);

    /**
     * Changes user password after validating current password.
     * 
     * @param userId the user ID
     * @param currentPassword the current password
     * @param newPassword the new password
     * @throws IllegalArgumentException if current password is incorrect
     */
    void changePassword(Long userId, String currentPassword, String newPassword);
}
