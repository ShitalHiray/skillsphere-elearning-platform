using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public class Course
    {
        public int Id { get; set; }

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [StringLength(500)]
        public string? ImageUrl { get; set; }

        public decimal Price { get; set; } = 0;

        [StringLength(100)]
        public string? Category { get; set; }

        [StringLength(50)]
        public string? Level { get; set; }

        [StringLength(100)]
        public string? Duration { get; set; }

        [StringLength(500)]
        public string? YoutubeIntroUrl { get; set; }

        [StringLength(1000)]
        public string? Requirements { get; set; }

        [StringLength(1000)]
        public string? LearningOutcomes { get; set; }

        public bool IsPublished { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        // Foreign key
        public int InstructorId { get; set; }
        public virtual User Instructor { get; set; } = null!;

        // Navigation properties
        public virtual ICollection<CourseContent> Contents { get; set; } = new List<CourseContent>();
        public virtual ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
        public virtual ICollection<Quiz> Quizzes { get; set; } = new List<Quiz>();
    }
} 