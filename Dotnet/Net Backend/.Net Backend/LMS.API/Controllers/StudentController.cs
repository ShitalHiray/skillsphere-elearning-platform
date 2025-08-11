using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;
using System.Security.Claims;
using System.Globalization;

namespace LMS.API.Controllers
{
    [Authorize(Roles = "Student")]
    [ApiController]
    [Route("api/student")]
    public class StudentController : ControllerBase
    {
        private readonly LMSDbContext _context;

        public StudentController(LMSDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return int.Parse(userIdClaim?.Value ?? "0");
        }

        [HttpGet("courses")]
        public async Task<ActionResult<List<CourseDto>>> GetMyCourses()
        {
            var studentId = GetCurrentUserId();
            
            var enrollments = await _context.Enrollments
                .Where(e => e.StudentId == studentId)
                .Include(e => e.Course)
                .Include(e => e.Course.Instructor)
                .Select(e => new CourseDto
                {
                    Id = e.Course.Id,
                    Title = e.Course.Title,
                    Description = e.Course.Description,
                    ImageUrl = e.Course.ImageUrl,
                    Price = e.Course.Price,
                    IsPublished = e.Course.IsPublished,
                    CreatedAt = e.Course.CreatedAt,
                    UpdatedAt = e.Course.UpdatedAt,
                    Instructor = new UserDto
                    {
                        Id = e.Course.Instructor.Id,
                        FirstName = e.Course.Instructor.FirstName,
                        LastName = e.Course.Instructor.LastName,
                        Email = e.Course.Instructor.Email,
                        Role = e.Course.Instructor.Role,
                        IsActive = e.Course.Instructor.IsActive,
                        CreatedAt = e.Course.Instructor.CreatedAt
                    },
                    ContentCount = e.Course.Contents.Count,
                    EnrollmentCount = e.Course.Enrollments.Count,
                    QuizCount = e.Course.Quizzes.Count
                })
                .ToListAsync();

            return Ok(enrollments);
        }

        [HttpGet("progress")]
        public async Task<ActionResult<object>> GetMyProgress()
        {
            var studentId = GetCurrentUserId();
            
            var enrollments = await _context.Enrollments
                .Where(e => e.StudentId == studentId)
                .Include(e => e.Course)
                .Select(e => new
                {
                    CourseId = e.Course.Id,
                    CourseTitle = e.Course.Title,
                    Progress = e.Progress,
                    IsCompleted = e.IsCompleted,
                    EnrolledAt = e.EnrolledAt
                })
                .ToListAsync();

            var quizResults = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId)
                .Include(qa => qa.Quiz)
                .Include(qa => qa.Quiz.Course)
                .Select(qa => new
                {
                    QuizId = qa.Quiz.Id,
                    QuizTitle = qa.Quiz.Title,
                    CourseId = qa.Quiz.Course.Id,
                    CourseTitle = qa.Quiz.Course.Title,
                    Score = qa.Score,
                    AttemptedAt = qa.AttemptedAt
                })
                .ToListAsync();

            var averageQuizScore = quizResults.Count > 0 ? quizResults.Average(qr => qr.Score) : 0;
            var totalLessonsCompleted = enrollments.Sum(e => e.Progress);
            var overallProgress = enrollments.Count > 0 ? enrollments.Average(e => e.Progress) : 0;

            return Ok(new
            {
                Enrollments = enrollments,
                QuizResults = quizResults,
                AverageQuizScore = Math.Round(averageQuizScore, 2),
                TotalLessonsCompleted = totalLessonsCompleted,
                OverallProgress = Math.Round(overallProgress, 2)
            });
        }

        [HttpGet("quiz-results")]
        public async Task<ActionResult<List<object>>> GetMyQuizResults()
        {
            var studentId = GetCurrentUserId();
            
            var quizResults = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId)
                .Include(qa => qa.Quiz)
                .Include(qa => qa.Quiz.Course)
                .Select(qa => new
                {
                    QuizId = qa.Quiz.Id,
                    QuizTitle = qa.Quiz.Title,
                    CourseId = qa.Quiz.Course.Id,
                    CourseTitle = qa.Quiz.Course.Title,
                    Score = qa.Score,
                    AttemptedAt = qa.AttemptedAt,
                    TimeSpent = qa.TimeSpent
                })
                .OrderByDescending(qr => qr.AttemptedAt)
                .ToListAsync();

