using System.ComponentModel.DataAnnotations;
using LMS.API.Models;

namespace LMS.API.DTOs
{
    public class CreateQuizRequest
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        public int TimeLimitMinutes { get; set; } = 30;

        public DateTime? StartTime { get; set; }

        public DateTime? EndTime { get; set; }

        public List<CreateQuestionRequest> Questions { get; set; } = new();
    }

    public class UpdateQuizRequest
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        public int TimeLimitMinutes { get; set; } = 30;

        public DateTime? StartTime { get; set; }

        public DateTime? EndTime { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public class CreateQuestionRequest
    {
        [Required]
        [StringLength(500)]
        public string Text { get; set; } = string.Empty;

        public int Points { get; set; } = 1;

        public List<CreateOptionRequest> Options { get; set; } = new();
    }

    public class CreateOptionRequest
    {
        [Required]
        [StringLength(300)]
        public string Text { get; set; } = string.Empty;

        public bool IsCorrect { get; set; } = false;

        public int OrderIndex { get; set; } = 0;
    }

    public class QuizDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int TimeLimitMinutes { get; set; }
        public DateTime? StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public int QuestionCount { get; set; }
        public int AttemptCount { get; set; }
        public int CourseId { get; set; }
        public string CourseTitle { get; set; } = string.Empty;
        public CourseDto? Course { get; set; }
    }

    public class QuizDetailDto : QuizDto
    {
        public List<QuestionDto> Questions { get; set; } = new();
    }

    public class QuestionDto
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public int Points { get; set; }
        public List<QuestionOptionDto> Options { get; set; } = new();
    }

    public class QuestionOptionDto
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public int OrderIndex { get; set; }
    }

    public class TakeQuizRequest
    {
        public List<QuizAnswerRequest> Answers { get; set; } = new();
    }

    public class QuizAnswerRequest
    {
        public int QuestionId { get; set; }
        public int? SelectedOptionId { get; set; }
    }

    public class QuizResultDto
    {
        public int Id { get; set; }
        public int Score { get; set; }
        public int TotalPoints { get; set; }
        public double Percentage { get; set; }
        public bool IsPassed { get; set; }
        public DateTime StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public bool IsCompleted{ get; set; }
        public List<QuizAnswerResultDto> Answers { get; set; } = new();
    }

    public class QuizAnswerResultDto
    {
        public int QuestionId { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public int? SelectedOptionId { get; set; }
        public string? SelectedOptionText { get; set; }
        public int? CorrectOptionId { get; set; }
        public string? CorrectOptionText { get; set; }
        public bool IsCorrect { get; set; }
        public int PointsEarned { get; set; }
    }
} 