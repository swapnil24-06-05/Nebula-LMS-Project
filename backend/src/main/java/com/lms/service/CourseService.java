package com.lms.service;

import com.lms.dto.CourseRequest;
import com.lms.dto.CourseResponse;
import com.lms.dto.PagedCourseResponse;
import com.lms.entity.Course;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.CourseRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional
    public CourseResponse createCourse(CourseRequest request) {
        Course course = new Course(
                request.title().trim(),
                request.description().trim(),
                request.instructor().trim(),
                request.durationHours(),
                request.price()
        );
        Course saved = courseRepository.save(course);
        return CourseResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PagedCourseResponse getCourses(String search, BigDecimal maxPrice, Integer maxDuration, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"));

        String normalizedSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        Page<Course> coursePage = courseRepository.searchCourses(normalizedSearch, maxPrice, maxDuration, pageable);

        List<CourseResponse> content = coursePage.getContent()
                .stream()
                .map(CourseResponse::fromEntity)
                .toList();

        return new PagedCourseResponse(
                content,
                coursePage.getNumber(),
                coursePage.getSize(),
                coursePage.getTotalElements(),
                coursePage.getTotalPages(),
                coursePage.isFirst(),
                coursePage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
        return CourseResponse.fromEntity(course);
    }
}
