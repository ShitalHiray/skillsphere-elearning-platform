using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using LMS.API.Models;

namespace LMS.API.DTOs
{
    // User Management DTOs
    public class CreateUserDto
    {
        [Required]
        [StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(100, MinimumLength = 6)]
        public string Password { get; set; } = string.Empty;

        [JsonConverter(typeof(JsonStringEnumConverter))]
        public UserRole Role { get; set; } = UserRole.Student;

        public bool IsActive { get; set; } = true;
    }

    public class UpdateUserDto
    {
        [Required]
        [StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [JsonConverter(typeof(JsonStringEnumConverter))]
        public UserRole Role { get; set; }

        public bool IsActive { get; set; }
    }

    // Course Management DTOs
    public class CreateCourseDto
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; } = 0;

        public bool IsPublished { get; set; } = false;

        [Required]
        public int InstructorId { get; set; }
    }

    public class UpdateCourseDto
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        public bool IsPublished { get; set; }
    }

    // Quiz Management DTOs
    public class CreateQuizDto
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Range(1, 180)]
        public int TimeLimitMinutes { get; set; } = 30;

        public DateTime? StartTime { get; set; }

        public DateTime? EndTime { get; set; }

        public bool IsActive { get; set; } = true;

        [Required]
        public int CourseId { get; set; }
    }

    public class UpdateQuizDto
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Range(1, 180)]
        public int TimeLimitMinutes { get; set; }

        public DateTime? StartTime { get; set; }

        public DateTime? EndTime { get; set; }

        public bool IsActive { get; set; }
    }

    // Analytics DTOs
    public class UserAnalyticsDto
    {
        public string Period { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class CourseAnalyticsDto
    {
        public int CourseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public int EnrollmentCount { get; set; }
        public double CompletionRate { get; set; }
    }

    public class QuizAnalyticsDto
    {
        public int QuizId { get; set; }
        public string Title { get; set; } = string.Empty;
        public int AttemptCount { get; set; }
        public double AverageScore { get; set; }
    }

    // Dashboard Stats DTO
    public class DashboardStatsDto
    {
        public int TotalUsers { get; set; }
        public int TotalStudents { get; set; }
        public int TotalInstructors { get; set; }
        public int TotalAdmins { get; set; }
        public int TotalCourses { get; set; }
        public int TotalEnrollments { get; set; }
        public int TotalQuizzes { get; set; }
        public int TotalQuizAttempts { get; set; }
        public int ActiveUsers { get; set; }
        public int PublishedCourses { get; set; }
        public int CompletedEnrollments { get; set; }
        public decimal TotalRevenue { get; set; }
    }
} 