package com.skillsphere.backend.dto;

import lombok.*;

/**
 * DTO for transferring media content metadata.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MediaContentDTO {

    /** Unique ID of the media content */
    private Long id;

    /** Original file name as uploaded by the instructor */
    private String originalFileName;

    /** Stored file name on the server (UUID-based) */
    private String storedFileName;

    /** MIME type (e.g., video/mp4, application/pdf) */
    private String fileType;

    /** Type of learning material (document, pdf, video, excel, apk, zip) */
    private String materialType;

    /** Size of the file in bytes */
    private long fileSize;

    /** URL for accessing/downloading the file */
    private String fileUrl;
}
