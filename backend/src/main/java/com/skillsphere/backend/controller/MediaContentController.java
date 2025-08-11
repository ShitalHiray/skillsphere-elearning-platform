package com.skillsphere.backend.controller;

import com.skillsphere.backend.dto.MediaContentDTO;
import com.skillsphere.backend.model.User;
import com.skillsphere.backend.service.MediaContentService;
import com.skillsphere.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.util.List;

@RestController
@RequestMapping("/api/instructor/media")
@RequiredArgsConstructor
public class MediaContentController {

    private final MediaContentService mediaContentService;
    private final UserService userService;

    /**
     * ✅ Upload media file (video, PDF, image) for a specific course.
     */
    @PostMapping(value = "/upload/{courseId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadMedia(
            @PathVariable Long courseId,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) {

        try {
            User instructor = userService.getUserByEmail(userDetails.getUsername());
            MediaContentDTO uploaded = mediaContentService.uploadMedia(courseId, file, instructor);
            return ResponseEntity.ok(uploaded);
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("File upload failed: " + e.getMessage());
        }
    }

    /**
     * ✅ List all media files for a given course by instructor.
     */
    @GetMapping("/course/{courseId}")
    public ResponseEntity<?> listMediaByCourse(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserDetails userDetails) {

        try {
            User instructor = userService.getUserByEmail(userDetails.getUsername());
            List<MediaContentDTO> mediaList = mediaContentService.getMediaByCourse(courseId, instructor);
            return ResponseEntity.ok(mediaList);
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * ✅ Download a media file by media ID.
     */
    @GetMapping("/download/{mediaId}")
    public ResponseEntity<Resource> downloadMedia(
            @PathVariable Long mediaId,
            @AuthenticationPrincipal UserDetails userDetails) {

        try {
            User instructor = userService.getUserByEmail(userDetails.getUsername());
            Resource fileResource = mediaContentService.downloadMedia(mediaId, instructor);
            String contentType = Files.probeContentType(fileResource.getFile().toPath());

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType != null ? contentType : MediaType.APPLICATION_OCTET_STREAM_VALUE))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileResource.getFilename() + "\"")
                    .body(fileResource);

        } catch (SecurityException e) {
            return ResponseEntity.status(403).build();
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * ✅ Delete a media file by ID (only instructor who uploaded it can delete).
     */
    @DeleteMapping("/delete/{mediaId}")
    public ResponseEntity<?> deleteMedia(
            @PathVariable Long mediaId,
            @AuthenticationPrincipal UserDetails userDetails) {

        try {
            User instructor = userService.getUserByEmail(userDetails.getUsername());
            mediaContentService.deleteMedia(mediaId, instructor);
            return ResponseEntity.ok("Media deleted successfully");
        } catch (SecurityException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
