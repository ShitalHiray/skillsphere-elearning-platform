package com.skillsphere.backend.config;

import com.skillsphere.backend.model.Role;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Only create users if the database is empty
        if (userRepository.count() == 0) {
            createTestUsers();
        }
    }

    private void createTestUsers() {
        // Create Admin user
        User admin = User.builder()
                .email("admin@mail.com")
                .username("admin")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .banned(false)
                .build();
        userRepository.save(admin);

        // Create Instructor user
        User instructor = User.builder()
                .email("instructor@mail.com")
                .username("instructor")
                .password(passwordEncoder.encode("instructor123"))
                .role(Role.INSTRUCTOR)
                .banned(false)
                .build();
        userRepository.save(instructor);

        // Create Student user
        User student = User.builder()
                .email("student@mail.com")
                .username("student")
                .password(passwordEncoder.encode("student123"))
                .role(Role.STUDENT)
                .banned(false)
                .build();
        userRepository.save(student);

        // Create another test user
        User tejas = User.builder()
                .email("tejas@mail.com")
                .username("tejas")
                .password(passwordEncoder.encode("tejas123"))
                .role(Role.STUDENT)
                .banned(false)
                .build();
        userRepository.save(tejas);

        System.out.println("✅ Test users created successfully!");
        System.out.println("📧 Admin: admin@mail.com / admin123");
        System.out.println("📧 Instructor: instructor@mail.com / instructor123");
        System.out.println("📧 Student: student@mail.com / student123");
        System.out.println("📧 Tejas: tejas@mail.com / tejas123");
    }
} 