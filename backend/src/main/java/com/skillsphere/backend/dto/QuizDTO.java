package com.skillsphere.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class QuizDTO {
    private Long id;
    private String title;
    private String description;

    private int timeLimitMinutes;

    private LocalDateTime startTime;
    
    private LocalDateTime endTime;
    
    // Quiz scheduling field
    private Boolean isScheduled;

    private Long courseId;
    private String courseTitle;
    private String instructorName;

    private List<QuizQuestionDTO> questions;
    
    // Student-specific fields for quiz completion status
    private Boolean isCompleted;
    private Integer latestScore;
    private Integer attemptsCount;
    
    private LocalDateTime lastAttemptDate;
    
    // Availability status for time-based quizzes
    private Boolean isAvailable;
    
    // Course completion status (if student completed the entire course)
    private Boolean isCourseCompleted;
}
