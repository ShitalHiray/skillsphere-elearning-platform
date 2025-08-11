package com.skillsphere.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private String description;

    private int timeLimitMinutes; // Duration of quiz

    @Column(name = "start_time", columnDefinition = "TIMESTAMP WITHOUT TIME ZONE")
    private LocalDateTime startTime;

    @Column(name = "end_time", columnDefinition = "TIMESTAMP WITHOUT TIME ZONE")
    private LocalDateTime endTime;

    @ManyToOne
    @JoinColumn(name = "course_id")
    private Course course;

    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL)
    private List<QuizQuestion> questions;
}
