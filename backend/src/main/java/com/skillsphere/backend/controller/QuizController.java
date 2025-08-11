package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.QuizDTO;
import com.skillsphere.backend.dto.QuizResultDTO;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.service.QuizService;
import com.skillsphere.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/instructor/quizzes")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;
    private final UserService userService;

    // ✅ 1. Create a quiz for a course
    @PostMapping("/course/{courseId}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<QuizDTO> createQuiz(
            @PathVariable Long courseId,
            @RequestBody QuizDTO quizDTO,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        System.out.println("=== QUIZ CONTROLLER - CREATE QUIZ ===");
        System.out.println("Course ID: " + courseId);
        System.out.println("Quiz Title: " + quizDTO.getTitle());
        System.out.println("Questions count: " + (quizDTO.getQuestions() != null ? quizDTO.getQuestions().size() : 0));
        
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        System.out.println("Instructor: " + instructor.getUsername());
        
        QuizDTO created = quizService.createQuiz(courseId, quizDTO, instructor);
        System.out.println("Quiz created with ID: " + created.getId());
        System.out.println("=== QUIZ CONTROLLER - CREATE QUIZ COMPLETE ===");
        
        return ResponseEntity.ok(created);
    }

    // ✅ 2. Get all quizzes by course
    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<QuizDTO>> getQuizzesByCourse(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        List<QuizDTO> quizzes = quizService.getQuizzesByCourse(courseId, instructor);
        return ResponseEntity.ok(quizzes);
    }

    // ✅ 3. Get all quizzes by instructor
    @GetMapping
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<QuizDTO>> getQuizzesByInstructor(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        System.out.println("=== QUIZ CONTROLLER - GET QUIZZES BY INSTRUCTOR ===");
        System.out.println("User: " + userDetails.getUsername());
        
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        System.out.println("Instructor found: " + instructor.getUsername());
        
        List<QuizDTO> quizzes = quizService.getQuizzesByInstructor(instructor);
        System.out.println("Returning " + quizzes.size() + " quizzes");
        System.out.println("=== QUIZ CONTROLLER - GET QUIZZES BY INSTRUCTOR COMPLETE ===");
        
        return ResponseEntity.ok(quizzes);
    }
    
    // ✅ 4. Update quiz
    @PutMapping("/{quizId}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<QuizDTO> updateQuiz(
            @PathVariable Long quizId,
            @RequestBody QuizDTO quizDTO,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        System.out.println("=== QUIZ CONTROLLER - UPDATE QUIZ ===");
        System.out.println("Quiz ID: " + quizId);
        System.out.println("User: " + userDetails.getUsername());
        System.out.println("Quiz Title: " + quizDTO.getTitle());
        System.out.println("Quiz Description: " + quizDTO.getDescription());
        System.out.println("Questions count: " + (quizDTO.getQuestions() != null ? quizDTO.getQuestions().size() : 0));
        
        try {
            User instructor = userService.getUserByEmail(userDetails.getUsername());
            System.out.println("Instructor: " + instructor.getUsername());
            
            QuizDTO updated = quizService.updateQuiz(quizId, quizDTO, instructor);
            System.out.println("Quiz updated successfully with ID: " + updated.getId());
            System.out.println("=== QUIZ CONTROLLER - UPDATE QUIZ COMPLETE ===");
            
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            System.err.println("Error updating quiz: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // ✅ 5. Delete quiz
    @DeleteMapping("/{quizId}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<String> deleteQuiz(
            @PathVariable Long quizId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        quizService.deleteQuiz(quizId, instructor);
        return ResponseEntity.ok("Quiz deleted successfully");
    }

    // ✅ 6. Get quiz by ID
    @GetMapping("/{quizId}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<QuizDTO> getQuizById(
            @PathVariable Long quizId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        QuizDTO quiz = quizService.getQuizById(quizId, instructor);
        return ResponseEntity.ok(quiz);
    }

    // ✅ 7. Get quiz results for a specific quiz
    @GetMapping("/{quizId}/results")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<QuizResultDTO>> getQuizResults(
            @PathVariable Long quizId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        List<QuizResultDTO> results = quizService.getQuizResults(quizId, instructor);
        return ResponseEntity.ok(results);
    }

    // ✅ 8. Get all quiz results for instructor's courses
    @GetMapping("/results")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<QuizResultDTO>> getAllQuizResults(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User instructor = userService.getUserByEmail(userDetails.getUsername());
        List<QuizResultDTO> results = quizService.getAllQuizResultsForInstructor(instructor);
        return ResponseEntity.ok(results);
    }
}
