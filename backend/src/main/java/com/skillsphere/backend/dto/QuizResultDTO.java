package com.skillsphere.backend.dto;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class QuizResultDTO {
    private Long id;
    private Long quizId;
    private String quizTitle;
    private int totalScore;
    private int totalQuestions;
    private int correctAnswers;
    private double percentage;
    private LocalDateTime submittedAt;
    private String studentName;
    private String studentEmail;
    private String courseTitle;
} 