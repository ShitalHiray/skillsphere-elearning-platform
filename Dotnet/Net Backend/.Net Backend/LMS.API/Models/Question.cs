using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public class Question
    {
        public int Id { get; set; }

        [Required]
        [StringLength(500)]
        public string Text { get; set; } = string.Empty;

        public int Points { get; set; } = 1;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Foreign key
        public int QuizId { get; set; }
        public virtual Quiz Quiz { get; set; } = null!;

        // Navigation properties
        public virtual ICollection<QuestionOption> Options { get; set; } = new List<QuestionOption>();
    }
} 