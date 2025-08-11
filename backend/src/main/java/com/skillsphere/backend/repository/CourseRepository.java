package com.skillsphere.backend.repository;

import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.User;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {

	// Find all courses by instructor
    List<Course> findByInstructor(User instructor);

    // Optional: Search courses by title (for instructor dashboard)
    List<Course> findByTitleContainingIgnoreCase(String keyword);

   
}
