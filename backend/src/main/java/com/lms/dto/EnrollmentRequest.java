package com.lms.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record EnrollmentRequest(
        @NotNull(message = "Student ID is required")
        @Positive(message = "Student ID must be a positive number")
        Long studentId,

        @NotNull(message = "Course ID is required")
        @Positive(message = "Course ID must be a positive number")
        Long courseId
) {
}
