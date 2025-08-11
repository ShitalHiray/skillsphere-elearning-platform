using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public class QuestionOption
    {
        public int Id { get; set; }

        [Required]
        [StringLength(300)]
        public string Text { get; set; } = string.Empty;

        public bool IsCorrect { get; set; } = false;

        public int OrderIndex { get; set; } = 0;

        // Foreign key
        public int QuestionId { get; set; }
        public virtual Question Question { get; set; } = null!;
    }
} 