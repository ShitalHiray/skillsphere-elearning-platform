using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public class QuizAttempt
    {
        public int Id { get; set; }

        public DateTime StartedAt { get; set; } = DateTime.UtcNow;

        public DateTime? CompletedAt { get; set; }

        public DateTime? AttemptedAt { get; set; }

        public int Score { get; set; } = 0;

        public int TotalPoints { get; set; } = 0;

        public double Percentage { get; set; } = 0;

        public int TimeSpent { get; set; } = 0; // in minutes

        public bool IsPassed { get; set; } = false;

        public bool IsCompleted { get; set; } = false;

        // Foreign keys
        public int StudentId { get; set; }
        public virtual User Student { get; set; } = null!;

        public int QuizId { get; set; }
        public virtual Quiz Quiz { get; set; } = null!;

        // Navigation properties
        public virtual ICollection<QuizAnswer> Answers { get; set; } = new List<QuizAnswer>();
    }
} 