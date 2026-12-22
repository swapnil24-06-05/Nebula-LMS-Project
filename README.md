# Learning Management System (LMS) — Courses & Enrollments

A full-stack Learning Management System built with **Spring Boot 4 (Java 21)**, **Spring Data JPA**, **H2 Database**, **Swagger/OpenAPI**, and **React 19 + Vite + React Router + Axios**.

---

## Project Structure

```text
.
├── backend/                          # Spring Boot REST API
│   ├── src/main/java/com/lms/
│   │   ├── config/                   # CORS, OpenAPI, DataInitializer (seed courses)
│   │   ├── controller/               # REST Controllers (CourseController, EnrollmentController)
│   │   ├── dto/                      # Request/Response DTOs & validation annotations
│   │   ├── entity/                   # JPA Entities (Course, Enrollment)
│   │   ├── exception/                # Custom exceptions & @ControllerAdvice GlobalExceptionHandler
│   │   ├── repository/               # Spring Data JPA repositories
│   │   └── service/                  # Business logic layer
│   └── src/test/java/com/lms/service/# Unit tests for CourseService & EnrollmentService
├── frontend/                         # React + Vite SPA
│   └── src/
│       ├── api/                      # Axios client & API modules (courseApi, enrollmentApi)
│       ├── components/               # Navbar, LoadingState, ErrorState, EmptyState
│       └── pages/                    # CourseListPage, CourseDetailsPage, MyEnrollmentsPage
└── postman/
    └── LMS_API.postman_collection.json
```

---

## Prerequisites

- **Java 21+**
- **Node.js 18+** and **npm**
- *(Maven is included via the Maven Wrapper `./mvnw` / `mvnw.cmd`)*

---

## How to Run Locally

### 1. Start the Backend (Port `8080`)

From the project root:

```bash
cd backend
# Windows PowerShell / CMD:
.\mvnw.cmd spring-boot:run

# macOS / Linux:
./mvnw spring-boot:run
```

The backend starts on **`http://localhost:8080`** and seeds 9 sample courses into the H2 in-memory database automatically.

- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **OpenAPI JSON:** http://localhost:8080/v3/api-docs
- **H2 Console:** http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:lmsdb`, User: `sa`, Password: *(empty)*)

To run backend unit tests:
```bash
cd backend
.\mvnw.cmd test
```

### 2. Start the Frontend (Port `5173`)

In a separate terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/courses` | Create a new course (validated) |
| `GET` | `/api/courses` | List courses with pagination (`page`, `size`), optional `search` (title), `maxPrice`, `maxDuration` |
| `GET` | `/api/courses/{id}` | Get course details by ID (`404` if not found) |
| `POST` | `/api/enrollments` | Enroll a student (`studentId`, `courseId`). Returns `409 Conflict` if already enrolled |
| `GET` | `/api/students/{studentId}/enrollments` | List all courses a student is enrolled in |
| `DELETE` | `/api/students/{studentId}/enrollments/{courseId}` | Unenroll a student from a course (`204 No Content`) |

---

## Frontend Features

- **Course List Page (`/`)**: Responsive card grid, title search, optional max price & max duration filters, pagination, and a "+ New Course" modal.
- **Course Details Page (`/courses/:id`)**: Full course details, "Enroll Now" button, and clear success/error feedback (including the `409 Conflict` "already enrolled" message).
- **My Enrollments Page (`/my-enrollments`)**: Lists enrolled courses for the active Student ID (switchable in the navbar) with an "Unenroll" option.
- **State Handling**: Every page handles loading, error (with retry), and empty states.

---

## Postman Collection

Import `postman/LMS_API.postman_collection.json` into Postman to test all endpoints, including validation (`400`), missing resources (`404`), and duplicate enrollment (`409`).
