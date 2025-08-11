package com.skillsphere.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseStatsDTO {
    private Long courseId;
    private String courseTitle;
    private String courseDescription;
    private String coverImagePath;
    private Integer totalEnrollments;
    private Integer completedEnrollments;
    private Integer inProgressEnrollments;
    private Double averageProgress;
    private Integer totalMaterials;
    private Integer totalQuizzes;
} 