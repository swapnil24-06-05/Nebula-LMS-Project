package com.lms.dto;

import com.lms.entity.Enrollment;

import java.time.LocalDateTime;

public record EnrollmentResponse(
        Long enrollmentId,
        Long studentId,
        LocalDateTime enrolledAt,
        CourseResponse course
) {
    public static EnrollmentResponse fromEntity(Enrollment enrollment) {
        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getStudentId(),
                enrollment.getEnrolledAt(),
                CourseResponse.fromEntity(enrollment.getCourse())
        );
    }
}
