package com.skillsphere.backend.repository;

import com.skillsphere.backend.model.Course;
import com.skillsphere.backend.model.Quiz;
import com.skillsphere.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {

    List<Quiz> findByCourse(Course course);

    List<Quiz> findByCourseInstructor(User instructor);
    
    List<Quiz> findByCourseIdIn(List<Long> courseIds);
    
    // Alternative method to find quizzes by instructor
    @Query("SELECT q FROM Quiz q WHERE q.course.instructor = :instructor")
    List<Quiz> findQuizzesByInstructor(@Param("instructor") User instructor);
}
