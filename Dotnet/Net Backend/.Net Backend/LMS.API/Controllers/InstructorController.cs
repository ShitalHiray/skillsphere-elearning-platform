using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;
using System.Security.Claims;

namespace LMS.API.Controllers
{
    [Authorize(Roles = "Instructor")]
    [ApiController]
    [Route("api/[controller]")]
    public class InstructorController : ControllerBase
    {
        private readonly LMSDbContext _context;

        public InstructorController(LMSDbContext context)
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
            var instructorId = GetCurrentUserId();
            
            Console.WriteLine($"Getting courses for instructor {instructorId}");
            
            var courses = await _context.Courses
                .Where(c => c.InstructorId == instructorId)
                .Include(c => c.Instructor)
                .Select(c => new CourseDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    Description = c.Description,
                    ImageUrl = c.ImageUrl,
                    Price = c.Price,
                    IsPublished = c.IsPublished,
                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt,
                    Instructor = new UserDto
                    {
                        Id = c.Instructor.Id,
                        FirstName = c.Instructor.FirstName,
                        LastName = c.Instructor.LastName,
                        Email = c.Instructor.Email,
                        Role = c.Instructor.Role,
                        IsActive = c.Instructor.IsActive,
                        CreatedAt = c.Instructor.CreatedAt
                    },
                    ContentCount = c.Contents.Count,
                    EnrollmentCount = c.Enrollments.Count,
                    QuizCount = c.Quizzes.Count
                })
                .ToListAsync();

            Console.WriteLine($"Found {courses.Count} courses for instructor {instructorId}");

