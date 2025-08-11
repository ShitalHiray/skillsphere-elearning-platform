package com.skillsphere.backend.dto;

import lombok.Data;

@Data
public class CourseRequestDTO {
    private String title;
    private String description;
    private Integer durationMinutes;
}
