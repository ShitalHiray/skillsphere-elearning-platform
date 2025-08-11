using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;
using System.Security.Claims;

namespace LMS.API.Controllers
{
    [Authorize(Roles = "Student")]
    [ApiController]
    [Route("api/[controller]")]
    public class EnrollmentController : ControllerBase
    {
        private readonly LMSDbContext _context;

        public EnrollmentController(LMSDbContext context)
        {
            _context = context;
        }

        [HttpPost("enroll/{courseId}")]
        public async Task<ActionResult> EnrollInCourse(int courseId)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Check if course exists and is published
            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.IsPublished);
            if (course == null)
                return NotFound("Course not found or not published");

            // Check if already enrolled
            var existingEnrollment = await _context.Enrollments
                .FirstOrDefaultAsync(e => e.StudentId == studentId && e.CourseId == courseId);

            if (existingEnrollment != null)
                return BadRequest("Already enrolled in this course");

            // Create enrollment
            var enrollment = new Enrollment
            {
                StudentId = studentId,
                CourseId = courseId
            };

            _context.Enrollments.Add(enrollment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Successfully enrolled in course" });
        }

        [HttpGet("my-enrollments")]
        public async Task<ActionResult<List<object>>> GetMyEnrollments()
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var enrollments = await _context.Enrollments
                .Include(e => e.Course)
                .Include(e => e.Course.Instructor)
                .Include(e => e.Course.Contents)
                .Where(e => e.StudentId == studentId)
                .Select(e => new
                {
                    Id = e.Id,
                    EnrolledAt = e.EnrolledAt,
                    CompletedAt = e.CompletedAt,
                    ProgressPercentage = e.ProgressPercentage,
                    IsCompleted = e.IsCompleted,
                    Course = new
                    {
                        Id = e.Course.Id,
                        Title = e.Course.Title,
                        Description = e.Course.Description,
                        ImageUrl = e.Course.ImageUrl,
                        Price = e.Course.Price,
                        Instructor = new
                        {
                            Id = e.Course.Instructor.Id,
                            FirstName = e.Course.Instructor.FirstName,
                            LastName = e.Course.Instructor.LastName
                        },
                        ContentCount = e.Course.Contents.Count
                    }
                })
                .ToListAsync();

            return Ok(enrollments);
        }

        [HttpGet("progress/{courseId}")]
        public async Task<ActionResult<object>> GetCourseProgress(int courseId)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var enrollment = await _context.Enrollments
                .Include(e => e.Course)
                .Include(e => e.Course.Contents)
                .Include(e => e.Course.Quizzes)
                .FirstOrDefaultAsync(e => e.StudentId == studentId && e.CourseId == courseId);

            if (enrollment == null)
                return NotFound("Not enrolled in this course");

            var totalContent = enrollment.Course.Contents.Count;
            var totalQuizzes = enrollment.Course.Quizzes.Count;

            // Calculate progress based on content viewed and quizzes completed
            var quizAttempts = await _context.QuizAttempts
                .Where(qa => qa.StudentId == studentId && qa.Quiz.CourseId == courseId)
                .ToListAsync();

            var completedQuizzes = quizAttempts.Count(qa => qa.IsCompleted);
            var progressPercentage = totalContent > 0 ? (completedQuizzes * 100.0 / totalContent) : 0;

            // Update enrollment progress
            enrollment.ProgressPercentage = progressPercentage;
            enrollment.IsCompleted = progressPercentage >= 100;
            if (enrollment.IsCompleted && !enrollment.CompletedAt.HasValue)
            {
                enrollment.CompletedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                EnrollmentId = enrollment.Id,
                CourseId = enrollment.Course.Id,
                CourseTitle = enrollment.Course.Title,
                EnrolledAt = enrollment.EnrolledAt,
                CompletedAt = enrollment.CompletedAt,
                ProgressPercentage = enrollment.ProgressPercentage,
                IsCompleted = enrollment.IsCompleted,
                TotalContent = totalContent,
                TotalQuizzes = totalQuizzes,
                CompletedQuizzes = completedQuizzes
            });
        }

        [HttpDelete("unenroll/{courseId}")]
        public async Task<ActionResult> UnenrollFromCourse(int courseId)
        {
            var studentId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var enrollment = await _context.Enrollments
                .FirstOrDefaultAsync(e => e.StudentId == studentId && e.CourseId == courseId);

            if (enrollment == null)
                return NotFound("Not enrolled in this course");

            _context.Enrollments.Remove(enrollment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Successfully unenrolled from course" });
        }
    }
} 