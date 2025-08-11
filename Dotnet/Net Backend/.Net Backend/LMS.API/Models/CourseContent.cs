using System.ComponentModel.DataAnnotations;

namespace LMS.API.Models
{
    public enum ContentType
    {
        Video,
        PDF,
        Image,
        Document,
        Audio,
        Archive
    }

    public class CourseContent
    {
        public int Id { get; set; }

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        [Required]
        [StringLength(500)]
        public string FilePath { get; set; } = string.Empty;

        [StringLength(100)]
        public string FileName { get; set; } = string.Empty;

        public long FileSize { get; set; }

        public ContentType ContentType { get; set; }

        public int OrderIndex { get; set; } = 0;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Foreign key
        public int CourseId { get; set; }
        public virtual Course Course { get; set; } = null!;
    }
} 