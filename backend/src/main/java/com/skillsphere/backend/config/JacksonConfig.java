package com.skillsphere.backend.config;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Configuration
public class JacksonConfig {

    @Bean
    @Primary
    public ObjectMapper objectMapper() {
        ObjectMapper objectMapper = new ObjectMapper();
        
        JavaTimeModule javaTimeModule = new JavaTimeModule();
        
        // Register custom deserializer for LocalDateTime
        javaTimeModule.addDeserializer(LocalDateTime.class, new LocalDateTimeDeserializer());
        
        // Register custom deserializer for LocalDate
        javaTimeModule.addDeserializer(LocalDate.class, new LocalDateDeserializer());
        
        objectMapper.registerModule(javaTimeModule);
        
        return objectMapper;
    }
    
    /**
     * Custom deserializer for LocalDateTime that can handle multiple ISO 8601 formats
     * and datetime-local input format (preserves local timezone)
     */
    public static class LocalDateTimeDeserializer extends JsonDeserializer<LocalDateTime> {
        
        private static final DateTimeFormatter[] FORMATTERS = {
            // datetime-local format (most common from frontend) - PRIORITY 1
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm"),
            // ISO formats with timezone info - PRIORITY 2
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss'Z'"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss"),
            // Other formats - PRIORITY 3
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
        };
        
        @Override
        public LocalDateTime deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
            String dateStr = p.getValueAsString();
            if (dateStr == null || dateStr.trim().isEmpty()) {
                return null;
            }
            
            System.out.println("🔍 DEBUG: Parsing datetime string: " + dateStr);
            
            // Try each formatter in order of priority
            for (DateTimeFormatter formatter : FORMATTERS) {
                try {
                    LocalDateTime result;
                    
                    if (formatter.toString().contains("'Z'")) {
                        // Handle ISO strings with Z (UTC) - strip timezone and parse as local time
                        String cleanDateStr = dateStr.replaceAll("[Zz]$", "").replaceAll("[+-]\\d{2}:?\\d{2}$", "");
                        result = LocalDateTime.parse(cleanDateStr, formatter);
                        System.out.println("✅ Parsed ISO string (stripped timezone): " + result + " using formatter: " + formatter);
                    } else {
                        // Handle datetime-local format (already in local timezone)
                        result = LocalDateTime.parse(dateStr, formatter);
                        System.out.println("✅ Parsed datetime-local (local timezone): " + result + " using formatter: " + formatter);
                    }
                    
                    return result;
                } catch (DateTimeParseException e) {
                    // Continue to next formatter
                    System.out.println("❌ Failed with formatter " + formatter + ": " + e.getMessage());
                }
            }
            
            throw new IOException("Unable to parse date: " + dateStr + ". Supported formats: yyyy-MM-ddTHH:mm (datetime-local) or ISO 8601");
        }
    }
    
    /**
     * Custom deserializer for LocalDate that can handle multiple date formats
     */
    public static class LocalDateDeserializer extends JsonDeserializer<LocalDate> {
        
        private static final DateTimeFormatter[] FORMATTERS = {
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss'Z'"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss")
        };
        
        @Override
        public LocalDate deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
            String dateStr = p.getValueAsString();
            if (dateStr == null || dateStr.trim().isEmpty()) {
                return null;
            }
            
            // Remove timezone info if present (Z, +00:00, etc.)
            dateStr = dateStr.replaceAll("[Zz]$", "").replaceAll("[+-]\\d{2}:?\\d{2}$", "");
            
            // Try each formatter
            for (DateTimeFormatter formatter : FORMATTERS) {
                try {
                    if (formatter.toString().contains("HH:mm")) {
                        // For datetime formats, extract just the date part
                        LocalDateTime dateTime = LocalDateTime.parse(dateStr, formatter);
                        return dateTime.toLocalDate();
                    } else {
                        // For date-only formats
                        return LocalDate.parse(dateStr, formatter);
                    }
                } catch (DateTimeParseException e) {
                    // Continue to next formatter
                }
            }
            
            throw new IOException("Unable to parse date: " + dateStr + ". Supported formats: yyyy-MM-dd or ISO 8601");
        }
    }
}
