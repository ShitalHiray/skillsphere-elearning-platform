package com.skillsphere.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import jakarta.annotation.PostConstruct;
import java.io.File;

@Configuration
public class FileUploadConfig {

    @Value("${media.upload.dir}")
    private String uploadDir;

    @PostConstruct
    public void init() {
        File uploadDirectory = new File(uploadDir);
        if (!uploadDirectory.exists()) {
            if (uploadDirectory.mkdirs()) {
                System.out.println("Created upload directory: " + uploadDir);
            } else {
                System.err.println("Failed to create upload directory: " + uploadDir);
            }
        }
    }
} 