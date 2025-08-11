package com.skillsphere.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponseDTO {
    private Long id;
    private String title;
    private String description;
    private Integer durationMinutes;
    private String coverImagePath;
    private String instructorName;
    private Long instructorId;
    private Integer enrollmentCount;
    private Boolean isEnrolled;
    private Integer progressPercentage;
    private Boolean isCompleted;
}
