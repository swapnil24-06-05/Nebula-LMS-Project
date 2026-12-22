package com.lms.dto;

import java.util.List;

public record PagedCourseResponse(
        List<CourseResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last
) {
}
