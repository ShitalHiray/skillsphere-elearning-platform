package com.skillsphere.backend.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class QuizSummaryDTO {
	private Long id;
    private String title;
}
