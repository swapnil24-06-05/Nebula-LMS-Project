package com.lms.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CourseRequest(
        @NotBlank(message = "Course title must not be blank")
        @Size(max = 150, message = "Course title must not exceed 150 characters")
        String title,

        @NotBlank(message = "Course description must not be blank")
        @Size(max = 2000, message = "Course description must not exceed 2000 characters")
        String description,

        @NotBlank(message = "Instructor name must not be blank")
        @Size(max = 100, message = "Instructor name must not exceed 100 characters")
        String instructor,

        @NotNull(message = "Duration in hours is required")
        @Min(value = 1, message = "Duration must be at least 1 hour")
        Integer durationHours,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = true, message = "Price must not be negative")
        BigDecimal price
) {
}
