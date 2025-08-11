package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.ChangePasswordDTO;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {
    
    private final UserService userService;
    
    // Simple test endpoint for debugging
    @GetMapping("/test")
    public ResponseEntity<String> testEndpoint() {
        System.out.println("=== USER CONTROLLER TEST ENDPOINT CALLED ===");
        return ResponseEntity.ok("UserController is working!");
    }
    
    /**
     * Change user password
     */
    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(
            @Valid @RequestBody ChangePasswordDTO changePasswordDTO,
            Authentication authentication) {
        
        System.out.println("=== USER CONTROLLER - CHANGE PASSWORD ===");
        System.out.println("User: " + authentication.getName());
        
        try {
            // Validate request data
            if (changePasswordDTO.getCurrentPassword() == null || changePasswordDTO.getCurrentPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Current password is required");
            }
            if (changePasswordDTO.getNewPassword() == null || changePasswordDTO.getNewPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("New password is required");
            }
            if (changePasswordDTO.getConfirmPassword() == null || changePasswordDTO.getConfirmPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Confirm password is required");
            }
            
            // Get current user
            User currentUser = userService.getUserByEmail(authentication.getName());
            System.out.println("Current user: " + currentUser.getUsername());
            
            // Validate that new password and confirm password match
            if (!changePasswordDTO.getNewPassword().equals(changePasswordDTO.getConfirmPassword())) {
                System.out.println("New password and confirm password do not match");
                return ResponseEntity.badRequest().body("New password and confirm password do not match");
            }
            
            // Check if new password is different from current
            if (changePasswordDTO.getCurrentPassword().equals(changePasswordDTO.getNewPassword())) {
                System.out.println("New password cannot be the same as current password");
                return ResponseEntity.badRequest().body("New password must be different from current password");
            }
            
            // Change password
            userService.changePassword(
                currentUser.getId(),
                changePasswordDTO.getCurrentPassword(),
                changePasswordDTO.getNewPassword()
            );
            
            System.out.println("Password changed successfully for user: " + currentUser.getUsername());
            return ResponseEntity.ok("Password changed successfully");
            
        } catch (IllegalArgumentException e) {
            System.err.println("Password change failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            System.err.println("Unexpected error during password change: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Internal server error");
        }
    }
    
    /**
     * Get current user profile
     */
    @GetMapping("/profile")
    public ResponseEntity<User> getCurrentUserProfile(Authentication authentication) {
        try {
            User user = userService.getUserByEmail(authentication.getName());
            // Remove password from response for security
            user.setPassword(null);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
}
