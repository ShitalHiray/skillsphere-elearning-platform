package com.skillsphere.backend.repository;

import com.skillsphere.backend.model.MediaContent;
import com.skillsphere.backend.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MediaContentRepository extends JpaRepository<MediaContent, Long> {
    List<MediaContent> findByCourse(Course course);
}
