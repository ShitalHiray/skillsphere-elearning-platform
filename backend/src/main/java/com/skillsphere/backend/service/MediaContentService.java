package com.skillsphere.backend.service;

import com.skillsphere.backend.dto.MediaContentDTO;
import com.skillsphere.backend.model.MediaContent;
import com.skillsphere.backend.model.User;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface MediaContentService {
    /**
     * Uploads a media file to a course. Only the instructor who owns the course is authorized.
     *
     * @param courseId   ID of the course to upload media to
     * @param file       Multipart file (video, pdf, image)
     * @param instructor Authenticated instructor (owner of the course)
     * @return Saved MediaContent
     * @throws IOException if file cannot be read
     * @throws SecurityException if instructor does not own the course
     * @throws IllegalArgumentException if file is empty or exceeds size limit
     */
    MediaContentDTO uploadMedia(Long courseId, MultipartFile file, User instructor) throws IOException;
    MediaContentDTO uploadMedia(Long courseId, MultipartFile file, User instructor, String materialType) throws IOException;
    
    List<MediaContentDTO> getMediaByCourse(Long courseId, User instructor);
   

	void deleteMedia(Long mediaId, User instructor);

	Resource downloadMedia(Long mediaId, User instructor);
	
	// Student-specific methods
	List<MediaContentDTO> getCourseMaterialsForStudent(Long courseId, User student);
	ResponseEntity<?> downloadMaterialForStudent(Long mediaId, User student);
	ResponseEntity<?> streamMaterialForStudent(Long mediaId, User student, String rangeHeader);
}

