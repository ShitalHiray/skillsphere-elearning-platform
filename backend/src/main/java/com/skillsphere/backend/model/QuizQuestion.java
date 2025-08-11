package com.skillsphere.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String question;

    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;

    private String correctOption; // e.g., "A", "B", "C", "D"

    @ManyToOne
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    public String getQuestion() {
        return this.question;
    }

}
