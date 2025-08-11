using Microsoft.AspNetCore.Http;
using LMS.API.Models;

namespace LMS.API.Services
{
    public class FileService
    {
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;

        public FileService(IConfiguration configuration, IWebHostEnvironment environment)
        {
            _configuration = configuration;
            _environment = environment;
        }

        public async Task<string> SaveFileAsync(IFormFile file, string subDirectory = "")
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("File is empty");

            // Validate file size (200MB limit)
            var maxSizeMB = _configuration.GetValue<int>("FileUpload:MaxFileSizeMB", 200);
            var maxSizeBytes = maxSizeMB * 1024 * 1024;
            
            if (file.Length > maxSizeBytes)
                throw new ArgumentException($"File size exceeds the maximum limit of {maxSizeMB}MB");

            // Validate file extension
            var allowedExtensions = _configuration.GetSection("FileUpload:AllowedExtensions").Get<string[]>() ?? 
                                   new[] { 
                                       // Video files
                                       ".mp4", ".avi", ".mov", ".wmv", ".flv", ".webm",
                                       // Audio files
                                       ".mp3", ".wav", ".ogg", ".m4a", ".aac",
                                       // Image files
                                       ".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp",
                                       // Document files
                                       ".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".txt", ".rtf",
                                       // Archive files
                                       ".zip", ".rar", ".7z", ".tar", ".gz"
                                   };
            
            var fileExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(fileExtension))
                throw new ArgumentException($"File type {fileExtension} is not allowed");

            // Resolve a valid web root path
            var webRootPath = _environment.WebRootPath;
            if (string.IsNullOrEmpty(webRootPath))
            {
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            }
            
            // Ensure webroot exists
            Directory.CreateDirectory(webRootPath);

            // Normalize configured upload base path; should be relative to web root
            var configuredUploadPath = _configuration["FileUpload:UploadPath"] ?? "uploads";
            var normalizedConfigured = configuredUploadPath.Replace("\\", "/").TrimStart('/');
            if (normalizedConfigured.StartsWith("wwwroot/", StringComparison.OrdinalIgnoreCase))
            {
                normalizedConfigured = normalizedConfigured.Substring("wwwroot/".Length);
            }

            // Build the absolute upload directory
            var baseUploadPath = normalizedConfigured;
            var safeSubDirectory = (subDirectory ?? string.Empty).Replace("\\", "/").Trim('/');
            var uploadPath = string.IsNullOrEmpty(safeSubDirectory)
                ? Path.Combine(webRootPath, baseUploadPath)
                : Path.Combine(webRootPath, baseUploadPath, safeSubDirectory);
            
            // Ensure the directory exists
            Directory.CreateDirectory(uploadPath);

            // Generate unique filename
            var fileName = $"{Guid.NewGuid()}{fileExtension}";
            var filePath = Path.Combine(uploadPath, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return relative path for database storage (never rooted)
            var relativePath = string.IsNullOrEmpty(safeSubDirectory)
                ? Path.Combine(baseUploadPath, fileName)
                : Path.Combine(baseUploadPath, safeSubDirectory, fileName);
            return relativePath.Replace("\\", "/").TrimStart('/');
        }

        public ContentType GetContentType(string fileName)
        {
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            return extension switch
            {
                // Video files
                ".mp4" or ".avi" or ".mov" or ".wmv" or ".flv" or ".webm" => ContentType.Video,
                // Audio files
                ".mp3" or ".wav" or ".ogg" or ".m4a" or ".aac" => ContentType.Audio,
                // Image files
                ".jpg" or ".jpeg" or ".png" or ".gif" or ".bmp" or ".webp" => ContentType.Image,
                // PDF files
                ".pdf" => ContentType.PDF,
                // Archive files
                ".zip" or ".rar" or ".7z" or ".tar" or ".gz" => ContentType.Archive,
                // Document files
                ".doc" or ".docx" or ".ppt" or ".pptx" or ".xls" or ".xlsx" or ".txt" or ".rtf" => ContentType.Document,
                _ => ContentType.Document
            };
        }

        public void DeleteFile(string filePath)
        {
            if (string.IsNullOrEmpty(filePath))
                return;

            var webRootPath = _environment.WebRootPath;
            if (string.IsNullOrEmpty(webRootPath))
            {
                webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            }

            var safeRelativePath = filePath.Replace("\\", "/").TrimStart('/', '\\');
            var fullPath = Path.Combine(webRootPath, safeRelativePath);
            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
            }
        }
    }
} 