package com.skillsphere.backend.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponseDTO {
    private String token;
    private String message;
    private String role;
    private String email;
    private String username;
} 