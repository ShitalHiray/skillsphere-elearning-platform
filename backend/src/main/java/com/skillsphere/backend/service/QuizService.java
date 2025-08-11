package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.QuizDTO;
import com.skillsphere.backend.dto.QuizResultDTO;
import com.skillsphere.backend.dto.QuizSubmissionRequest;
import com.skillsphere.backend.model.User;

import java.util.List;

public interface QuizService {

    /**
     * Create a new quiz for a course.
     * Only allowed by instructor who owns the course.
     */
    QuizDTO createQuiz(Long courseId, QuizDTO quizDTO, User instructor);

    /**
     * Get all quizzes by instructor (optional).
     */
    List<QuizDTO> getQuizzesByInstructor(User instructor);

    /**
     * Get quizzes for a specific course.
     */
    List<QuizDTO> getQuizzesByCourse(Long courseId, User instructor);
    
    QuizDTO updateQuiz(Long quizId, QuizDTO updatedQuizDTO, User instructor);

    /**
     * Delete a quiz.
     * Only allowed by instructor who owns the course.
     */
    void deleteQuiz(Long quizId, User instructor);

    /**
     * Get quiz by ID.
     * Only allowed by instructor who owns the course.
     */
    QuizDTO getQuizById(Long quizId, User instructor);

    /**
     * Get quiz results for a specific quiz.
     * Only allowed by instructor who owns the course.
     */
    List<QuizResultDTO> getQuizResults(Long quizId, User instructor);

    /**
     * Get all quiz results for instructor's courses.
     */
    List<QuizResultDTO> getAllQuizResultsForInstructor(User instructor);

    /**
     * Get all quizzes for admin.
     */
    List<QuizDTO> getAllQuizzesForAdmin();

    // Student methods
    List<QuizDTO> getAvailableQuizzesForStudent(User student);
    
    QuizDTO getQuizForStudent(Long quizId, User student);
    
    QuizResultDTO submitQuiz(Long quizId, QuizSubmissionRequest submission, User student);
    
    List<QuizResultDTO> getStudentQuizResults(User student);
    
    QuizResultDTO getQuizResultById(Long resultId, User student);
    
    // Debug method for repository access
    com.skillsphere.backend.repository.QuizRepository getQuizRepository();
}
