package com.skillsphere.backend.dto;

import lombok.Data;

import java.util.List;

@Data
public class QuizSubmissionRequest {
    private List<QuestionAnswer> answers;
    
    public List<QuestionAnswer> getAnswers() {
        return answers;
    }
    
    public void setAnswers(List<QuestionAnswer> answers) {
        this.answers = answers;
    }
    
    public static class QuestionAnswer {
        private Long questionId;
        private String selectedOption;
        
        public Long getQuestionId() {
            return questionId;
        }
        
        public void setQuestionId(Long questionId) {
            this.questionId = questionId;
        }
        
        public String getSelectedOption() {
            return selectedOption;
        }
        
        public void setSelectedOption(String selectedOption) {
            this.selectedOption = selectedOption;
        }
    }
} 