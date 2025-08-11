using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;
using System.Security.Claims;

namespace LMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuizController : ControllerBase
    {
        private readonly LMSDbContext _context;

        public QuizController(LMSDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Instructor")]
        [HttpPost("course/{courseId}")]
        public async Task<ActionResult<QuizDto>> CreateQuiz(int courseId, CreateQuizRequest request)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Verify course belongs to instructor
            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.InstructorId == instructorId);
            if (course == null)
                return NotFound("Course not found");

            // Create quiz
            var quiz = new Quiz
            {
                Title = request.Title,
                Description = request.Description,
                TimeLimitMinutes = request.TimeLimitMinutes,
                StartTime = request.StartTime,
                EndTime = request.EndTime,
                CourseId = courseId
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            // Create questions and options
            foreach (var questionRequest in request.Questions)
            {
                var question = new Question
                {
                    Text = questionRequest.Text,
                    Points = questionRequest.Points,
                    QuizId = quiz.Id
                };

                _context.Questions.Add(question);
                await _context.SaveChangesAsync();

                foreach (var optionRequest in questionRequest.Options)
                {
                    var option = new QuestionOption
                    {
                        Text = optionRequest.Text,
                        IsCorrect = optionRequest.IsCorrect,
                        OrderIndex = optionRequest.OrderIndex,
                        QuestionId = question.Id
                    };

                    _context.QuestionOptions.Add(option);
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new QuizDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Description = quiz.Description,
                TimeLimitMinutes = quiz.TimeLimitMinutes,
                StartTime = quiz.StartTime,
                EndTime = quiz.EndTime,
                IsActive = quiz.IsActive,
                CreatedAt = quiz.CreatedAt,
                QuestionCount = request.Questions.Count,
                AttemptCount = 0
            });
        }

        [Authorize(Roles = "Instructor")]
        [HttpGet("course/{courseId}")]
        public async Task<ActionResult<List<QuizDto>>> GetCourseQuizzes(int courseId)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Verify course belongs to instructor
            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.InstructorId == instructorId);
            if (course == null)
                return NotFound("Course not found");

            var quizzes = await _context.Quizzes
                .Where(q => q.CourseId == courseId)
                .Select(q => new QuizDto
                {
                    Id = q.Id,
                    Title = q.Title,
                    Description = q.Description,
                    TimeLimitMinutes = q.TimeLimitMinutes,
                    StartTime = q.StartTime,
                    EndTime = q.EndTime,
                    IsActive = q.IsActive,
                    CreatedAt = q.CreatedAt,
                    QuestionCount = q.Questions.Count,
                    AttemptCount = q.Attempts.Count
                })
                .ToListAsync();

            return Ok(quizzes);
        }

        [HttpGet("course/{courseId}/student")]
        public async Task<ActionResult<List<QuizDto>>> GetStudentQuizzes(int courseId)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Check if student is enrolled
            var enrollment = await _context.Enrollments
                .FirstOrDefaultAsync(e => e.StudentId == studentId && e.CourseId == courseId);
            if (enrollment == null)
                return NotFound("Not enrolled in this course");

            var quizzes = await _context.Quizzes
                .Where(q => q.CourseId == courseId && q.IsActive)
                .Select(q => new QuizDto
                {
                    Id = q.Id,
                    Title = q.Title,
                    Description = q.Description,
                    TimeLimitMinutes = q.TimeLimitMinutes,
                    StartTime = q.StartTime,
                    EndTime = q.EndTime,
                    IsActive = q.IsActive,
                    CreatedAt = q.CreatedAt,
                    QuestionCount = q.Questions.Count,
                    AttemptCount = q.Attempts.Count(qa => qa.StudentId == studentId)
                })
                .ToListAsync();

            return Ok(quizzes);
        }

        [Authorize(Roles = "Student,Instructor")]
        [HttpGet("{id}")]
        public async Task<ActionResult<QuizDetailDto>> GetQuiz(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Questions.OrderBy(qu => qu.Id))
                .Include(q => q.Questions).ThenInclude(qu => qu.Options.OrderBy(o => o.OrderIndex))
                .FirstOrDefaultAsync(q => q.Id == id && q.IsActive);

            if (quiz == null)
                return NotFound();

            // Check if quiz is within time window
            var now = DateTime.UtcNow;
            if (quiz.StartTime.HasValue && now < quiz.StartTime)
                return BadRequest("Quiz has not started yet");

            if (quiz.EndTime.HasValue && now > quiz.EndTime)
                return BadRequest("Quiz has ended");

            var quizDto = new QuizDetailDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Description = quiz.Description,
                TimeLimitMinutes = quiz.TimeLimitMinutes,
                StartTime = quiz.StartTime,
                EndTime = quiz.EndTime,
                IsActive = quiz.IsActive,
                CreatedAt = quiz.CreatedAt,
                QuestionCount = quiz.Questions.Count,
                AttemptCount = quiz.Attempts.Count,
                Questions = quiz.Questions.Select(q => new QuestionDto
                {
                    Id = q.Id,
                    Text = q.Text,
                    Points = q.Points,
                    Options = q.Options.Select(o => new QuestionOptionDto
                    {
                        Id = o.Id,
                        Text = o.Text,
                        OrderIndex = o.OrderIndex
                    }).ToList()
                }).ToList()
            };

            return Ok(quizDto);
        }

        [Authorize(Roles = "Student")]
        [HttpPost("{id}/start")]
        public async Task<ActionResult<QuizResultDto>> StartQuiz(int id)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .FirstOrDefaultAsync(q => q.Id == id && q.IsActive);

            if (quiz == null)
                return NotFound("Quiz not found");

            // Check if student is enrolled
            var enrollment = await _context.Enrollments
                .FirstOrDefaultAsync(e => e.StudentId == studentId && e.CourseId == quiz.CourseId);
            if (enrollment == null)
                return BadRequest("Not enrolled in this course");

            // Allow retakes: block only if there's an ongoing (not completed) attempt
            var existingAttempt = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId && qa.QuizId == id)
                .OrderByDescending(qa => qa.StartedAt)
                .FirstOrDefaultAsync();
            if (existingAttempt != null && !existingAttempt.IsCompleted)
                return BadRequest("You already have an ongoing attempt for this quiz");

            // Create quiz attempt
            var attempt = new QuizAttempt
            {
                StudentId = studentId,
                QuizId = id
            };

            _context.QuizAttempts.Add(attempt);
            await _context.SaveChangesAsync();

            return Ok(new QuizResultDto
            {
                Id = attempt.Id,
                StartedAt = attempt.StartedAt,
                Score = 0,
                TotalPoints = 0,
                Percentage = 0,
                IsPassed = false,
                IsCompleted = false,
                Answers = new List<QuizAnswerResultDto>()
            });
        }

        [Authorize(Roles = "Student")]
        [HttpPost("{id}/submit")]
        public async Task<ActionResult<QuizResultDto>> SubmitQuiz(int id, TakeQuizRequest request)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var attempt = await _context.QuizAttempts
                .Include(qa => qa.Quiz)
                .Include(qa => qa.Quiz.Questions)
                .Include(qa => qa.Quiz.Questions).ThenInclude(q => q.Options)
                .FirstOrDefaultAsync(qa => qa.Id == id && qa.StudentId == studentId);

            if (attempt == null)
                return NotFound("Quiz attempt not found");

            if (attempt.IsCompleted)
                return BadRequest("Quiz already completed");

            // Calculate score
            var totalPoints = 0;
            var earnedPoints = 0;

            foreach (var answerRequest in request.Answers)
            {
                var question = attempt.Quiz.Questions.FirstOrDefault(q => q.Id == answerRequest.QuestionId);
                if (question == null) continue;

                totalPoints += question.Points;
                var selectedOption = question.Options.FirstOrDefault(o => o.Id == answerRequest.SelectedOptionId);
                var isCorrect = selectedOption != null && selectedOption.IsCorrect;

                if (isCorrect)
                    earnedPoints += question.Points;

                // Save answer
                var answer = new QuizAnswer
                {
                    QuizAttemptId = attempt.Id,
                    QuestionId = question.Id,
                    SelectedOptionId = answerRequest.SelectedOptionId,
                    IsCorrect = isCorrect,
                    PointsEarned = isCorrect ? question.Points : 0
                };

                _context.QuizAnswers.Add(answer);
            }

            // Update attempt
            attempt.Score = earnedPoints;
            attempt.TotalPoints = totalPoints;
            attempt.Percentage = totalPoints > 0 ? (earnedPoints * 100.0 / totalPoints) : 0;
            attempt.IsPassed = attempt.Percentage >= 70; // 70% passing threshold
            attempt.IsCompleted = true;
            attempt.CompletedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Get detailed results
            var answers = await _context.QuizAnswers
                .Include(qa => qa.Question)
                .Include(qa => qa.SelectedOption)
                .Include(qa => qa.Question.Options)
                .Where(qa => qa.QuizAttemptId == attempt.Id)
                .ToListAsync();

            var answerResults = answers.Select(qa => 
            {
                var correctOption = qa.Question.Options.FirstOrDefault(o => o.IsCorrect);
                return new QuizAnswerResultDto
                {
                    QuestionId = qa.QuestionId,
                    QuestionText = qa.Question.Text,
                    SelectedOptionId = qa.SelectedOptionId,
                    SelectedOptionText = qa.SelectedOption?.Text ?? "",
                    CorrectOptionId = correctOption != null ? correctOption.Id : 0,
                    CorrectOptionText = correctOption != null ? correctOption.Text : "",
                    IsCorrect = qa.IsCorrect,
                    PointsEarned = qa.PointsEarned
                };
            }).ToList();

            return Ok(new QuizResultDto
            {
                Id = attempt.Id,
                Score = attempt.Score,
                TotalPoints = attempt.TotalPoints,
                Percentage = attempt.Percentage,
                IsPassed = attempt.IsPassed,
                StartedAt = attempt.StartedAt,
                CompletedAt = attempt.CompletedAt,
                Answers = answerResults
            });
        }

        [Authorize(Roles = "Student")]
        [HttpGet("{id}/results")]
        public async Task<ActionResult<object>> GetQuizResults(int id)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Get the quiz and the student's latest completed attempt
            var quiz = await _context.Quizzes
                .Include(q => q.Questions)
                .ThenInclude(qu => qu.Options)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null)
                return NotFound("Quiz not found");

            var attempt = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId && qa.QuizId == id && qa.IsCompleted)
                .OrderByDescending(qa => qa.CompletedAt)
                .FirstOrDefaultAsync();

            if (attempt == null)
                return NotFound("No completed attempts found for this quiz");

            // Get detailed answers
            var answers = await _context.QuizAnswers
                .Include(qa => qa.Question)
                .Include(qa => qa.SelectedOption)
                .Where(qa => qa.QuizAttemptId == attempt.Id)
                .ToListAsync();

            var answerResults = answers.Select(qa => 
            {
                var correctOption = qa.Question.Options.FirstOrDefault(o => o.IsCorrect);
                return new
                {
                    id = qa.Id,
                    question = new { id = qa.Question.Id, text = qa.Question.Text },
                    selectedOption = qa.SelectedOption != null ? new { id = qa.SelectedOption.Id, text = qa.SelectedOption.Text } : null,
                    correctOption = correctOption != null ? new { id = correctOption.Id, text = correctOption.Text } : null,
                    isCorrect = qa.IsCorrect
                };
            }).ToList();

            return Ok(new
            {
                quiz = new
                {
                    id = quiz.Id,
                    title = quiz.Title,
                    questions = quiz.Questions.Select(q => new { id = q.Id, text = q.Text }).ToList()
                },
                attempt = new
                {
                    id = attempt.Id,
                    startedAt = attempt.StartedAt,
                    completedAt = attempt.CompletedAt,
                    isCompleted = attempt.IsCompleted,
                    timeSpent = attempt.CompletedAt.HasValue 
                        ? $"{(attempt.CompletedAt.Value - attempt.StartedAt).TotalMinutes:F0} minutes"
                        : "N/A"
                },
                answers = answerResults
            });
        }

        [Authorize(Roles = "Student")]
        [HttpGet("my-results")]
        public async Task<ActionResult<List<QuizResultDto>>> GetMyQuizResults()
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var attempts = await _context.QuizAttempts
                .Include(qa => qa.Quiz)
                .Include(qa => qa.Quiz.Course)
                .Where(qa => qa.StudentId == studentId && qa.IsCompleted)
                .Select(qa => new QuizResultDto
                {
                    Id = qa.Id,
                    Score = qa.Score,
                    TotalPoints = qa.TotalPoints,
                    Percentage = qa.Percentage,
                    IsPassed = qa.IsPassed,
                    StartedAt = qa.StartedAt,
                    CompletedAt = qa.CompletedAt,
                    Answers = new List<QuizAnswerResultDto>()
                })
                .ToListAsync();

            return Ok(attempts);
        }

        [Authorize(Roles = "Instructor")]
        [HttpGet("my-quizzes")]
        public async Task<ActionResult<List<QuizDto>>> GetMyQuizzes()
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            Console.WriteLine($"Getting quizzes for instructor ID: {instructorId}");

            // Debug: Check total quizzes for this instructor
            var instructorQuizzes = await _context.Quizzes
                .Include(q => q.Course)
                .Where(q => q.Course.InstructorId == instructorId)
                .CountAsync();
            Console.WriteLine($"Total quizzes for instructor {instructorId}: {instructorQuizzes}");

            var quizzes = await _context.Quizzes
                .Include(q => q.Course)
                .Where(q => q.Course.InstructorId == instructorId)
                .Select(q => new QuizDto
                {
                    Id = q.Id,
                    Title = q.Title,
                    Description = q.Description,
                    TimeLimitMinutes = q.TimeLimitMinutes,
                    StartTime = q.StartTime,
                    EndTime = q.EndTime,
                    IsActive = q.IsActive,
                    CreatedAt = q.CreatedAt,
                    QuestionCount = q.Questions.Count,
                    AttemptCount = q.Attempts.Count
                })
                .ToListAsync();

            Console.WriteLine($"Returning {quizzes.Count} quizzes for instructor {instructorId}");
            return Ok(quizzes);
        }

        [Authorize(Roles = "Instructor")]
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateQuiz(int id, UpdateQuizRequest request)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .FirstOrDefaultAsync(q => q.Id == id && q.Course.InstructorId == instructorId);

            if (quiz == null)
                return NotFound("Quiz not found");

            quiz.Title = request.Title;
            quiz.Description = request.Description;
            quiz.TimeLimitMinutes = request.TimeLimitMinutes;
            quiz.StartTime = request.StartTime;
            quiz.EndTime = request.EndTime;
            quiz.IsActive = request.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz updated successfully" });
        }

        [Authorize(Roles = "Instructor")]
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteQuiz(int id)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .FirstOrDefaultAsync(q => q.Id == id && q.Course.InstructorId == instructorId);

            if (quiz == null)
                return NotFound("Quiz not found");

            _context.Quizzes.Remove(quiz);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz deleted successfully" });
        }
    }
} 