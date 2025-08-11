package com.skillsphere.backend.repository;

import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.QuizQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizQuestionRepository extends JpaRepository<QuizQuestion, Long> {

    List<QuizQuestion> findByQuiz(Quiz quiz);
}
