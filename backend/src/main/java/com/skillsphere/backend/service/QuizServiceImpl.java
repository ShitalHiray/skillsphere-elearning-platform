package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.QuizDTO;
import com.skillsphere.backend.dto.QuizQuestionDTO;
import com.skillsphere.backend.dto.QuizResultDTO;
import com.skillsphere.backend.dto.QuizSubmissionRequest;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Enrollment;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.QuizQuestion;
import com.skillsphere.backend.model.QuizResult;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.CourseRepository;
import com.skillsphere.backend.repository.EnrollmentRepository;
import com.skillsphere.backend.repository.QuizQuestionRepository;
import com.skillsphere.backend.repository.QuizRepository;
import com.skillsphere.backend.repository.QuizResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizServiceImpl implements QuizService {

    private final CourseRepository courseRepository;
    private final QuizRepository quizRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizResultRepository quizResultRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Override
    @Transactional
    public QuizDTO createQuiz(Long courseId, QuizDTO quizDTO, User instructor) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Unauthorized access to course");
        }

        Quiz quiz = Quiz.builder()
                .title(quizDTO.getTitle())
                .description(quizDTO.getDescription())
                .timeLimitMinutes(quizDTO.getTimeLimitMinutes())
                .startTime(quizDTO.getStartTime())
                .endTime(quizDTO.getEndTime())
                .course(course)
                .build();

        Quiz savedQuiz = quizRepository.save(quiz);

        if (quizDTO.getQuestions() != null) {
            for (QuizQuestionDTO questionDTO : quizDTO.getQuestions()) {
                QuizQuestion question = QuizQuestion.builder()
                        .question(questionDTO.getQuestion())
                        .optionA(questionDTO.getOptionA())
                        .optionB(questionDTO.getOptionB())
                        .optionC(questionDTO.getOptionC())
                        .optionD(questionDTO.getOptionD())
                        .correctOption(questionDTO.getCorrectOption())
                        .quiz(savedQuiz)
                        .build();
                quizQuestionRepository.save(question);
            }
        }

        return mapToDTO(savedQuiz);
    }

    @Override
    @Transactional
    public QuizDTO updateQuiz(Long quizId, QuizDTO updatedQuizDTO, User instructor) {
        Quiz existingQuiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));

        if (!existingQuiz.getCourse().getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Unauthorized access to quiz");
        }

        // Update basic quiz information
        existingQuiz.setTitle(updatedQuizDTO.getTitle());
        existingQuiz.setDescription(updatedQuizDTO.getDescription());
        existingQuiz.setTimeLimitMinutes(updatedQuizDTO.getTimeLimitMinutes());
        existingQuiz.setStartTime(updatedQuizDTO.getStartTime());
        existingQuiz.setEndTime(updatedQuizDTO.getEndTime());

        // Delete existing questions
        quizQuestionRepository.deleteAll(existingQuiz.getQuestions());

        // Add new questions
        if (updatedQuizDTO.getQuestions() != null) {
            for (QuizQuestionDTO questionDTO : updatedQuizDTO.getQuestions()) {
                QuizQuestion question = QuizQuestion.builder()
                        .question(questionDTO.getQuestion())
                        .optionA(questionDTO.getOptionA())
                        .optionB(questionDTO.getOptionB())
                        .optionC(questionDTO.getOptionC())
                        .optionD(questionDTO.getOptionD())
                        .correctOption(questionDTO.getCorrectOption())
                        .quiz(existingQuiz)
                        .build();
                quizQuestionRepository.save(question);
            }
        }

        Quiz updatedQuiz = quizRepository.save(existingQuiz);
        return mapToDTO(updatedQuiz);
    }

    @Override
    public List<QuizDTO> getQuizzesByInstructor(User instructor) {
        List<Quiz> quizzes = quizRepository.findByCourseInstructor(instructor);
        List<QuizDTO> quizDTOs = new ArrayList<>();

        for (Quiz quiz : quizzes) {
            quizDTOs.add(mapToDTO(quiz));
        }

        return quizDTOs;
    }

    @Override
    public List<QuizDTO> getQuizzesByCourse(Long courseId, User instructor) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // Allow admin users (instructor == null) to access any course quizzes
        // For regular instructors, check if they own the course
        if (instructor != null && !course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Unauthorized access to course quizzes");
        }

        List<Quiz> quizzes = quizRepository.findByCourse(course);
        List<QuizDTO> quizDTOs = new ArrayList<>();

        for (Quiz quiz : quizzes) {
            quizDTOs.add(mapToDTO(quiz));
        }

        return quizDTOs;
    }

    // Student methods
    @Override
    public List<QuizDTO> getAvailableQuizzesForStudent(User student) {
        // Get all courses the student is enrolled in
        List<Long> enrolledCourseIds = enrollmentRepository.findByStudentId(student.getId())
                .stream()
                .map(enrollment -> enrollment.getCourse().getId())
                .collect(Collectors.toList());

        if (enrolledCourseIds.isEmpty()) {
            return new ArrayList<>();
        }

        // Get all quizzes for enrolled courses
        List<Quiz> quizzes = quizRepository.findByCourseIdIn(enrolledCourseIds);
        
        // Get quiz results for this student to determine completion status
        List<QuizResult> studentResults = quizResultRepository.findByUser(student);
        Map<Long, QuizResult> quizResultsMap = studentResults.stream()
                .collect(Collectors.groupingBy(
                    result -> result.getQuiz().getId(),
                    Collectors.collectingAndThen(
                        Collectors.maxBy(Comparator.comparing(QuizResult::getSubmittedAt)),
                        opt -> opt.orElse(null)
                    )
                ));
        
        // MODIFIED TIME-BASED ACCESS CONTROL: Show all quizzes with availability status
        List<Quiz> availableQuizzes = quizzes.stream()
                .filter(quiz -> {
                    try {
                        boolean isAvailable = isQuizAvailable(quiz);
                        boolean isCompleted = quizResultsMap.containsKey(quiz.getId());
                        boolean isScheduled = (quiz.getStartTime() != null || quiz.getEndTime() != null);
                        
                        // Check if the course is completed by student
                        boolean courseCompleted = enrollmentRepository.findByStudentIdAndCourseId(student.getId(), quiz.getCourse().getId())
                                .map(enrollment -> Boolean.TRUE.equals(enrollment.getIsCompleted()))
                                .orElse(false);
                        
                        // MODIFIED ACCESS RULES: Show scheduled quizzes even if not yet started
                        boolean shouldShow = false;
                        
                        if (!isScheduled) {
                            // Non-scheduled quizzes are always available
                            shouldShow = true;
                        } else {
                            // Scheduled quizzes - show them but indicate availability status
                            shouldShow = true; // Always show scheduled quizzes to students
                        }
                        
                        // Override for completed quizzes - allow viewing past attempts
                        if (isCompleted) {
                            shouldShow = true;
                        }
                        
                        return shouldShow;
                        
                    } catch (Exception e) {
                        // In case of error, don't show quiz
                        return false;
                    }
                })
                .collect(java.util.stream.Collectors.toList());
        
        return availableQuizzes.stream()
                .map(quiz -> {
                    QuizDTO dto = mapToDTO(quiz);
                    QuizResult latestResult = quizResultsMap.get(quiz.getId());
                    
                    // Set completion status
                    if (latestResult != null) {
                        dto.setIsCompleted(true);
                        dto.setLatestScore(latestResult.getTotalScore());
                        dto.setAttemptsCount((int) studentResults.stream()
                                .filter(result -> result.getQuiz().getId().equals(quiz.getId()))
                                .count());
                        dto.setLastAttemptDate(latestResult.getSubmittedAt());
                    } else {
                        dto.setIsCompleted(false);
                        dto.setLatestScore(0);
                        dto.setAttemptsCount(0);
                        dto.setLastAttemptDate(null);
                    }
                    
                    // Set availability status for frontend
                    boolean isCurrentlyAvailable = isQuizAvailable(quiz);
                    dto.setIsAvailable(isCurrentlyAvailable);
                    
                    // Check if course is completed (for frontend display logic)
                    boolean courseCompleted = enrollmentRepository.findByStudentIdAndCourseId(student.getId(), quiz.getCourse().getId())
                            .map(enrollment -> Boolean.TRUE.equals(enrollment.getIsCompleted()))
                            .orElse(false);
                    
                    // Set course completion status in DTO
                    dto.setIsCourseCompleted(courseCompleted);
                    
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public QuizDTO getQuizForStudent(Long quizId, User student) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));
        
        // Check if student is enrolled in the course
        boolean isEnrolled = enrollmentRepository.existsByStudentIdAndCourseId(
                student.getId(), quiz.getCourse().getId());
        
        if (!isEnrolled) {
            throw new SecurityException("You are not enrolled in this course");
        }

        // STRICT TIME-BASED ACCESS CONTROL
        boolean isAvailable = isQuizAvailable(quiz);
        boolean hasCompleted = quizResultRepository.existsByQuizAndUser(quiz, student);
        boolean courseCompleted = enrollmentRepository.findByStudentIdAndCourseId(student.getId(), quiz.getCourse().getId())
                .map(enrollment -> Boolean.TRUE.equals(enrollment.getIsCompleted()))
                .orElse(false);
        boolean isScheduled = (quiz.getStartTime() != null || quiz.getEndTime() != null);
        
        // STRICT ACCESS RULES:
        if (isScheduled && !isAvailable && !hasCompleted) {
            java.time.LocalDateTime now = java.time.ZonedDateTime.now(java.time.ZoneId.systemDefault()).toLocalDateTime();
            
            if (quiz.getStartTime() != null && now.isBefore(quiz.getStartTime())) {
                throw new IllegalStateException("Quiz hasn't started yet. Please wait until " + quiz.getStartTime());
            }
            
            if (quiz.getEndTime() != null && now.isAfter(quiz.getEndTime())) {
                throw new IllegalStateException("Quiz has ended. Submission window closed at " + quiz.getEndTime());
            }
        }

        QuizDTO result = mapToDTO(quiz);
        return result;
    }

    @Override
    @Transactional
    public QuizResultDTO submitQuiz(Long quizId, QuizSubmissionRequest submission, User student) {
        try {
            Quiz quiz = quizRepository.findById(quizId)
                    .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));

            // Check if student is enrolled
            boolean isEnrolled = enrollmentRepository.existsByStudentIdAndCourseId(
                    student.getId(), quiz.getCourse().getId());
            
            if (!isEnrolled) {
                throw new SecurityException("You are not enrolled in this course");
            }

            // RELAXED SUBMISSION: Allow submission for enrolled students with warnings
            boolean isAvailable = isQuizAvailable(quiz);
            boolean hasCompleted = quizResultRepository.existsByQuizAndUser(quiz, student);
            boolean courseCompleted = enrollmentRepository.findByStudentIdAndCourseId(student.getId(), quiz.getCourse().getId())
                    .map(enrollment -> Boolean.TRUE.equals(enrollment.getIsCompleted()))
                    .orElse(false);
            
            // Check if quiz is scheduled (has start/end times)
            boolean isScheduled = quiz.getStartTime() != null || quiz.getEndTime() != null;
            
            // More relaxed submission logic - only block if quiz hasn't started and course not completed
        // STRICT TIME-BASED SUBMISSION CONTROL
        
        // STRICT SUBMISSION RULES:
        if (isScheduled && !isAvailable) {
            java.time.LocalDateTime now = java.time.ZonedDateTime.now(java.time.ZoneId.systemDefault()).toLocalDateTime();
            
            if (quiz.getStartTime() != null && now.isBefore(quiz.getStartTime())) {
                throw new IllegalStateException("Quiz submission not allowed. Quiz starts at " + quiz.getStartTime());
            }
            
            if (quiz.getEndTime() != null && now.isAfter(quiz.getEndTime())) {
                throw new IllegalStateException("Quiz submission window closed. Quiz ended at " + quiz.getEndTime());
            }
        }

            // Calculate score
            int correctAnswers = 0;
            int totalQuestions = quiz.getQuestions().size();

            for (QuizSubmissionRequest.QuestionAnswer answer : submission.getAnswers()) {
                QuizQuestion question = quiz.getQuestions().stream()
                        .filter(q -> q.getId().equals(answer.getQuestionId()))
                        .findFirst()
                        .orElse(null);

                if (question != null) {
                    if (question.getCorrectOption().equals(answer.getSelectedOption())) {
                        correctAnswers++;
                    }
                }
            }

            // Calculate percentage
            double percentage = totalQuestions > 0 ? (double) correctAnswers / totalQuestions * 100 : 0;

            // Save quiz result
            QuizResult result = QuizResult.builder()
                    .quiz(quiz)
                    .user(student)
                    .totalScore((int) percentage)
                    .totalQuestions(totalQuestions)
                    .correctAnswers(correctAnswers)
                    .submittedAt(LocalDateTime.now())
                    .build();

            QuizResult savedResult = quizResultRepository.save(result);

            // Check if student has passed all quizzes in this course
            checkAndMarkCourseAsCompleted(student, quiz.getCourse());

            QuizResultDTO resultDTO = QuizResultDTO.builder()
                    .id(savedResult.getId())
                    .quizId(quiz.getId())
                    .quizTitle(quiz.getTitle())
                    .totalScore(savedResult.getTotalScore())
                    .totalQuestions(savedResult.getTotalQuestions())
                    .correctAnswers(savedResult.getCorrectAnswers())
                    .percentage(percentage)
                    .submittedAt(savedResult.getSubmittedAt())
                    .build();

            return resultDTO;
        } catch (Exception e) {
            throw e;
        }
    }

    @Override
    public List<QuizResultDTO> getStudentQuizResults(User student) {
        List<QuizResult> results = quizResultRepository.findByUserOrderBySubmittedAtDesc(student);
        
        List<QuizResultDTO> resultDTOs = results.stream()
                .map(result -> QuizResultDTO.builder()
                        .id(result.getId())
                        .quizId(result.getQuiz().getId())
                        .quizTitle(result.getQuiz().getTitle())
                        .courseTitle(result.getQuiz().getCourse().getTitle())
                        .totalScore(result.getTotalScore())
                        .totalQuestions(result.getTotalQuestions())
                        .correctAnswers(result.getCorrectAnswers())
                        .percentage(result.getTotalQuestions() > 0 ? 
                                (double) result.getCorrectAnswers() / result.getTotalQuestions() * 100 : 0)
                        .submittedAt(result.getSubmittedAt())
                        .build())
                .collect(Collectors.toList());
        
        return resultDTOs;
    }

    @Override
    public QuizResultDTO getQuizResultById(Long resultId, User student) {
        QuizResult result = quizResultRepository.findById(resultId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz result not found"));
        
        // Verify that the result belongs to the student
        if (!result.getUser().getId().equals(student.getId())) {
            throw new SecurityException("Unauthorized access to quiz result");
        }
        
        QuizResultDTO resultDTO = QuizResultDTO.builder()
                .id(result.getId())
                .quizId(result.getQuiz().getId())
                .quizTitle(result.getQuiz().getTitle())
                .totalScore(result.getTotalScore())
                .totalQuestions(result.getTotalQuestions())
                .correctAnswers(result.getCorrectAnswers())
                .percentage(result.getTotalQuestions() > 0 ? 
                        (double) result.getCorrectAnswers() / result.getTotalQuestions() * 100 : 0)
                .submittedAt(result.getSubmittedAt())
                .studentName(result.getUser().getUsername())
                .studentEmail(result.getUser().getEmail())
                .build();
        
        return resultDTO;
    }

    // ✅ Delete quiz
    @Override
    @Transactional
    public void deleteQuiz(Long quizId, User instructor) {
        try {
            System.out.println("Attempting to delete quiz with ID: " + quizId + ", instructor: " + (instructor != null ? instructor.getUsername() : "ADMIN"));
            
            Quiz quiz = quizRepository.findById(quizId)
                    .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));

            System.out.println("Found quiz: " + quiz.getTitle() + " for course: " + quiz.getCourse().getTitle());

            // Allow admin users (instructor == null) to delete any quiz
            // For regular instructors, check if they own the course
            if (instructor != null && !quiz.getCourse().getInstructor().getId().equals(instructor.getId())) {
                throw new SecurityException("Unauthorized access to delete quiz");
            }

            System.out.println("Authorization check passed, proceeding with deletion...");

            // Delete quiz results first
            System.out.println("Deleting quiz results...");
            quizResultRepository.deleteByQuiz(quiz);
            System.out.println("Quiz results deleted");
            
            // Delete quiz questions
            System.out.println("Deleting quiz questions...");
            int questionCount = quiz.getQuestions() != null ? quiz.getQuestions().size() : 0;
            quizQuestionRepository.deleteAll(quiz.getQuestions());
            System.out.println("Deleted " + questionCount + " quiz questions");
            
            // Delete quiz
            System.out.println("Deleting quiz...");
            quizRepository.delete(quiz);
            System.out.println("Quiz deleted successfully");
            
        } catch (Exception e) {
            System.err.println("Error in deleteQuiz: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // ✅ Get quiz by ID
    @Override
    public QuizDTO getQuizById(Long quizId, User instructor) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));

        // Allow admin users (instructor == null) to access any quiz
        // For regular instructors, check if they own the course
        if (instructor != null && !quiz.getCourse().getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Unauthorized access to quiz");
        }

        return mapToDTO(quiz);
    }

    // ✅ Get quiz results for a specific quiz
    @Override
    public List<QuizResultDTO> getQuizResults(Long quizId, User instructor) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));

        // Allow admin users (instructor == null) to access any quiz results
        // For regular instructors, check if they own the course
        if (instructor != null && !quiz.getCourse().getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("Unauthorized access to quiz results");
        }

        List<QuizResult> results = quizResultRepository.findByQuizOrderBySubmittedAtDesc(quiz);
        
        return results.stream()
                .map(result -> QuizResultDTO.builder()
                        .id(result.getId())
                        .quizId(result.getQuiz().getId())
                        .quizTitle(result.getQuiz().getTitle())
                        .totalScore(result.getTotalScore())
                        .totalQuestions(result.getTotalQuestions())
                        .correctAnswers(result.getCorrectAnswers())
                        .percentage(result.getTotalQuestions() > 0 ? 
                                (double) result.getCorrectAnswers() / result.getTotalQuestions() * 100 : 0)
                        .submittedAt(result.getSubmittedAt())
                        .studentName(result.getUser().getUsername())
                        .studentEmail(result.getUser().getEmail())
                        .build())
                .collect(Collectors.toList());
    }

    // ✅ Get all quiz results for instructor's courses
    @Override
    public List<QuizResultDTO> getAllQuizResultsForInstructor(User instructor) {
        List<Quiz> instructorQuizzes = quizRepository.findByCourseInstructor(instructor);
        List<QuizResultDTO> allResults = new ArrayList<>();

        for (Quiz quiz : instructorQuizzes) {
            List<QuizResult> results = quizResultRepository.findByQuizOrderBySubmittedAtDesc(quiz);
            
            for (QuizResult result : results) {
                QuizResultDTO dto = QuizResultDTO.builder()
                        .id(result.getId())
                        .quizId(result.getQuiz().getId())
                        .quizTitle(result.getQuiz().getTitle())
                        .totalScore(result.getTotalScore())
                        .totalQuestions(result.getTotalQuestions())
                        .correctAnswers(result.getCorrectAnswers())
                        .percentage(result.getTotalQuestions() > 0 ? 
                                (double) result.getCorrectAnswers() / result.getTotalQuestions() * 100 : 0)
                        .submittedAt(result.getSubmittedAt())
                        .studentName(result.getUser().getUsername())
                        .studentEmail(result.getUser().getEmail())
                        .build();
                allResults.add(dto);
            }
        }

        return allResults;
    }

    // ✅ Get all quizzes for admin
    @Override
    public List<QuizDTO> getAllQuizzesForAdmin() {
        List<Quiz> quizzes = quizRepository.findAll();
        
        List<QuizDTO> quizDTOs = new ArrayList<>();
        for (Quiz quiz : quizzes) {
            quizDTOs.add(mapToDTO(quiz));
        }
        
        return quizDTOs;
    }

    // Helper method to check if a quiz is currently available
    private boolean isQuizAvailable(Quiz quiz) {
        // Use system default timezone (Asia/Calcutta for the user)
        java.time.ZoneId systemZone = java.time.ZoneId.systemDefault();
        java.time.ZonedDateTime nowWithZone = java.time.ZonedDateTime.now(systemZone);
        LocalDateTime now = nowWithZone.toLocalDateTime();
        
        // Quiz times are already stored in local timezone (from datetime-local input)
        // No need for timezone conversion - they represent the actual local time
        LocalDateTime quizStartTime = quiz.getStartTime();
        LocalDateTime quizEndTime = quiz.getEndTime();
        
        // If no scheduling is set, quiz is always available
        if (quiz.getStartTime() == null && quiz.getEndTime() == null) {
            return true;
        }
        
        // Check if current time is within the scheduled window
        // Both current time and quiz times are in the same timezone (local system timezone)
        boolean afterStart = quizStartTime == null || now.isAfter(quizStartTime) || now.isEqual(quizStartTime);
        boolean beforeEnd = quizEndTime == null || now.isBefore(quizEndTime) || now.isEqual(quizEndTime);
        
        boolean isAvailable = afterStart && beforeEnd;
        
        return isAvailable;
    }

    // Debug method for repository access
    @Override
    public com.skillsphere.backend.repository.QuizRepository getQuizRepository() {
        return quizRepository;
    }

    // Utility: Convert Quiz to DTO (no streams)
    private QuizDTO mapToDTO(Quiz quiz) {
        List<QuizQuestionDTO> questionDTOs = new ArrayList<>();

        if (quiz.getQuestions() != null) {
            for (QuizQuestion q : quiz.getQuestions()) {
                QuizQuestionDTO dto = QuizQuestionDTO.builder()
                        .id(q.getId())
                        .question(q.getQuestion())
                        .optionA(q.getOptionA())
                        .optionB(q.getOptionB())
                        .optionC(q.getOptionC())
                        .optionD(q.getOptionD())
                        .correctOption(q.getCorrectOption())
                        .build();
                questionDTOs.add(dto);
            }
        }

        // Determine if quiz is scheduled based on start/end times
        Boolean isScheduled = (quiz.getStartTime() != null || quiz.getEndTime() != null);

        QuizDTO result = QuizDTO.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .description(quiz.getDescription())
                .timeLimitMinutes(quiz.getTimeLimitMinutes())
                .startTime(quiz.getStartTime())
                .endTime(quiz.getEndTime())
                .isScheduled(isScheduled)
                .questions(questionDTOs)
                .courseId(quiz.getCourse().getId())
                .courseTitle(quiz.getCourse().getTitle())
                .instructorName(quiz.getCourse().getInstructor() != null ? quiz.getCourse().getInstructor().getUsername() : null)
                .build();
        
        return result;
    }

    // Check if student has passed all quizzes and mark course as completed
    private void checkAndMarkCourseAsCompleted(User student, Course course) {
        // Get all quizzes for this course
        List<Quiz> courseQuizzes = course.getQuizzes();
        if (courseQuizzes == null || courseQuizzes.isEmpty()) {
            return;
        }
        
        // Check if student has taken all quizzes
        boolean allQuizzesTaken = true;
        boolean allQuizzesPassed = true;
        int passedQuizzes = 0;
        
        for (Quiz quiz : courseQuizzes) {
            // Check if student has taken this quiz
            boolean hasTakenQuiz = quizResultRepository.existsByQuizAndUser(quiz, student);
            
            if (!hasTakenQuiz) {
                allQuizzesTaken = false;
                break;
            }
            
            // Get the student's latest result for this quiz
            Optional<QuizResult> resultOpt = quizResultRepository.findLatestByQuizAndUser(quiz.getId(), student.getId());
            if (resultOpt.isPresent()) {
                QuizResult result = resultOpt.get();
                double percentage = result.getTotalQuestions() > 0 ? 
                    (double) result.getCorrectAnswers() / result.getTotalQuestions() * 100 : 0;
                
                // Check if passed (assuming 60% is passing grade)
                if (percentage >= 60.0) {
                    passedQuizzes++;
                } else {
                    allQuizzesPassed = false;
                }
            }
        }
        
        // If all quizzes are taken and passed, mark course as completed
        if (allQuizzesTaken && allQuizzesPassed) {
            // Find the enrollment and mark it as completed
            Enrollment enrollment = enrollmentRepository.findByStudentAndCourse(student, course);
            if (enrollment != null) {
                enrollment.setIsCompleted(true);
                enrollment.setCompletionDate(LocalDate.now());
                enrollment.setProgressPercentage(100);
                enrollmentRepository.save(enrollment);
            }
        } else {
            // Update progress percentage based on passed quizzes
            if (allQuizzesTaken) {
                int progressPercentage = (passedQuizzes * 100) / courseQuizzes.size();
                
                Enrollment enrollment = enrollmentRepository.findByStudentAndCourse(student, course);
                if (enrollment != null) {
                    enrollment.setProgressPercentage(progressPercentage);
                    enrollmentRepository.save(enrollment);
                }
            }
        }
    }
}

