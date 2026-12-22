package com.lms.service;

import com.lms.dto.CourseRequest;
import com.lms.dto.CourseResponse;
import com.lms.dto.PagedCourseResponse;
import com.lms.entity.Course;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.CourseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private CourseService courseService;

    @Test
    void createCourse_shouldSaveAndReturnCourseResponse() {
        CourseRequest request = new CourseRequest(
                "Java Basics",
                "Learn core Java",
                "John Doe",
                10,
                new BigDecimal("29.99")
        );
        Course saved = new Course("Java Basics", "Learn core Java", "John Doe", 10, new BigDecimal("29.99"));
        saved.setId(1L);

        when(courseRepository.save(any(Course.class))).thenReturn(saved);

        CourseResponse response = courseService.createCourse(request);

        assertNotNull(response);
        assertEquals(1L, response.id());
        assertEquals("Java Basics", response.title());
        assertEquals(new BigDecimal("29.99"), response.price());
        verify(courseRepository).save(any(Course.class));
    }

    @Test
    void getCourses_shouldReturnPagedResult() {
        Course course = new Course("Spring Boot", "REST APIs", "Jane", 15, new BigDecimal("49.00"));
        course.setId(1L);
        Page<Course> page = new PageImpl<>(List.of(course));

        when(courseRepository.searchCourses(eq("Spring"), isNull(), isNull(), any(Pageable.class)))
                .thenReturn(page);

        PagedCourseResponse result = courseService.getCourses("  Spring  ", null, null, 0, 6);

        assertEquals(1, result.content().size());
        assertEquals("Spring Boot", result.content().get(0).title());
        assertEquals(1, result.totalElements());
    }

    @Test
    void getCourseById_whenNotFound_shouldThrowResourceNotFoundException() {
        when(courseRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> courseService.getCourseById(99L));
    }
}
