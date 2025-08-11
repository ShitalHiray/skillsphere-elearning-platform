package com.skillsphere.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompletedCourseDTO {
    private Long id;
    private String title;
    private String description;
    private String instructorName;
    private Long instructorId;
    private String coverImagePath;
    private LocalDate enrollmentDate;
    private LocalDate completionDate;
    private Integer progressPercentage;
    private Integer totalMaterials;
    private Integer completedMaterials;
    private Integer totalQuizzes;
    private Integer completedQuizzes;
} 