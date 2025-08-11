package com.skillsphere.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.config.annotation.ContentNegotiationConfigurer;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${media.upload.dir}")
    private String uploadDir;

    @Override
    public void configureContentNegotiation(ContentNegotiationConfigurer configurer) {
        configurer
            .defaultContentType(MediaType.APPLICATION_JSON)
            .mediaType("json", MediaType.APPLICATION_JSON)
            .mediaType("xml", MediaType.APPLICATION_XML)
            .mediaType("form", MediaType.MULTIPART_FORM_DATA)
            .mediaType("form-data", MediaType.MULTIPART_FORM_DATA)
            .mediaType("mp4", MediaType.valueOf("video/mp4"))
            .mediaType("webm", MediaType.valueOf("video/webm"))
            .mediaType("avi", MediaType.valueOf("video/avi"))
            .mediaType("mov", MediaType.valueOf("video/quicktime"))
            .favorParameter(false)
            .ignoreAcceptHeader(false);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve uploaded files from uploads directory with CORS headers
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:" + uploadDir + "/")
                .setCachePeriod(3600)
                .resourceChain(true);
        
        // Serve course cover images
        registry.addResourceHandler("/uploads/course-covers/**")
                .addResourceLocations("file:" + uploadDir + "/course-covers/")
                .setCachePeriod(3600)
                .resourceChain(true);
        
        // Serve video files with proper headers
        registry.addResourceHandler("/uploads/videos/**")
                .addResourceLocations("file:" + uploadDir + "/videos/")
                .setCachePeriod(0) // No cache for videos
                .resourceChain(true);
        
        // Serve static resources
        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600)
                .resourceChain(true);
        
        // Serve default course image from frontend public directory
        registry.addResourceHandler("/default-course.png")
                .addResourceLocations("file:../frontend/public/")
                .setCachePeriod(3600)
                .resourceChain(true);
        
        // Also serve default course image from classpath as fallback
        registry.addResourceHandler("/default-course-fallback.png")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600)
                .resourceChain(true);
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/uploads/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "HEAD", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("Content-Length", "Content-Range", "Accept-Ranges")
                .allowCredentials(true)
                .maxAge(3600);
        
        // Add CORS for API endpoints
        registry.addMapping("/api/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "HEAD", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("Content-Length", "Content-Range", "Accept-Ranges", "Content-Disposition")
                .allowCredentials(true)
                .maxAge(3600);
    }
} 