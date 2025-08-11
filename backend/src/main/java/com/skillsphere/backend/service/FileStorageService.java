package com.skillsphere.backend.service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {
	
	@Value("${media.upload.dir}")
	private String baseUploadDir;
	
	private String getUploadDir() {
		return baseUploadDir + "/course-covers";
	}

    public String saveFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IOException("Cannot store empty file.");
        }

        System.out.println("=== FILE STORAGE SERVICE - SAVE FILE ===");
        System.out.println("Original filename: " + file.getOriginalFilename());
        System.out.println("File size: " + file.getSize() + " bytes");
        System.out.println("Content type: " + file.getContentType());

        // Make sure directory exists
        String uploadDir = getUploadDir();
        File dir = new File(uploadDir);
        System.out.println("Current working directory: " + System.getProperty("user.dir"));
        System.out.println("Base upload directory: " + baseUploadDir);
        System.out.println("Target directory path: " + dir.getAbsolutePath());
        if (!dir.exists()) {
            boolean created = dir.mkdirs();
            System.out.println("Created directory: " + dir.getAbsolutePath() + " (success: " + created + ")");
        } else {
            System.out.println("Directory exists: " + dir.getAbsolutePath());
        }

        // Create a unique file name
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String fileName = UUID.randomUUID() + extension;
        Path filePath = Paths.get(uploadDir, fileName);

        System.out.println("Generated filename: " + fileName);
        System.out.println("Full file path: " + filePath.toAbsolutePath());

        // Save the file to disk
        Files.copy(file.getInputStream(), filePath);

        // Return the relative path you want to store in DB
        String relativePath = "/uploads/course-covers/" + fileName;
        System.out.println("Returning relative path: " + relativePath);
        System.out.println("File should be accessible at: http://localhost:8080" + relativePath);
        System.out.println("=== FILE STORAGE SERVICE - SAVE FILE COMPLETE ===");

        return relativePath;
    }
}
