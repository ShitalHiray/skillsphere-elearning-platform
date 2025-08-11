using System.ComponentModel.DataAnnotations;
using LMS.API.Models;

namespace LMS.API.DTOs
{
    public class CreateCourseRequest
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; } = 0;

        public string? Category { get; set; }

        public string? Level { get; set; }

        public string? Duration { get; set; }

        public string? YoutubeIntroUrl { get; set; }

        public string? Requirements { get; set; }

        public string? LearningOutcomes { get; set; }

        public bool IsPublished { get; set; } = true;
    }

    public class UpdateCourseRequest
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; } = 0;

        public bool IsPublished { get; set; } = true;
    }

    public class CourseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public string? CoverImage { get; set; } // Alias for ImageUrl for frontend compatibility
        public decimal Price { get; set; }
        public bool IsPublished { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public UserDto Instructor { get; set; } = new();
        public int ContentCount { get; set; }
        public int EnrollmentCount { get; set; }
        public int QuizCount { get; set; }
        public string? Category { get; set; }
        public string? Level { get; set; }
        public string? Duration { get; set; }
    }

    public class CourseDetailDto : CourseDto
    {
        public List<CourseContentDto> Contents { get; set; } = new();
        public List<QuizDto> Quizzes { get; set; } = new();
    }
} 