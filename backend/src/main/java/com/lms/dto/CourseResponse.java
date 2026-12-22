package com.lms.dto;

import com.lms.entity.Course;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CourseResponse(
        Long id,
        String title,
        String description,
        String instructor,
        Integer durationHours,
        BigDecimal price,
        LocalDateTime createdAt
) {
    public static CourseResponse fromEntity(Course course) {
        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getDescription(),
                course.getInstructor(),
                course.getDurationHours(),
                course.getPrice(),
                course.getCreatedAt()
        );
    }
}
