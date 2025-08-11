using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public class Enrollment
    {
        public int Id { get; set; }

        public DateTime EnrolledAt { get; set; } = DateTime.UtcNow;

        public DateTime? CompletedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public double ProgressPercentage { get; set; } = 0;

        public int Progress { get; set; } = 0;

        public bool IsCompleted { get; set; } = false;

        // Foreign keys
        public int StudentId { get; set; }
        public virtual User Student { get; set; } = null!;

        public int CourseId { get; set; }
        public virtual Course Course { get; set; } = null!;
    }
} 