package com.skillsphere.backend.service;

import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + email));
    }

    @Override
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public void deleteUser(Long userId) {
        userRepository.deleteById(userId);
    }

    @Override
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        System.out.println("=== CHANGE PASSWORD SERVICE ===");
        System.out.println("User ID: " + userId);
        
        // Get user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        
        System.out.println("User found: " + user.getUsername());
        
        // Verify current password
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            System.out.println("Current password verification failed");
            throw new IllegalArgumentException("Current password is incorrect");
        }
        
        System.out.println("Current password verified successfully");
        
        // Encode and set new password
        String encodedNewPassword = passwordEncoder.encode(newPassword);
        user.setPassword(encodedNewPassword);
        
        // Save updated user
        User savedUser = userRepository.save(user);
        System.out.println("Password changed successfully for user: " + savedUser.getUsername());
        
        System.out.println("=== CHANGE PASSWORD SERVICE COMPLETE ===");
    }

    // You can implement ban/unban later if needed
}
