package com.lms.controller;

import com.lms.dto.CourseRequest;
import com.lms.dto.CourseResponse;
import com.lms.dto.PagedCourseResponse;
import com.lms.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/courses")
@Tag(name = "Courses", description = "Endpoints for creating, browsing, searching, and viewing courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @PostMapping
    @Operation(summary = "Create a new course", description = "Creates a new course with title, description, instructor, duration, and price")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Course created successfully"),
            @ApiResponse(responseCode = "400", description = "Validation failed for request payload")
    })
    public ResponseEntity<CourseResponse> createCourse(@Valid @RequestBody CourseRequest request) {
        CourseResponse created = courseService.createCourse(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    @Operation(summary = "List courses", description = "Returns paginated courses with optional title search and price/duration filters")
    @ApiResponse(responseCode = "200", description = "Courses retrieved successfully")
    public ResponseEntity<PagedCourseResponse> getCourses(
            @Parameter(description = "Optional case-insensitive title search")
            @RequestParam(required = false) String search,
            @Parameter(description = "Optional maximum price filter")
            @RequestParam(required = false) BigDecimal maxPrice,
            @Parameter(description = "Optional maximum duration in hours filter")
            @RequestParam(required = false) Integer maxDuration,
            @Parameter(description = "Zero-based page index")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size (1 to 50)")
            @RequestParam(defaultValue = "9") int size
    ) {
        return ResponseEntity.ok(courseService.getCourses(search, maxPrice, maxDuration, page, size));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get course details", description = "Retrieves a single course by its ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Course found"),
            @ApiResponse(responseCode = "404", description = "Course not found")
    })
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }
}
