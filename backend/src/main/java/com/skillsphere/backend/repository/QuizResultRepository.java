package com.skillsphere.backend.repository;

import com.skillsphere.backend.model.QuizResult;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {
    
    List<QuizResult> findByUser(User user);
    
    List<QuizResult> findByUserOrderBySubmittedAtDesc(User user);
    
    List<QuizResult> findByQuizOrderBySubmittedAtDesc(Quiz quiz);
    
    boolean existsByQuizAndUser(Quiz quiz, User user);
    
    // Changed from QuizResult to List<QuizResult> to handle multiple attempts
    List<QuizResult> findByQuizAndUser(Quiz quiz, User user);
    
    // New method to get the latest result for a quiz-user combination
    @Query("SELECT qr FROM QuizResult qr WHERE qr.quiz = :quiz AND qr.user = :user ORDER BY qr.submittedAt DESC")
    List<QuizResult> findByQuizAndUserOrderBySubmittedAtDesc(@Param("quiz") Quiz quiz, @Param("user") User user);
    
    // New method to get the latest result for a quiz-user combination (returns Optional)
    @Query(value = "SELECT * FROM quiz_result WHERE quiz_id = :quizId AND user_id = :userId ORDER BY submitted_at DESC LIMIT 1", nativeQuery = true)
    Optional<QuizResult> findLatestByQuizAndUser(@Param("quizId") Long quizId, @Param("userId") Long userId);
    
    void deleteByQuiz(Quiz quiz);
} 