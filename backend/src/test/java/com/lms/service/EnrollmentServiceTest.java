package com.lms.service;

import com.lms.dto.EnrollmentRequest;
import com.lms.dto.EnrollmentResponse;
import com.lms.entity.Course;
import com.lms.entity.Enrollment;
import com.lms.exception.DuplicateEnrollmentException;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.CourseRepository;
import com.lms.repository.EnrollmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private EnrollmentRepository enrollmentRepository;

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private EnrollmentService enrollmentService;

    @Test
    void enrollStudent_whenValid_shouldCreateEnrollment() {
        Course course = new Course("React 19", "Hooks & Router", "Marcus", 12, new BigDecimal("39.99"));
        course.setId(2L);

        Enrollment saved = new Enrollment(1L, course);
        saved.setId(10L);

        when(courseRepository.findById(2L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.existsByStudentIdAndCourseId(1L, 2L)).thenReturn(false);
        when(enrollmentRepository.save(any(Enrollment.class))).thenReturn(saved);

        EnrollmentResponse response = enrollmentService.enrollStudent(new EnrollmentRequest(1L, 2L));

        assertEquals(10L, response.enrollmentId());
        assertEquals(1L, response.studentId());
        assertEquals("React 19", response.course().title());
    }

    @Test
    void enrollStudent_whenAlreadyEnrolled_shouldThrowDuplicateEnrollmentException() {
        Course course = new Course("React 19", "Hooks & Router", "Marcus", 12, new BigDecimal("39.99"));
        course.setId(2L);

        when(courseRepository.findById(2L)).thenReturn(Optional.of(course));
        when(enrollmentRepository.existsByStudentIdAndCourseId(1L, 2L)).thenReturn(true);

        assertThrows(DuplicateEnrollmentException.class,
                () -> enrollmentService.enrollStudent(new EnrollmentRequest(1L, 2L)));

        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    void enrollStudent_whenCourseMissing_shouldThrowResourceNotFoundException() {
        when(courseRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> enrollmentService.enrollStudent(new EnrollmentRequest(1L, 999L)));
    }

    @Test
    void getStudentEnrollments_shouldReturnList() {
        Course course = new Course("SQL Design", "Joins and Indexes", "Priya", 8, new BigDecimal("25.00"));
        course.setId(3L);
        Enrollment enrollment = new Enrollment(1L, course);
        enrollment.setId(5L);

        when(enrollmentRepository.findAllByStudentIdWithCourse(1L)).thenReturn(List.of(enrollment));

        List<EnrollmentResponse> results = enrollmentService.getStudentEnrollments(1L);

        assertEquals(1, results.size());
        assertEquals("SQL Design", results.get(0).course().title());
    }
}
