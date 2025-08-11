using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public class QuizAnswer
    {
        public int Id { get; set; }

        public bool IsCorrect { get; set; } = false;

        public int PointsEarned { get; set; } = 0;

        public DateTime AnsweredAt { get; set; } = DateTime.UtcNow;

        // Foreign keys
        public int QuizAttemptId { get; set; }
        public virtual QuizAttempt QuizAttempt { get; set; } = null!;

        public int QuestionId { get; set; }
        public virtual Question Question { get; set; } = null!;

        public int? SelectedOptionId { get; set; }
        public virtual QuestionOption? SelectedOption { get; set; }
    }
} 