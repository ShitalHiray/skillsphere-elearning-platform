using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;
using LMS.API.Services;
using System.Security.Claims;

namespace LMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CourseController : ControllerBase
    {
        private readonly LMSDbContext _context;
        private readonly FileService _fileService;

        public CourseController(LMSDbContext context, FileService fileService)
        {
            _context = context;
            _fileService = fileService;
        }

        // Test endpoint to check database state
        [HttpGet("test-db")]
        public async Task<ActionResult<object>> TestDatabase()
        {
            try
            {
                var totalUsers = await _context.Users.CountAsync();
                var totalCourses = await _context.Courses.CountAsync();
                var totalQuizzes = await _context.Quizzes.CountAsync();
                
                var instructors = await _context.Users
                    .Where(u => u.Role == UserRole.Instructor)
                    .Select(u => new { u.Id, u.FirstName, u.LastName, u.Email })
                    .ToListAsync();
                
                var courses = await _context.Courses
                    .Include(c => c.Instructor)
                    .Select(c => new { 
                        c.Id, 
                        c.Title, 
                        c.IsPublished, 
                        InstructorId = c.InstructorId,
                        InstructorName = c.Instructor.FirstName + " " + c.Instructor.LastName
                    })
                    .ToListAsync();

                return Ok(new
                {
                    TotalUsers = totalUsers,
                    TotalCourses = totalCourses,
                    TotalQuizzes = totalQuizzes,
                    Instructors = instructors,
                    Courses = courses
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Error = ex.Message, StackTrace = ex.StackTrace });
            }
        }



        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<List<CourseDto>>> GetPublishedCourses()
        {
            try
            {
                Console.WriteLine("Getting published courses");
                
                // Debug: Check total courses in database
                var totalCourses = await _context.Courses.CountAsync();
                Console.WriteLine($"Total courses in database: {totalCourses}");
                
                var publishedCourses = await _context.Courses.Where(c => c.IsPublished).CountAsync();
                Console.WriteLine($"Published courses in database: {publishedCourses}");
                
                var courses = await _context.Courses
                    .Where(c => c.IsPublished)
                    .Include(c => c.Instructor)
                    .OrderByDescending(c => c.CreatedAt)
                    .Select(c => new CourseDto
                    {
                        Id = c.Id,
                        Title = c.Title,
                        Description = c.Description,
                        ImageUrl = c.ImageUrl,
                        CoverImage = c.ImageUrl, // Add CoverImage for frontend compatibility
                        Price = c.Price,
                        IsPublished = c.IsPublished,
                        CreatedAt = c.CreatedAt,
                        UpdatedAt = c.UpdatedAt,
                        Category = c.Category,
                        Level = c.Level,
                        Duration = c.Duration,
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

                Console.WriteLine($"Found {courses.Count} published courses");
                
                // Log first few courses for debugging
                foreach (var course in courses.Take(3))
                {
                    Console.WriteLine($"Course: {course.Title} by {course.Instructor.FirstName} {course.Instructor.LastName} (ID: {course.Id})");
                }

                return Ok(courses);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in GetPublishedCourses: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { message = "An error occurred while fetching courses", details = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CourseDetailDto>> GetCourse(int id)
        {
            // Get the current user's ID and role
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRoleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
            
            var course = await _context.Courses
                .Include(c => c.Instructor)
                .Include(c => c.Contents.OrderBy(cc => cc.OrderIndex))
                .Include(c => c.Quizzes)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (course == null)
                return NotFound();

            // Check if user can view this course
            bool canView = false;
            
            // Published courses can be viewed by anyone
            if (course.IsPublished)
            {
                canView = true;
            }
            // Unpublished courses can only be viewed by the instructor who created them
            else if (userRoleClaim == "Instructor" && userIdClaim != null)
            {
                var instructorId = int.Parse(userIdClaim);
                canView = course.InstructorId == instructorId;
            }

            if (!canView)
                return NotFound(); // Return NotFound instead of Forbidden to not reveal course existence

            var courseDto = new CourseDetailDto
            {
                Id = course.Id,
                Title = course.Title,
                Description = course.Description,
                ImageUrl = course.ImageUrl,
                CoverImage = course.ImageUrl, // Map ImageUrl to CoverImage for frontend
                Price = course.Price,
                IsPublished = course.IsPublished,
                CreatedAt = course.CreatedAt,
                UpdatedAt = course.UpdatedAt,
                Category = course.Category,
                Level = course.Level,
                Duration = course.Duration,
                Instructor = new UserDto
                {
                    Id = course.Instructor.Id,
                    FirstName = course.Instructor.FirstName,
                    LastName = course.Instructor.LastName,
                    Email = course.Instructor.Email,
                    Role = course.Instructor.Role,
                    IsActive = course.Instructor.IsActive,
                    CreatedAt = course.Instructor.CreatedAt
                },
                ContentCount = course.Contents.Count,
                EnrollmentCount = course.Enrollments.Count,
                QuizCount = course.Quizzes.Count,
                Contents = course.Contents.Select(cc => new CourseContentDto
                {
                    Id = cc.Id,
                    Title = cc.Title,
                    Description = cc.Description,
                    FilePath = cc.FilePath,
                    FileName = cc.FileName,
                    FileSize = cc.FileSize,
                    ContentType = cc.ContentType,
                    OrderIndex = cc.OrderIndex,
                    CreatedAt = cc.CreatedAt
                }).ToList(),
                Quizzes = course.Quizzes.Select(q => new QuizDto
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
                    AttemptCount = q.Attempts.Count
                }).ToList()
            };

            return Ok(courseDto);
        }

        [Authorize(Roles = "Instructor")]
        [HttpGet("my-courses")]
        public async Task<ActionResult<List<CourseDto>>> GetMyCourses()
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            Console.WriteLine($"Getting courses for instructor ID: {instructorId}");

            // Debug: Check total courses for this instructor
            var instructorCourses = await _context.Courses.Where(c => c.InstructorId == instructorId).CountAsync();
            Console.WriteLine($"Total courses for instructor {instructorId}: {instructorCourses}");

            var courses = await _context.Courses
                .Where(c => c.InstructorId == instructorId)
                .Select(c => new CourseDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    Description = c.Description,
                    ImageUrl = c.ImageUrl,
                    CoverImage = c.ImageUrl, // Set CoverImage to match ImageUrl
                    Price = c.Price,
                    IsPublished = c.IsPublished,
                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt,
                    Category = c.Category,
                    Level = c.Level,
                    Duration = c.Duration,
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

            Console.WriteLine($"Returning {courses.Count} courses for instructor {instructorId}");
            return Ok(courses);
        }

        [Authorize(Roles = "Instructor")]
        [HttpPost]
        public async Task<ActionResult<CourseDto>> CreateCourse([FromForm] CreateCourseRequest request, IFormFile? coverImage = null)
        {
            try
            {
                Console.WriteLine("=== Course Creation Started ===");
                Console.WriteLine($"Request received at: {DateTime.UtcNow}");
                Console.WriteLine($"Content-Type: {Request.ContentType}");
                Console.WriteLine($"Content-Length: {Request.ContentLength}");
                
                var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
                
                if (instructorId == 0)
                {
                    Console.WriteLine("Invalid instructor ID: 0");
                    return BadRequest(new { message = "Invalid instructor ID" });
                }

                Console.WriteLine($"Creating course for instructor {instructorId}: {request.Title}");
                Console.WriteLine($"Request data: Title={request.Title}, Description={request.Description?.Substring(0, Math.Min(50, request.Description.Length))}...");

                // Validate request
                if (string.IsNullOrWhiteSpace(request.Title))
                {
                    Console.WriteLine("Validation failed: Title is empty");
                    return BadRequest(new { message = "Course title is required" });
                }

                if (string.IsNullOrWhiteSpace(request.Description))
                {
                    Console.WriteLine("Validation failed: Description is empty");
                    return BadRequest(new { message = "Course description is required" });
                }

                string? imageUrl = null;
                
                // Handle cover image upload
                if (coverImage != null)
                {
                    try
                    {
                        Console.WriteLine($"Uploading cover image: {coverImage.FileName}, Size: {coverImage.Length} bytes, Content-Type: {coverImage.ContentType}");
                        var filePath = await _fileService.SaveFileAsync(coverImage, "courses/covers");
                        imageUrl = filePath;
                        Console.WriteLine($"Cover image saved to: {imageUrl}");
                    }
                    catch (ArgumentException ex)
                    {
                        Console.WriteLine($"Error saving cover image: {ex.Message}");
                        return BadRequest(new { message = ex.Message });
                    }
                }
                else
                {
                    Console.WriteLine("No cover image provided");
                }

                var course = new Course
                {
                    Title = request.Title.Trim(),
                    Description = request.Description.Trim(),
                    Price = request.Price,
                    ImageUrl = imageUrl,
                    Category = request.Category?.Trim(),
                    Level = request.Level?.Trim(),
                    Duration = request.Duration?.Trim(),
                    YoutubeIntroUrl = request.YoutubeIntroUrl?.Trim(),
                    Requirements = request.Requirements?.Trim(),
                    LearningOutcomes = request.LearningOutcomes?.Trim(),
                    IsPublished = request.IsPublished,
                    InstructorId = instructorId,
                    CreatedAt = DateTime.UtcNow
                };

                Console.WriteLine($"Adding course to database: {course.Title}");
                _context.Courses.Add(course);
                
                var saveResult = await _context.SaveChangesAsync();
                Console.WriteLine($"Database save result: {saveResult} rows affected");

                Console.WriteLine($"Course created with ID: {course.Id}");

                // Reload the course with instructor information
                var createdCourse = await _context.Courses
                    .Include(c => c.Instructor)
                    .FirstOrDefaultAsync(c => c.Id == course.Id);

                if (createdCourse == null)
                {
                    Console.WriteLine("ERROR: Course was not found after creation!");
                    return StatusCode(500, new { message = "Course was created but could not be retrieved" });
                }

                Console.WriteLine($"Course loaded successfully: {createdCourse.Title} by {createdCourse.Instructor.FirstName}");

                var courseDto = new CourseDto
                {
                    Id = createdCourse.Id,
                    Title = createdCourse.Title,
                    Description = createdCourse.Description,
                    ImageUrl = createdCourse.ImageUrl,
                    Price = createdCourse.Price,
                    IsPublished = createdCourse.IsPublished,
                    CreatedAt = createdCourse.CreatedAt,
                    UpdatedAt = createdCourse.UpdatedAt,
                    Instructor = new UserDto
                    {
                        Id = createdCourse.Instructor.Id,
                        FirstName = createdCourse.Instructor.FirstName,
                        LastName = createdCourse.Instructor.LastName,
                        Email = createdCourse.Instructor.Email,
                        Role = createdCourse.Instructor.Role,
                        IsActive = createdCourse.Instructor.IsActive,
                        CreatedAt = createdCourse.Instructor.CreatedAt
                    },
                    ContentCount = 0,
                    EnrollmentCount = 0,
                    QuizCount = 0
                };

                Console.WriteLine($"Returning course DTO: {courseDto.Title} (ID: {courseDto.Id})");
                Console.WriteLine("=== Course Creation Completed Successfully ===");
                return CreatedAtAction(nameof(GetCourse), new { id = course.Id }, courseDto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in CreateCourse: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                Console.WriteLine("=== Course Creation Failed ===");
                return StatusCode(500, new { message = "An error occurred while creating the course", details = ex.Message });
            }
        }

        [Authorize(Roles = "Instructor")]
        [HttpPost("create-json")]
        public async Task<ActionResult<CourseDto>> CreateCourseJson([FromBody] CreateCourseRequest request)
        {
            try
            {
                Console.WriteLine("=== Course Creation (JSON) Started ===");
                Console.WriteLine($"Request received at: {DateTime.UtcNow}");
                Console.WriteLine($"Content-Type: {Request.ContentType}");
                
                var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
                
                if (instructorId == 0)
                {
                    Console.WriteLine("Invalid instructor ID: 0");
                    return BadRequest(new { message = "Invalid instructor ID" });
                }

                Console.WriteLine($"Creating course for instructor {instructorId}: {request.Title}");

                // Validate request
                if (string.IsNullOrWhiteSpace(request.Title))
                {
                    Console.WriteLine("Validation failed: Title is empty");
                    return BadRequest(new { message = "Course title is required" });
                }

                if (string.IsNullOrWhiteSpace(request.Description))
                {
                    Console.WriteLine("Validation failed: Description is empty");
                    return BadRequest(new { message = "Course description is required" });
                }

                var course = new Course
                {
                    Title = request.Title.Trim(),
                    Description = request.Description.Trim(),
                    Price = request.Price,
                    ImageUrl = null, // No image for JSON endpoint
                    Category = request.Category?.Trim(),
                    Level = request.Level?.Trim(),
                    Duration = request.Duration?.Trim(),
                    YoutubeIntroUrl = request.YoutubeIntroUrl?.Trim(),
                    Requirements = request.Requirements?.Trim(),
                    LearningOutcomes = request.LearningOutcomes?.Trim(),
                    IsPublished = request.IsPublished,
                    InstructorId = instructorId,
                    CreatedAt = DateTime.UtcNow
                };

                Console.WriteLine($"Adding course to database: {course.Title}");
                _context.Courses.Add(course);
                
                var saveResult = await _context.SaveChangesAsync();
                Console.WriteLine($"Database save result: {saveResult} rows affected");

                Console.WriteLine($"Course created with ID: {course.Id}");

                // Reload the course with instructor information
                var createdCourse = await _context.Courses
                    .Include(c => c.Instructor)
                    .FirstOrDefaultAsync(c => c.Id == course.Id);

                if (createdCourse == null)
                {
                    Console.WriteLine("ERROR: Course was not found after creation!");
                    return StatusCode(500, new { message = "Course was created but could not be retrieved" });
                }

                Console.WriteLine($"Course loaded successfully: {createdCourse.Title} by {createdCourse.Instructor.FirstName}");

                var courseDto = new CourseDto
                {
                    Id = createdCourse.Id,
                    Title = createdCourse.Title,
                    Description = createdCourse.Description,
                    ImageUrl = createdCourse.ImageUrl,
                    Price = createdCourse.Price,
                    IsPublished = createdCourse.IsPublished,
                    CreatedAt = createdCourse.CreatedAt,
                    UpdatedAt = createdCourse.UpdatedAt,
                    Instructor = new UserDto
                    {
                        Id = createdCourse.Instructor.Id,
                        FirstName = createdCourse.Instructor.FirstName,
                        LastName = createdCourse.Instructor.LastName,
                        Email = createdCourse.Instructor.Email,
                        Role = createdCourse.Instructor.Role,
                        IsActive = createdCourse.Instructor.IsActive,
                        CreatedAt = createdCourse.Instructor.CreatedAt
                    },
                    ContentCount = 0,
                    EnrollmentCount = 0,
                    QuizCount = 0
                };

                Console.WriteLine($"Returning course DTO: {courseDto.Title} (ID: {courseDto.Id})");
                Console.WriteLine("=== Course Creation (JSON) Completed Successfully ===");
                return CreatedAtAction(nameof(GetCourse), new { id = course.Id }, courseDto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in CreateCourseJson: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                Console.WriteLine("=== Course Creation (JSON) Failed ===");
                return StatusCode(500, new { message = "An error occurred while creating the course", details = ex.Message });
            }
        }

        [Authorize(Roles = "Instructor")]
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateCourse(int id, UpdateCourseRequest request)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == id && c.InstructorId == instructorId);
            if (course == null)
                return NotFound();

            course.Title = request.Title;
            course.Description = request.Description;
            course.Price = request.Price;
            course.IsPublished = request.IsPublished;
            course.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Course updated successfully" });
        }

        [Authorize(Roles = "Instructor")]
        [HttpPut("{id}/toggle-publish")]
        public async Task<ActionResult> ToggleCoursePublish(int id)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == id && c.InstructorId == instructorId);
            if (course == null)
                return NotFound("Course not found or you don't have permission to modify it");

            course.IsPublished = !course.IsPublished;
            course.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { 
                message = $"Course {(course.IsPublished ? "published" : "unpublished")} successfully",
                isPublished = course.IsPublished
            });
        }

        [Authorize(Roles = "Instructor")]
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteCourse(int id)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == id && c.InstructorId == instructorId);
            if (course == null)
                return NotFound();

            _context.Courses.Remove(course);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Course deleted successfully" });
        }
    }
} 