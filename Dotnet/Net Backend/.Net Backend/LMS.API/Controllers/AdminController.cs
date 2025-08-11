using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;

namespace LMS.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly LMSDbContext _context;

        public AdminController(LMSDbContext context)
        {
            _context = context;
        }

        // Dashboard Stats
        [HttpGet("stats")]
        public async Task<ActionResult<object>> GetDashboardStats()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalStudents = await _context.Users.CountAsync(u => u.Role == UserRole.Student);
            var totalInstructors = await _context.Users.CountAsync(u => u.Role == UserRole.Instructor);
            var totalAdmins = await _context.Users.CountAsync(u => u.Role == UserRole.Admin);
            var totalCourses = await _context.Courses.CountAsync();
            var totalEnrollments = await _context.Enrollments.CountAsync();
            var totalQuizzes = await _context.Quizzes.CountAsync();
            var totalQuizAttempts = await _context.QuizAttempts.CountAsync();

            var activeUsers = await _context.Users.CountAsync(u => u.IsActive);
            var publishedCourses = await _context.Courses.CountAsync(c => c.IsPublished);
            var completedEnrollments = await _context.Enrollments.CountAsync(e => e.IsCompleted);

            return Ok(new
            {
                totalUsers,
                totalStudents,
                totalInstructors,
                totalAdmins,
                totalCourses,
                totalEnrollments,
                totalQuizzes,
                totalQuizAttempts,
                activeUsers,
                publishedCourses,
                completedEnrollments,
                totalRevenue = 0 // Placeholder for future implementation
            });
        }

        // User Management
        [HttpGet("users")]
        public async Task<ActionResult<List<UserDto>>> GetAllUsers()
        {
            Console.WriteLine("Getting all users...");
            var totalUsers = await _context.Users.CountAsync();
            Console.WriteLine($"Total users in database: {totalUsers}");
            
            var users = await _context.Users
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Email = u.Email,
                    Role = u.Role,
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt
                })
                .ToListAsync();

            Console.WriteLine($"Returning {users.Count} users");
            foreach (var user in users)
            {
                Console.WriteLine($"User: {user.Id} - {user.FirstName} {user.LastName} ({user.Email}) - Role: {user.Role} - Active: {user.IsActive}");
            }

            return Ok(users);
        }

        [HttpGet("users/{id}")]
        public async Task<ActionResult<UserDto>> GetUserById(int id)
        {
            var user = await _context.Users
                .Where(u => u.Id == id)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Email = u.Email,
                    Role = u.Role,
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        [HttpPost("users")]
        public async Task<ActionResult<UserDto>> CreateUser([FromBody] CreateUserDto createUserDto)
        {
            // Check if email already exists
            if (await _context.Users.AnyAsync(u => u.Email == createUserDto.Email))
                return BadRequest("Email already exists");

            // Hash the password
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(createUserDto.Password);

            var user = new User
            {
                FirstName = createUserDto.FirstName,
                LastName = createUserDto.LastName,
                Email = createUserDto.Email,
                PasswordHash = passwordHash,
                Role = createUserDto.Role,
                IsActive = createUserDto.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUserById), new { id = user.Id }, new UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                Role = user.Role,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            });
        }

        [HttpPut("users/{id}")]
        public async Task<ActionResult> UpdateUser(int id, [FromBody] UpdateUserDto updateUserDto)
        {
            Console.WriteLine($"Updating user {id} with data: {System.Text.Json.JsonSerializer.Serialize(updateUserDto)}");
            
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                Console.WriteLine($"User {id} not found");
                return NotFound();
            }

            Console.WriteLine($"Found user: {user.FirstName} {user.LastName} ({user.Email})");

            user.FirstName = updateUserDto.FirstName;
            user.LastName = updateUserDto.LastName;
            user.Email = updateUserDto.Email;
            user.Role = updateUserDto.Role;
            user.IsActive = updateUserDto.IsActive;
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            Console.WriteLine($"User {id} updated successfully");
            return Ok(new { message = "User updated successfully" });
        }

        [HttpDelete("users/{id}")]
        public async Task<ActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound();

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully" });
        }

        // Course Management
        [HttpGet("courses")]
        public async Task<ActionResult<List<CourseDto>>> GetAllCourses()
        {
            var courses = await _context.Courses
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

            return Ok(courses);
        }

        [HttpGet("courses/{id}")]
        public async Task<ActionResult<CourseDto>> GetCourseById(int id)
        {
            var course = await _context.Courses
                .Include(c => c.Instructor)
                .Where(c => c.Id == id)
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
                .FirstOrDefaultAsync();

            if (course == null)
                return NotFound();

            return Ok(course);
        }

        [HttpPost("courses")]
        public async Task<ActionResult<CourseDto>> CreateCourse([FromBody] CreateCourseDto createCourseDto)
        {
            var instructor = await _context.Users.FindAsync(createCourseDto.InstructorId);
            if (instructor == null || instructor.Role != UserRole.Instructor)
                return BadRequest("Invalid instructor");

            var course = new Course
            {
                Title = createCourseDto.Title,
                Description = createCourseDto.Description,
                ImageUrl = createCourseDto.ImageUrl,
                Price = createCourseDto.Price,
                IsPublished = createCourseDto.IsPublished,
                InstructorId = createCourseDto.InstructorId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCourseById), new { id = course.Id }, new CourseDto
            {
                Id = course.Id,
                Title = course.Title,
                Description = course.Description,
                ImageUrl = course.ImageUrl,
                Price = course.Price,
                IsPublished = course.IsPublished,
                CreatedAt = course.CreatedAt,
                UpdatedAt = course.UpdatedAt,
                Instructor = new UserDto
                {
                    Id = instructor.Id,
                    FirstName = instructor.FirstName,
                    LastName = instructor.LastName,
                    Email = instructor.Email,
                    Role = instructor.Role,
                    IsActive = instructor.IsActive,
                    CreatedAt = instructor.CreatedAt
                }
            });
        }

        [HttpPut("courses/{id}")]
        public async Task<ActionResult> UpdateCourse(int id, [FromBody] UpdateCourseDto updateCourseDto)
        {
            var course = await _context.Courses.FindAsync(id);
            if (course == null)
                return NotFound();

            course.Title = updateCourseDto.Title;
            course.Description = updateCourseDto.Description;
            course.ImageUrl = updateCourseDto.ImageUrl;
            course.Price = updateCourseDto.Price;
            course.IsPublished = updateCourseDto.IsPublished;
            course.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Course updated successfully" });
        }

        [HttpDelete("courses/{id}")]
        public async Task<ActionResult> DeleteCourse(int id)
        {
            var course = await _context.Courses.FindAsync(id);
            if (course == null)
                return NotFound();

            _context.Courses.Remove(course);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Course deleted successfully" });
        }

        // Quiz Management
        [HttpGet("quizzes")]
        public async Task<ActionResult<List<QuizDto>>> GetAllQuizzes()
        {
            var quizzes = await _context.Quizzes
                .Include(q => q.Course)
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
                    Course = new CourseDto
                    {
                        Id = q.Course.Id,
                        Title = q.Course.Title,
                        Description = q.Course.Description
                    },
                    QuestionCount = q.Questions.Count,
                    AttemptCount = q.Attempts.Count
                })
                .ToListAsync();

            return Ok(quizzes);
        }

        [HttpGet("quizzes/{id}")]
        public async Task<ActionResult<QuizDto>> GetQuizById(int id)
        {
            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .Where(q => q.Id == id)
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
                    Course = new CourseDto
                    {
                        Id = q.Course.Id,
                        Title = q.Course.Title,
                        Description = q.Course.Description
                    },
                    QuestionCount = q.Questions.Count,
                    AttemptCount = q.Attempts.Count
                })
                .FirstOrDefaultAsync();

            if (quiz == null)
                return NotFound();

            return Ok(quiz);
        }

        [HttpPost("quizzes")]
        public async Task<ActionResult<QuizDto>> CreateQuiz([FromBody] CreateQuizDto createQuizDto)
        {
            var course = await _context.Courses.FindAsync(createQuizDto.CourseId);
            if (course == null)
                return BadRequest("Invalid course");

            var quiz = new Quiz
            {
                Title = createQuizDto.Title,
                Description = createQuizDto.Description,
                TimeLimitMinutes = createQuizDto.TimeLimitMinutes,
                StartTime = createQuizDto.StartTime,
                EndTime = createQuizDto.EndTime,
                IsActive = createQuizDto.IsActive,
                CourseId = createQuizDto.CourseId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetQuizById), new { id = quiz.Id }, new QuizDto
            {
                Id = quiz.Id,
                Title = quiz.Title,
                Description = quiz.Description,
                TimeLimitMinutes = quiz.TimeLimitMinutes,
                StartTime = quiz.StartTime,
                EndTime = quiz.EndTime,
                IsActive = quiz.IsActive,
                CreatedAt = quiz.CreatedAt,
                Course = new CourseDto
                {
                    Id = course.Id,
                    Title = course.Title,
                    Description = course.Description
                }
            });
        }

        [HttpPut("quizzes/{id}")]
        public async Task<ActionResult> UpdateQuiz(int id, [FromBody] UpdateQuizDto updateQuizDto)
        {
            var quiz = await _context.Quizzes.FindAsync(id);
            if (quiz == null)
                return NotFound();

            quiz.Title = updateQuizDto.Title;
            quiz.Description = updateQuizDto.Description;
            quiz.TimeLimitMinutes = updateQuizDto.TimeLimitMinutes;
            quiz.StartTime = updateQuizDto.StartTime;
            quiz.EndTime = updateQuizDto.EndTime;
            quiz.IsActive = updateQuizDto.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz updated successfully" });
        }

        [HttpDelete("quizzes/{id}")]
        public async Task<ActionResult> DeleteQuiz(int id)
        {
            var quiz = await _context.Quizzes.FindAsync(id);
            if (quiz == null)
                return NotFound();

            _context.Quizzes.Remove(quiz);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz deleted successfully" });
        }

        // Analytics
        [HttpGet("analytics/users")]
        public async Task<ActionResult<object>> GetUserAnalytics()
        {
            var userGrowth = await _context.Users
                .GroupBy(u => new { u.CreatedAt.Year, u.CreatedAt.Month })
                .Select(g => new { Period = $"{g.Key.Year}-{g.Key.Month}", Count = g.Count() })
                .OrderBy(x => x.Period)
                .ToListAsync();

            return Ok(userGrowth);
        }

        [HttpGet("analytics/courses")]
        public async Task<ActionResult<object>> GetCourseAnalytics()
        {
            var coursePerformance = await _context.Courses
                .Select(c => new
                {
                    CourseId = c.Id,
                    Title = c.Title,
                    EnrollmentCount = c.Enrollments.Count,
                    CompletionRate = c.Enrollments.Count > 0 
                        ? (double)c.Enrollments.Count(e => e.IsCompleted) / c.Enrollments.Count * 100 
                        : 0
                })
                .ToListAsync();

            return Ok(coursePerformance);
        }

        [HttpGet("analytics/quizzes")]
        public async Task<ActionResult<object>> GetQuizAnalytics()
        {
            var quizPerformance = await _context.Quizzes
                .Select(q => new
                {
                    QuizId = q.Id,
                    Title = q.Title,
                    AttemptCount = q.Attempts.Count,
                    AverageScore = q.Attempts.Count > 0 
                        ? q.Attempts.Average(a => a.Score) 
                        : 0
                })
                .ToListAsync();

            return Ok(quizPerformance);
        }

        [HttpGet("analytics/revenue")]
        public ActionResult<object> GetRevenueAnalytics()
        {
            // Placeholder for revenue analytics
            return Ok(new { message = "Revenue analytics not implemented yet" });
        }

        // Export Data
        [HttpGet("export/users")]
        public async Task<ActionResult> ExportUsers()
        {
            var users = await _context.Users
                .Select(u => new { u.FirstName, u.LastName, u.Email, u.Role, u.IsActive, u.CreatedAt })
                .ToListAsync();

            // Placeholder for CSV export
            return Ok(users);
        }

        [HttpGet("export/courses")]
        public async Task<ActionResult> ExportCourses()
        {
            var courses = await _context.Courses
                .Include(c => c.Instructor)
                .Select(c => new { c.Title, c.Description, c.Price, c.IsPublished, Instructor = $"{c.Instructor.FirstName} {c.Instructor.LastName}", c.CreatedAt })
                .ToListAsync();

            // Placeholder for CSV export
            return Ok(courses);
        }

        [HttpGet("export/quizzes")]
        public async Task<ActionResult> ExportQuizzes()
        {
            var quizzes = await _context.Quizzes
                .Include(q => q.Course)
                .Select(q => new { q.Title, q.Description, Course = q.Course.Title, q.IsActive, q.CreatedAt })
                .ToListAsync();

            // Placeholder for CSV export
            return Ok(quizzes);
        }

        [HttpGet("export/enrollments")]
        public async Task<ActionResult> ExportEnrollments()
        {
            var enrollments = await _context.Enrollments
                .Include(e => e.Student)
                .Include(e => e.Course)
                .Select(e => new { Student = $"{e.Student.FirstName} {e.Student.LastName}", Course = e.Course.Title, e.EnrolledAt, e.IsCompleted })
                .ToListAsync();

            // Placeholder for CSV export
            return Ok(enrollments);
        }
    }
} 