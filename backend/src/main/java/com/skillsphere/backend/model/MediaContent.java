package com.skillsphere.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "media_content")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MediaContent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "original_file_name")
    private String originalFileName;

    @Column(name = "stored_file_name")
    private String storedFileName;

    @Column(name = "file_type")
    private String fileType;

    @Column(name = "material_type")
    private String materialType;

    @Column(name = "file_size")
    private long fileSize;

    @Column(name = "file_path")
    private String filePath;

    @ManyToOne
    @JoinColumn(name = "course_id")
    private Course course;
}
