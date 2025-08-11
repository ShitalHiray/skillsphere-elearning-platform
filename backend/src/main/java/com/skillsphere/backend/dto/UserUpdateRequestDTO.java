package com.skillsphere.backend.dto;

import com.skillsphere.backend.model.Role;
import lombok.Data;

@Data
public class UserUpdateRequestDTO {
    private String username;
    private String email;
    private Role role;
    private Boolean banned;
} 