            return Ok(courses);
        }

        [HttpGet("students")]
        public async Task<ActionResult<List<UserDto>>> GetMyStudents()
        {
            var instructorId = GetCurrentUserId();
            
            var students = await _context.Enrollments
                .Where(e => e.Course.InstructorId == instructorId)
                .Select(e => new UserDto
                {
                    Id = e.Student.Id,
                    FirstName = e.Student.FirstName,
                    LastName = e.Student.LastName,
                    Email = e.Student.Email,
                    Role = e.Student.Role,
                    IsActive = e.Student.IsActive,
                    CreatedAt = e.Student.CreatedAt
                })
                .Distinct()
                .ToListAsync();

            return Ok(students);
        }

        [HttpGet("courses/{courseId}/analytics")]
        public async Task<ActionResult<object>> GetCourseAnalytics(int courseId)
        {
            var instructorId = GetCurrentUserId();
            
            var course = await _context.Courses
                .Where(c => c.Id == courseId && c.InstructorId == instructorId)
                .Include(c => c.Enrollments)
                .Include(c => c.Quizzes)
                .FirstOrDefaultAsync();

            if (course == null)
                return NotFound();

            var totalEnrollments = course.Enrollments.Count;
            var completedEnrollments = course.Enrollments.Count(e => e.IsCompleted);
            var completionRate = totalEnrollments > 0 ? (double)completedEnrollments / totalEnrollments * 100 : 0;

            var quizAnalytics = await _context.Quizzes
                .Where(q => q.CourseId == courseId)
                .Select(q => new
                {
                    QuizId = q.Id,
                    Title = q.Title,
                    AttemptCount = q.Attempts.Count,
                    AverageScore = q.Attempts.Count > 0 ? q.Attempts.Average(a => a.Score) : 0
                })
                .ToListAsync();

            return Ok(new
            {
                CourseId = course.Id,
                Title = course.Title,
                TotalEnrollments = totalEnrollments,
                CompletedEnrollments = completedEnrollments,
                CompletionRate = completionRate,
                QuizAnalytics = quizAnalytics
            });
        }

        [HttpGet("courses/{courseId}/students/{studentId}/progress")]
        public async Task<ActionResult<object>> GetStudentProgress(int courseId, int studentId)
        {
            var instructorId = GetCurrentUserId();
            
            var enrollment = await _context.Enrollments
                .Where(e => e.CourseId == courseId && e.StudentId == studentId && e.Course.InstructorId == instructorId)
                .Include(e => e.Student)
                .Include(e => e.Course)
                .FirstOrDefaultAsync();

            if (enrollment == null)
                return NotFound();

            var quizAttempts = await _context.QuizAttempts
                .Where(qa => qa.Quiz.CourseId == courseId && qa.StudentId == studentId)
                .Include(qa => qa.Quiz)
                .Select(qa => new
                {
                    QuizId = qa.Quiz.Id,
                    QuizTitle = qa.Quiz.Title,
                    Score = qa.Score,
                    AttemptedAt = qa.AttemptedAt
                })
                .ToListAsync();

            return Ok(new
            {
                StudentId = enrollment.Student.Id,
                StudentName = $"{enrollment.Student.FirstName} {enrollment.Student.LastName}",
                CourseId = enrollment.Course.Id,
                CourseTitle = enrollment.Course.Title,
                EnrolledAt = enrollment.EnrolledAt,
                IsCompleted = enrollment.IsCompleted,
                Progress = enrollment.Progress,
                QuizAttempts = quizAttempts
            });
        }

        [HttpPut("courses/{courseId}/students/{studentId}/progress")]
        public async Task<ActionResult> UpdateStudentProgress(int courseId, int studentId, [FromBody] UpdateProgressDto updateProgressDto)
        {
            var instructorId = GetCurrentUserId();
            
            var enrollment = await _context.Enrollments
                .Where(e => e.CourseId == courseId && e.StudentId == studentId && e.Course.InstructorId == instructorId)
                .FirstOrDefaultAsync();

            if (enrollment == null)
                return NotFound();

            enrollment.Progress = updateProgressDto.Progress;
            enrollment.IsCompleted = updateProgressDto.IsCompleted;
            enrollment.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Student progress updated successfully" });
        }

        [HttpGet("dashboard-stats")]
        public async Task<ActionResult<object>> GetDashboardStats()
        {
            var instructorId = GetCurrentUserId();
            
            var totalCourses = await _context.Courses.CountAsync(c => c.InstructorId == instructorId);
            var totalEnrollments = await _context.Enrollments.CountAsync(e => e.Course.InstructorId == instructorId);
            var totalContent = await _context.CourseContents.CountAsync(c => c.Course.InstructorId == instructorId);
            var activeQuizzes = await _context.Quizzes.CountAsync(q => q.Course.InstructorId == instructorId && q.IsActive);

            return Ok(new
            {
                TotalCourses = totalCourses,
                TotalEnrollments = totalEnrollments,
                TotalContent = totalContent,
                ActiveQuizzes = activeQuizzes
            });
        }

        [HttpGet("quizzes")]
        public async Task<ActionResult<List<QuizDto>>> GetMyQuizzes()
        {
            var instructorId = GetCurrentUserId();
            Console.WriteLine($"Getting quizzes for instructor ID: {instructorId}");

            // Debug: Check total quizzes for this instructor
            var instructorQuizzes = await _context.Quizzes
                .Include(q => q.Course)
                .Where(q => q.Course.InstructorId == instructorId)
                .CountAsync();
            Console.WriteLine($"Total quizzes for instructor {instructorId}: {instructorQuizzes}");

            var quizzes = await _context.Quizzes
                .Include(q => q.Course)
                .Where(q => q.Course.InstructorId == instructorId)
                .Select(q => new QuizDto
                {
                    Id = q.Id,
                    Title = q.Title,
                    Description = q.Description,
                    TimeLimitMinutes = q.TimeLimitMinutes,
                    StartTime = q.StartTime,
                    EndTime = q.EndTime,
                    IsActive = q.IsActive,
                    CreatedAt = q.CreatedAt,
                    QuestionCount = q.Questions.Count,
                    AttemptCount = q.Attempts.Count,
                    CourseId = q.CourseId,
                    CourseTitle = q.Course.Title
                })
                .ToListAsync();

            Console.WriteLine($"Returning {quizzes.Count} quizzes for instructor {instructorId}");
            return Ok(quizzes);
        }
    }

    public class UpdateProgressDto
    {
        public int Progress { get; set; }
        public bool IsCompleted { get; set; }
    }
} 