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
    public class ContentController : ControllerBase
    {
        private readonly LMSDbContext _context;
        private readonly FileService _fileService;
        private readonly IWebHostEnvironment _environment;

        public ContentController(LMSDbContext context, FileService fileService, IWebHostEnvironment environment)
        {
            _context = context;
            _fileService = fileService;
            _environment = environment;
        }

        [Authorize(Roles = "Instructor")]
        [HttpPost("upload/{courseId}")]
        public async Task<ActionResult<CourseContentDto>> UploadContent(int courseId, [FromForm] CreateContentRequest request, IFormFile file)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Verify course belongs to instructor
            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.InstructorId == instructorId);
            if (course == null)
                return NotFound("Course not found");

            if (file == null)
                return BadRequest("No file provided");

            try
            {
                // Save file
                var filePath = await _fileService.SaveFileAsync(file, $"courses/{courseId}");
                var contentType = _fileService.GetContentType(file.FileName);

                // Create content record
                var content = new CourseContent
                {
                    Title = request.Title,
                    Description = request.Description,
                    FilePath = filePath,
                    FileName = file.FileName,
                    FileSize = file.Length,
                    ContentType = contentType,
                    OrderIndex = request.OrderIndex,
                    CourseId = courseId
                };

                _context.CourseContents.Add(content);
                await _context.SaveChangesAsync();

                return Ok(new CourseContentDto
                {
                    Id = content.Id,
                    Title = content.Title,
                    Description = content.Description,
                    FilePath = content.FilePath,
                    FileName = content.FileName,
                    FileSize = content.FileSize,
                    ContentType = content.ContentType,
                    OrderIndex = content.OrderIndex,
                    CreatedAt = content.CreatedAt
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [Authorize(Roles = "Instructor")]
        [HttpGet("course/{courseId}")]
        public async Task<ActionResult<List<CourseContentDto>>> GetCourseContents(int courseId)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Verify course belongs to instructor
            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == courseId && c.InstructorId == instructorId);
            if (course == null)
                return NotFound("Course not found");

            var contents = await _context.CourseContents
                .Where(cc => cc.CourseId == courseId)
                .OrderBy(cc => cc.OrderIndex)
                .Select(cc => new CourseContentDto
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
                })
                .ToListAsync();

            return Ok(contents);
        }

        [Authorize]
        [HttpGet("course/{courseId}/enrolled")]
        public async Task<ActionResult<List<CourseContentDto>>> GetEnrolledCourseContents(int courseId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            // Check if user is enrolled in the course or is the instructor
            var isEnrolled = await _context.Enrollments
                .AnyAsync(e => e.CourseId == courseId && e.StudentId == userId);

            var isInstructor = await _context.Courses
                .AnyAsync(c => c.Id == courseId && c.InstructorId == userId);

            if (!isEnrolled && !isInstructor)
                return Forbid("You must be enrolled in this course to view its content");

            var contents = await _context.CourseContents
                .Where(cc => cc.CourseId == courseId)
                .OrderBy(cc => cc.OrderIndex)
                .Select(cc => new CourseContentDto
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
                })
                .ToListAsync();

            return Ok(contents);
        }

        [Authorize]
        [HttpGet("{id}")]
        public async Task<ActionResult<CourseContentDto>> GetContentById(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            var content = await _context.CourseContents
                .Include(cc => cc.Course)
                .FirstOrDefaultAsync(cc => cc.Id == id);

            if (content == null)
                return NotFound();

            // Check if user is enrolled in the course or is the instructor
            var isEnrolled = await _context.Enrollments
                .AnyAsync(e => e.CourseId == content.CourseId && e.StudentId == userId);

            var isInstructor = content.Course.InstructorId == userId;

            if (!isEnrolled && !isInstructor)
                return Forbid("You must be enrolled in this course to view its content");

            return Ok(new CourseContentDto
            {
                Id = content.Id,
                Title = content.Title,
                Description = content.Description,
                FilePath = content.FilePath,
                FileName = content.FileName,
                FileSize = content.FileSize,
                ContentType = content.ContentType,
                OrderIndex = content.OrderIndex,
                CreatedAt = content.CreatedAt
            });
        }

        [Authorize(Roles = "Instructor")]
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateContent(int id, CreateContentRequest request)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var content = await _context.CourseContents
                .Include(cc => cc.Course)
                .FirstOrDefaultAsync(cc => cc.Id == id && cc.Course.InstructorId == instructorId);

            if (content == null)
                return NotFound();

            content.Title = request.Title;
            content.Description = request.Description;
            content.OrderIndex = request.OrderIndex;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Content updated successfully" });
        }

        [Authorize(Roles = "Instructor")]
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteContent(int id)
        {
            var instructorId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var content = await _context.CourseContents
                .Include(cc => cc.Course)
                .FirstOrDefaultAsync(cc => cc.Id == id && cc.Course.InstructorId == instructorId);

            if (content == null)
                return NotFound();

            // Delete file from storage
            _fileService.DeleteFile(content.FilePath);

            // Delete from database
            _context.CourseContents.Remove(content);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Content deleted successfully" });
        }

        [Authorize]
        [HttpGet("download/{id}")]
        public async Task<IActionResult> DownloadContent(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            var content = await _context.CourseContents
                .Include(cc => cc.Course)
                .FirstOrDefaultAsync(cc => cc.Id == id);

            if (content == null)
                return NotFound();

            // Check if user is enrolled in the course or is the instructor
            var isEnrolled = await _context.Enrollments
                .AnyAsync(e => e.CourseId == content.CourseId && e.StudentId == userId);

            var isInstructor = content.Course.InstructorId == userId;

            if (!isEnrolled && !isInstructor)
                return Forbid("You must be enrolled in this course to download its content");

            var webRoot = string.IsNullOrEmpty(_environment.WebRootPath)
                ? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot")
                : _environment.WebRootPath;
            var safeRel = content.FilePath.Replace("\\", "/").TrimStart('/', '\\');
            var filePath = Path.Combine(webRoot, safeRel);
            if (!System.IO.File.Exists(filePath))
                return NotFound("File not found");

            var memory = new MemoryStream();
            using (var stream = new FileStream(filePath, FileMode.Open))
            {
                await stream.CopyToAsync(memory);
            }
            memory.Position = 0;

            return File(memory, "application/octet-stream", content.FileName);
        }

        [Authorize]
        [HttpGet("view/{id}")]
        public async Task<IActionResult> ViewContent(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            var content = await _context.CourseContents
                .Include(cc => cc.Course)
                .FirstOrDefaultAsync(cc => cc.Id == id);

            if (content == null)
                return NotFound();

            // Check if user is enrolled in the course or is the instructor
            var isEnrolled = await _context.Enrollments
                .AnyAsync(e => e.CourseId == content.CourseId && e.StudentId == userId);

            var isInstructor = content.Course.InstructorId == userId;

            if (!isEnrolled && !isInstructor)
                return Forbid("You must be enrolled in this course to view its content");

            var webRoot2 = string.IsNullOrEmpty(_environment.WebRootPath)
                ? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot")
                : _environment.WebRootPath;
            var safeRel2 = content.FilePath.Replace("\\", "/").TrimStart('/', '\\');
            var filePath = Path.Combine(webRoot2, safeRel2);
            if (!System.IO.File.Exists(filePath))
                return NotFound("File not found");

            // For videos, return video stream
            if (content.ContentType == ContentType.Video)
            {
                var videoStream = new FileStream(filePath, FileMode.Open, FileAccess.Read);
                return File(videoStream, "video/mp4", enableRangeProcessing: true);
            }

            // For other files, return file for viewing
            var memory = new MemoryStream();
            using (var stream = new FileStream(filePath, FileMode.Open))
            {
                await stream.CopyToAsync(memory);
            }
            memory.Position = 0;

            var contentType = content.ContentType switch
            {
                ContentType.PDF => "application/pdf",
                ContentType.Image => "image/jpeg",
                _ => "application/octet-stream"
            };

            return File(memory, contentType);
        }
    }
} 