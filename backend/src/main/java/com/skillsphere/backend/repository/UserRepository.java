package com.skillsphere.backend.repository;

import com.skillsphere.backend.model.User;
import com.skillsphere.backend.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    // ✅ Correct method for Enum-based Role
    long countByRole(Role role);
    List<User> findByRole(Role role);
    
    // Add method to find by username
    Optional<User> findByUsername(String username);
}
