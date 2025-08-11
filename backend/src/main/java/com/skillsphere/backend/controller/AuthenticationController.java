package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.AuthResponseDTO;
import com.skillsphere.backend.dto.LoginRequest;
import com.skillsphere.backend.dto.RegisterRequest;
import com.skillsphere.backend.model.Role;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.UserRepository;
import com.skillsphere.backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import com.skillsphere.backend.service.CustomUserDetailsService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthenticationController {

    private final AuthenticationManager authManager;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final CustomUserDetailsService customUserDetailsService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            System.out.println("Login attempt for email: " + request.getEmail());
            
            Authentication authentication = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getEmail(), request.getPassword()
                )
            );

            User user = userRepo.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String token = jwtUtil.generateToken(user);

            AuthResponseDTO response = AuthResponseDTO.builder()
                    .token(token)
                    .message("Login successful")
                    .role(user.getRole().name())
                    .email(user.getEmail())
                    .username(user.getUsername())
                    .build();

            System.out.println("Login successful for user: " + user.getUsername() + " with role: " + user.getRole());
            return ResponseEntity.ok(response);
        } catch (BadCredentialsException e) {
            System.out.println("Login failed for email: " + request.getEmail() + " - Bad credentials");
            return ResponseEntity.status(401).body("Invalid email or password");
        } catch (Exception e) {
            System.out.println("Login error: " + e.getMessage());
            return ResponseEntity.status(500).body("Login failed: " + e.getMessage());
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail())) {
            return ResponseEntity.badRequest().body("Email already exists");
        }

        // Default role for all new users
        Role role = Role.STUDENT;

        User user = User.builder()
            .email(req.getEmail())
            .username(req.getUsername())
            .password(passwordEncoder.encode(req.getPassword()))
            .role(role)
            .build();

        userRepo.save(user);
        
        AuthResponseDTO response = AuthResponseDTO.builder()
                .message("User registered successfully")
                .role(user.getRole().name())
                .email(user.getEmail())
                .username(user.getUsername())
                .build();
                
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                
                // Validate the token first
                if (!jwtUtil.validateToken(token)) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
                }
                
                // Extract username from the old token
                String username = jwtUtil.extractUsername(token);
                
                // Load user details
                UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);
                
                // Get the role from the token
                String role = jwtUtil.extractRole(token);
                
                // Generate new token using the correct method
                String newToken = jwtUtil.generateToken(username, role);
                
                // Create response using builder pattern
                AuthResponseDTO response = AuthResponseDTO.builder()
                    .token(newToken)
                    .message("Token refreshed successfully")
                    .role(role)
                    .email(username) // username is actually the email in this context
                    .username(jwtUtil.extractUserUsername(token))
                    .build();
                
                return ResponseEntity.ok(response);
            }
            return ResponseEntity.badRequest().body("Invalid authorization header");
        } catch (Exception e) {
            System.out.println("Token refresh error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
        }
    }
}
