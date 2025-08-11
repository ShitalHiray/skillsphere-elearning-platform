package com.skillsphere.backend.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StatsDTO {
    private long totalUsers;
    private long totalInstructors;
    private long totalStudents;
    private long activeStudents;
    private long totalCourses;
    private long totalQuizzes;
    private long totalEnrollments;
}
