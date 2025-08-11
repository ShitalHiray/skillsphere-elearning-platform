package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.QuizSubmissionRequest;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.QuizResult;
import com.skillsphere.backend.repository.CourseRepository;
import com.skillsphere.backend.repository.QuizResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestController {

    private final QuizResultRepository quizResultRepository;
    private final CourseRepository courseRepository;

    // Test endpoint to check if QuizResult table exists and is accessible
    @GetMapping("/quiz-results")
    public ResponseEntity<List<QuizResult>> testQuizResults() {
        try {
            List<QuizResult> results = quizResultRepository.findAll();
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    // Test endpoint to verify QuizSubmissionRequest format
    @PostMapping("/test-submission")
    public ResponseEntity<String> testSubmission(@RequestBody QuizSubmissionRequest submission) {
        try {
            System.out.println("=== TEST SUBMISSION ===");
            System.out.println("Submission: " + submission);
            if (submission.getAnswers() != null) {
                System.out.println("Answers count: " + submission.getAnswers().size());
                for (QuizSubmissionRequest.QuestionAnswer answer : submission.getAnswers()) {
                    System.out.println("Question ID: " + answer.getQuestionId() + ", Selected: " + answer.getSelectedOption());
                }
            }
            System.out.println("=== TEST SUBMISSION COMPLETE ===");
            return ResponseEntity.ok("Submission format is valid");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Submission format error: " + e.getMessage());
        }
    }

    @GetMapping("/courses")
    public ResponseEntity<List<Course>> getAllCourses() {
        List<Course> courses = courseRepository.findAll();
        System.out.println("=== TEST ENDPOINT - ALL COURSES ===");
        System.out.println("Total courses: " + courses.size());
        for (Course course : courses) {
            System.out.println("Course ID: " + course.getId() + 
                             ", Title: " + course.getTitle() + 
                             ", Instructor: " + course.getInstructor().getUsername());
        }
        System.out.println("=== END TEST ENDPOINT ===");
        return ResponseEntity.ok(courses);
    }
} 