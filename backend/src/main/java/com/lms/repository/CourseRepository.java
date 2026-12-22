package com.lms.repository;

import com.lms.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface CourseRepository extends JpaRepository<Course, Long> {

    @Query("""
            SELECT c FROM Course c
            WHERE (:title IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :title, '%')))
              AND (:maxPrice IS NULL OR c.price <= :maxPrice)
              AND (:maxDuration IS NULL OR c.durationHours <= :maxDuration)
            """)
    Page<Course> searchCourses(
            @Param("title") String title,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("maxDuration") Integer maxDuration,
            Pageable pageable
    );
}
