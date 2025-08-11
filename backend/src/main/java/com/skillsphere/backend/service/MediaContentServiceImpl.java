package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.MediaContentDTO;
import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.MediaContent;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.CourseRepository;
import com.skillsphere.backend.repository.MediaContentRepository;

import jakarta.transaction.Transactional;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
@Data
@RequiredArgsConstructor
public class MediaContentServiceImpl implements MediaContentService {

    private final MediaContentRepository mediaContentRepository;
    private final CourseRepository courseRepository;

    @Value("${media.upload.dir}")
    private String uploadDir;

    @Value("${media.base.url:/media/download/}")
    private String baseUrl;

    private static final long MAX_FILE_SIZE = 200 * 1024 * 1024; // 200MB

    @Override
    public MediaContentDTO uploadMedia(Long courseId, MultipartFile file, User instructor) throws IOException {
        return uploadMedia(courseId, file, instructor, null);
    }

    @Override
    public MediaContentDTO uploadMedia(Long courseId, MultipartFile file, User instructor, String materialType) throws IOException {
        // 1. Course must exist
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // 2. Check if user is instructor of the course
        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("You are not authorized to upload media for this course");
        }

        // 3. File validation
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File exceeds 200MB limit");
        }

        // 4. Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String storedFilename = UUID.randomUUID() + "." + extension;

        // 5. Save file to disk
        Path destination = Paths.get(uploadDir).resolve(storedFilename);
        Files.createDirectories(destination.getParent());
        file.transferTo(destination.toFile());

        // 6. Save media metadata in DB
        MediaContent media = MediaContent.builder()
                .course(course)
                .originalFileName(originalFilename)
                .storedFileName(storedFilename)
                .fileType(file.getContentType())
                .materialType(materialType)
                .fileSize(file.getSize())
                .filePath(destination.toString())
                .build();

        System.out.println("=== MEDIA CONTENT CREATION DEBUG ===");
        System.out.println("File details - Name: " + originalFilename + ", Size: " + file.getSize() + ", Type: " + file.getContentType());
        System.out.println("Course ID: " + course.getId());
        System.out.println("Stored filename: " + storedFilename);
        System.out.println("File path: " + destination.toString());
        System.out.println("=== END MEDIA CONTENT CREATION DEBUG ===");
        
        MediaContent saved;
        try {
            saved = mediaContentRepository.save(media);
            System.out.println("Saved MediaContent with ID: " + saved.getId());
            System.out.println("File saved successfully to database!");
        } catch (Exception e) {
            System.err.println("Error saving MediaContent: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to save media content: " + e.getMessage(), e);
        }

        // 7. Return as DTO
        return MediaContentDTO.builder()
                .id(saved.getId())
                .originalFileName(saved.getOriginalFileName())
                .storedFileName(saved.getStoredFileName())
                .fileType(saved.getFileType())
                .materialType(saved.getMaterialType())
                .fileSize(saved.getFileSize())
                .fileUrl(baseUrl + saved.getId()) // could be adjusted
                .build();
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            throw new IllegalArgumentException("Invalid file name");
        }
        return filename.substring(filename.lastIndexOf('.') + 1);
    }

    @Override
    public void deleteMedia(Long mediaId, User instructor) {
        // 1. Check if media exists
        MediaContent media = mediaContentRepository.findById(mediaId)
                .orElseThrow(() -> new IllegalArgumentException("Media not found"));

        // 2. Check if the instructor owns the course
        if (!media.getCourse().getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("You are not authorized to delete this media");
        }

        // 3. Delete file from the disk
        Path filePath = Paths.get(media.getFilePath());
        try {
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete the file from disk", e);
        }

        // 4. Delete media record from database
        mediaContentRepository.delete(media);
    }

    @Override
    public List<MediaContentDTO> getMediaByCourse(Long courseId, User instructor) {
        // 1. Validate course
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // 2. Check ownership
        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("You are not authorized to view media for this course");
        }

        // 3. Fetch media and map to DTOs
        List<MediaContent> mediaList = mediaContentRepository.findByCourse(course);
        return mediaList.stream()
                .map(media -> MediaContentDTO.builder()
                        .id(media.getId())
                        .originalFileName(media.getOriginalFileName())
                        .storedFileName(media.getStoredFileName())
                        .fileType(media.getFileType())
                        .materialType(media.getMaterialType())
                        .fileSize(media.getFileSize())
                        .fileUrl(baseUrl + media.getId())
                        .build())
                .toList();
    }


    @Override
    public Resource downloadMedia(Long mediaId, User instructor) {
        // 1. Fetch media
        MediaContent media = mediaContentRepository.findById(mediaId)
                .orElseThrow(() -> new IllegalArgumentException("Media not found"));

        // 2. Validate course ownership
        Course course = media.getCourse();
        if (!course.getInstructor().getId().equals(instructor.getId())) {
            throw new SecurityException("You are not authorized to access this file");
        }

        // 3. Return as file resource
        try {
            Path path = Paths.get(media.getFilePath());
            return new org.springframework.core.io.UrlResource(path.toUri());
        } catch (Exception e) {
            throw new RuntimeException("Failed to load file: " + e.getMessage());
        }
    }

    @Override
    public List<MediaContentDTO> getCourseMaterialsForStudent(Long courseId, User student) {
        // 1. Validate course exists
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        // 2. Check if student is enrolled in this course
        boolean isEnrolled = course.getEnrollments().stream()
                .anyMatch(enrollment -> enrollment.getStudent().getId().equals(student.getId()));
        
        if (!isEnrolled) {
            throw new SecurityException("You are not enrolled in this course");
        }

        // 3. Fetch media and map to DTOs
        List<MediaContent> mediaList = mediaContentRepository.findByCourse(course);
        return mediaList.stream()
                .map(media -> {
                    // Determine the appropriate URL based on file type
                    String fileUrl;
                    if (media.getFileType() != null && 
                        (media.getFileType().startsWith("video/") || media.getFileType().startsWith("audio/"))) {
                        // For video/audio files, use streaming endpoint
                        fileUrl = "/api/student/materials/" + media.getId() + "/stream";
                    } else {
                        // For other files (PDF, images), use download endpoint
                        fileUrl = "/api/student/materials/" + media.getId() + "/download";
                    }
                    
                    return MediaContentDTO.builder()
                            .id(media.getId())
                            .originalFileName(media.getOriginalFileName())
                            .storedFileName(media.getStoredFileName())
                            .fileType(media.getFileType())
                            .materialType(media.getMaterialType())
                            .fileSize(media.getFileSize())
                            .fileUrl(fileUrl)
                            .build();
                })
                .toList();
    }

    @Override
    public ResponseEntity<?> downloadMaterialForStudent(Long mediaId, User student) {
        // 1. Fetch media
        MediaContent media = mediaContentRepository.findById(mediaId)
                .orElseThrow(() -> new IllegalArgumentException("Media not found"));

        // 2. Check if student is enrolled in the course
        Course course = media.getCourse();
        boolean isEnrolled = course.getEnrollments().stream()
                .anyMatch(enrollment -> enrollment.getStudent().getId().equals(student.getId()));
        
        if (!isEnrolled) {
            throw new SecurityException("You are not enrolled in this course");
        }

        // 3. Return file as downloadable resource
        try {
            Path path = Paths.get(media.getFilePath());
            Resource resource = new org.springframework.core.io.UrlResource(path.toUri());
            
            String contentType = Files.probeContentType(path);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + media.getOriginalFileName() + "\"")
                    .body(resource);
        } catch (Exception e) {
            throw new RuntimeException("Failed to load file: " + e.getMessage());
        }
    }

    @Override
    public ResponseEntity<?> streamMaterialForStudent(Long mediaId, User student, String rangeHeader) {
        System.out.println("=== STREAM MATERIAL FOR STUDENT ===");
        System.out.println("Media ID: " + mediaId);
        System.out.println("Student: " + student.getUsername());
        System.out.println("Range Header: " + rangeHeader);
        
        // 1. Fetch media
        MediaContent media = mediaContentRepository.findById(mediaId)
                .orElseThrow(() -> new IllegalArgumentException("Media not found"));

        System.out.println("Media found: " + media.getOriginalFileName());
        System.out.println("File path: " + media.getFilePath());
        System.out.println("File type: " + media.getFileType());

        // 2. Check if student is enrolled in the course
        Course course = media.getCourse();
        boolean isEnrolled = course.getEnrollments().stream()
                .anyMatch(enrollment -> enrollment.getStudent().getId().equals(student.getId()));
        
        if (!isEnrolled) {
            System.out.println("Student not enrolled in course");
            throw new SecurityException("You are not enrolled in this course");
        }

        System.out.println("Student is enrolled in course");

        // 3. Return file as streamable resource (for video/audio playback)
        try {
            Path path = Paths.get(media.getFilePath());
            System.out.println("File exists: " + Files.exists(path));
            System.out.println("File size: " + Files.size(path));
            
            Resource resource = new org.springframework.core.io.UrlResource(path.toUri());
            
            String contentType = Files.probeContentType(path);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }
            
            System.out.println("Content type: " + contentType);

            // For video/audio files, support range requests for streaming
            if (rangeHeader != null && (contentType.startsWith("video/") || contentType.startsWith("audio/"))) {
                System.out.println("Handling range request");
                return handleRangeRequest(path, rangeHeader, contentType, media.getOriginalFileName());
            }

            System.out.println("Returning full resource");
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.ACCEPT_RANGES, "bytes")
                    .body(resource);
        } catch (Exception e) {
            System.err.println("Error streaming material: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to load file: " + e.getMessage());
        }
    }

    private ResponseEntity<?> handleRangeRequest(Path path, String rangeHeader, String contentType, String filename) throws IOException {
        long fileSize = Files.size(path);
        String[] ranges = rangeHeader.substring("bytes=".length()).split("-");
        long start = Long.parseLong(ranges[0]);
        long end = ranges.length > 1 && !ranges[1].isEmpty() ? Long.parseLong(ranges[1]) : fileSize - 1;
        
        long contentLength = end - start + 1;
        
        try (var inputStream = Files.newInputStream(path);
             var skipStream = new java.io.BufferedInputStream(inputStream)) {
            
            skipStream.skip(start);
            
            byte[] buffer = new byte[8192];
            java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
            long remaining = contentLength;
            
            while (remaining > 0) {
                int read = skipStream.read(buffer, 0, (int) Math.min(buffer.length, remaining));
                if (read == -1) break;
                baos.write(buffer, 0, read);
                remaining -= read;
            }
            
            return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_RANGE, "bytes " + start + "-" + end + "/" + fileSize)
                    .header(HttpHeaders.ACCEPT_RANGES, "bytes")
                    .header(HttpHeaders.CONTENT_LENGTH, String.valueOf(contentLength))
                    .body(baos.toByteArray());
        }
    }
}