            return Ok(quizResults);
        }

        [HttpPut("profile")]
        public async Task<ActionResult> UpdateProfile([FromBody] UpdateProfileDto updateProfileDto)
        {
            var studentId = GetCurrentUserId();
            
            var user = await _context.Users.FindAsync(studentId);
            if (user == null)
                return NotFound();

            user.FirstName = updateProfileDto.FirstName;
            user.LastName = updateProfileDto.LastName;
            user.Email = updateProfileDto.Email;
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Profile updated successfully" });
        }

        [HttpGet("courses/{courseId}/certificate")]
        public async Task<ActionResult> DownloadCertificate(int courseId)
        {
            var studentId = GetCurrentUserId();
            
            var enrollment = await _context.Enrollments
                .Where(e => e.StudentId == studentId && e.CourseId == courseId && e.IsCompleted)
                .Include(e => e.Course)
                .Include(e => e.Student)
                .FirstOrDefaultAsync();

            if (enrollment == null)
                return NotFound("Course not completed or not enrolled");

            // Placeholder for certificate generation
            // In a real implementation, you would generate a PDF certificate
            var certificateData = $"Certificate of Completion\n\nThis is to certify that {enrollment.Student.FirstName} {enrollment.Student.LastName} has successfully completed the course '{enrollment.Course.Title}' on {DateTime.UtcNow:yyyy-MM-dd}.";

            return File(System.Text.Encoding.UTF8.GetBytes(certificateData), "text/plain", $"certificate-{courseId}.txt");
        }

        [HttpGet("dashboard-stats")]
        public async Task<ActionResult<object>> GetDashboardStats()
        {
            var studentId = GetCurrentUserId();
            
            var enrollments = await _context.Enrollments
                .Where(e => e.StudentId == studentId)
                .ToListAsync();

            var quizAttempts = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId)
                .ToListAsync();

            var lessonsCompleted = enrollments.Sum(e => e.Progress);
            var overallProgress = enrollments.Count > 0 ? enrollments.Average(e => e.Progress) : 0;
            var averageQuizScore = quizAttempts.Count > 0 ? quizAttempts.Average(qa => qa.Score) : 0;

            return Ok(new
            {
                LessonsCompleted = lessonsCompleted,
                OverallProgress = Math.Round(overallProgress, 2),
                AverageQuizScore = Math.Round(averageQuizScore, 2),
                TotalEnrollments = enrollments.Count,
                CompletedCourses = enrollments.Count(e => e.IsCompleted),
                TotalQuizzesTaken = quizAttempts.Count
            });
        }

        [HttpGet("activities")]
        public async Task<ActionResult<List<object>>> GetRecentActivities()
        {
            var studentId = GetCurrentUserId();
            
            var activities = new List<object>();

            // Get recent enrollments
            var recentEnrollments = await _context.Enrollments
                .Where(e => e.StudentId == studentId)
                .Include(e => e.Course)
                .OrderByDescending(e => e.EnrolledAt)
                .Take(5)
                .Select(e => new
                {
                    type = "enrollment",
                    message = $"Enrolled in {e.Course.Title}",
                    time = e.EnrolledAt.ToString("yyyy-MM-dd HH:mm:ss"),
                    courseId = e.CourseId,
                    courseTitle = e.Course.Title
                })
                .ToListAsync();

            activities.AddRange(recentEnrollments);

            // Get recent quiz attempts
            var recentQuizAttempts = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId)
                .Include(qa => qa.Quiz)
                .Include(qa => qa.Quiz.Course)
                .OrderByDescending(qa => qa.AttemptedAt)
                .Take(5)
                .Select(qa => new
                {
                    type = "quiz",
                    message = $"Scored {qa.Score}% on {qa.Quiz.Title}",
                    time = qa.AttemptedAt.HasValue ? qa.AttemptedAt.Value.ToString("yyyy-MM-dd HH:mm:ss") : qa.StartedAt.ToString("yyyy-MM-dd HH:mm:ss"),
                    quizId = qa.QuizId,
                    quizTitle = qa.Quiz.Title,
                    courseTitle = qa.Quiz.Course.Title
                })
                .ToListAsync();

            activities.AddRange(recentQuizAttempts);

            // Get completed courses
            var completedCourses = await _context.Enrollments
                .Where(e => e.StudentId == studentId && e.IsCompleted)
                .Include(e => e.Course)
                .OrderByDescending(e => e.UpdatedAt)
                .Take(3)
                .Select(e => new
                {
                    type = "certificate",
                    message = $"Completed {e.Course.Title}",
                    time = e.UpdatedAt.HasValue ? e.UpdatedAt.Value.ToString("yyyy-MM-dd HH:mm:ss") : DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss"),
                    courseId = e.CourseId,
                    courseTitle = e.Course.Title
                })
                .ToListAsync();

            activities.AddRange(completedCourses);

            // Sort all activities by time and take the most recent 10
            var sortedActivities = activities
                .OrderByDescending(a => ((dynamic)a).time)
                .Take(10)
                .ToList();

            return Ok(sortedActivities);
        }
    }

    public class UpdateProfileDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }
} 