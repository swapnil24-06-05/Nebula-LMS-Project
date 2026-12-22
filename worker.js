const SEED_COURSES = [
  ['Spring Boot Microservices Masterclass', 'Build production-ready REST APIs and microservices using Spring Boot, Spring Data JPA, validation, and OpenAPI documentation.', 'Dr. Ananya Sharma', 24, 2499.0],
  ['React 19 and Modern Frontend Architecture', 'Master React functional components, custom hooks, React Router, state management, and responsive UI patterns.', 'Marcus Vance', 18, 1999.0],
  ['SQL and Relational Database Design', 'Learn database normalization, indexing, query optimization, joins, and transactions with PostgreSQL and H2.', 'Priya Nair', 12, 1499.0],
  ['Docker and Kubernetes for Developers', 'Containerize Java and Node.js applications, write multi-stage Dockerfiles, and deploy workloads to Kubernetes clusters.', 'David Chen', 16, 2999.0],
  ['Data Structures and Algorithms in Java', 'Strengthen problem-solving skills with arrays, trees, graphs, dynamic programming, and time-complexity analysis.', 'Rohan Kulkarni', 30, 2199.0],
  ['Git, GitHub and CI/CD Workflows', 'Hands-on guide to branching strategies, pull requests, automated testing pipelines, and clean commit history.', 'Elena Rostova', 8, 0.0],
  ['REST API Security with Spring Security and JWT', 'Implement stateless authentication, role-based authorization, OAuth2 basics, and secure error handling.', 'Dr. Ananya Sharma', 14, 3499.0],
  ['TypeScript Essentials for React Developers', 'Write type-safe React components, API clients, and generic hooks with TypeScript and strict compiler checks.', 'Marcus Vance', 10, 1299.0],
  ['System Design Fundamentals', 'Understand load balancing, caching, database sharding, message queues, and designing scalable web systems.', 'Vikram Patel', 20, 3999.0],
  ['Cloud Computing with AWS and Serverless', 'Deploy scalable applications using EC2, S3, Lambda, API Gateway, and cloud-native security best practices.', 'Siddharth Verma', 18, 2799.0],
  ['Java Testing with JUnit 5 and Mockito', 'Write reliable unit and integration tests for Spring Boot services, controllers, and repositories.', 'Neha Kapoor', 10, 1599.0],
  ['Microservices Observability and Monitoring', 'Implement structured logging, distributed tracing, Prometheus metrics, and Grafana dashboards.', 'David Chen', 14, 2299.0],
  ['GraphQL API Development with Spring Boot', 'Design strongly typed schemas, queries, mutations, and data fetchers with Spring for GraphQL.', 'Dr. Ananya Sharma', 12, 1899.0],
  ['Python for Data Analytics and Automation', 'Analyze datasets, automate repetitive workflows, and build clean reporting scripts with Python and Pandas.', 'Priya Nair', 22, 2499.0],
  ['Web Performance and Accessibility Essentials', 'Optimize Core Web Vitals, bundle sizes, keyboard navigation, and WCAG accessibility in modern React apps.', 'Marcus Vance', 9, 1199.0],
  ['Apache Kafka Event-Driven Architecture', 'Build resilient asynchronous systems with Kafka producers, consumers, topics, partitions, and consumer groups.', 'Vikram Patel', 16, 3199.0],
  ['Linux Command Line and Shell Scripting', 'Master file permissions, process management, networking tools, and Bash automation for developers.', 'Rohan Kulkarni', 11, 999.0],
  ['Agile Software Engineering and Clean Code', 'Apply SOLID principles, refactoring patterns, code reviews, and iterative delivery in engineering teams.', 'Elena Rostova', 8, 0.0],
];

let schemaReady = false;

async function ensureSchemaAndSeed(db) {
  if (schemaReady) return;

  await db.prepare(
    `CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      instructor TEXT NOT NULL,
      duration_hours INTEGER NOT NULL,
      price REAL NOT NULL,
      created_at TEXT NOT NULL
    )`
  ).run();

  await db.prepare(
    `CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      enrolled_at TEXT NOT NULL,
      UNIQUE(student_id, course_id),
      FOREIGN KEY(course_id) REFERENCES courses(id)
    )`
  ).run();

  const countRow = await db.prepare('SELECT COUNT(*) AS cnt FROM courses').first();
  if (!countRow || countRow.cnt === 0) {
    const now = new Date().toISOString();
    const stmt = db.prepare(
      'INSERT INTO courses (title, description, instructor, duration_hours, price, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    await db.batch(SEED_COURSES.map((c) => stmt.bind(...c, now)));
  }

  schemaReady = true;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function errorJson(status, error, message, path, validationErrors = null) {
  const body = { timestamp: new Date().toISOString(), status, error, message, path };
  if (validationErrors) body.validationErrors = validationErrors;
  return json(body, status);
}

function mapCourse(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    instructor: row.instructor,
    durationHours: row.duration_hours,
    price: Number(row.price),
    createdAt: row.created_at,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    try {
      await ensureSchemaAndSeed(env.DB);

      // GET /api/courses
      if (pathname === '/api/courses' && request.method === 'GET') {
        const page = Math.max(parseInt(searchParams.get('page') || '0', 10) || 0, 0);
        const size = Math.min(Math.max(parseInt(searchParams.get('size') || '9', 10) || 9, 1), 50);
        const search = (searchParams.get('search') || '').trim();
        const maxPrice = searchParams.get('maxPrice');
        const maxDuration = searchParams.get('maxDuration');

        const conditions = [];
        const bindings = [];
        if (search) {
          conditions.push('LOWER(title) LIKE LOWER(?)');
          bindings.push(`%${search}%`);
        }
        if (maxPrice !== null && maxPrice !== '') {
          conditions.push('price <= ?');
          bindings.push(Number(maxPrice));
        }
        if (maxDuration !== null && maxDuration !== '') {
          conditions.push('duration_hours <= ?');
          bindings.push(parseInt(maxDuration, 10));
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const countRes = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM courses ${whereClause}`)
          .bind(...bindings)
          .first();
        const totalElements = countRes ? countRes.cnt : 0;
        const totalPages = Math.ceil(totalElements / size);

        const rowsRes = await env.DB.prepare(
          `SELECT * FROM courses ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`
        )
          .bind(...bindings, size, page * size)
          .all();

        return json({
          content: (rowsRes.results || []).map(mapCourse),
          page,
          size,
          totalElements,
          totalPages,
          first: page === 0,
          last: totalPages === 0 || page >= totalPages - 1,
        });
      }

      // POST /api/courses
      if (pathname === '/api/courses' && request.method === 'POST') {
        const body = await request.json().catch(() => null);
        if (!body) return errorJson(400, 'Bad Request', 'Invalid JSON body', pathname);

        const validationErrors = {};
        if (!body.title || !String(body.title).trim()) validationErrors.title = 'Course title must not be blank';
        if (!body.description || !String(body.description).trim()) validationErrors.description = 'Course description must not be blank';
        if (!body.instructor || !String(body.instructor).trim()) validationErrors.instructor = 'Instructor name must not be blank';
        if (body.durationHours === undefined || Number(body.durationHours) < 1) validationErrors.durationHours = 'Duration must be at least 1 hour';
        if (body.price === undefined || Number(body.price) < 0) validationErrors.price = 'Price must not be negative';

        if (Object.keys(validationErrors).length > 0) {
          return errorJson(400, 'Bad Request', 'Validation failed for one or more fields', pathname, validationErrors);
        }

        const createdAt = new Date().toISOString();
        const res = await env.DB.prepare(
          'INSERT INTO courses (title, description, instructor, duration_hours, price, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
          .bind(
            String(body.title).trim(),
            String(body.description).trim(),
            String(body.instructor).trim(),
            parseInt(body.durationHours, 10),
            Number(body.price),
            createdAt
          )
          .run();

        const created = await env.DB.prepare('SELECT * FROM courses WHERE id = ?')
          .bind(res.meta.last_row_id)
          .first();
        return json(mapCourse(created), 201);
      }

      // GET /api/courses/:id
      const courseMatch = pathname.match(/^\/api\/courses\/(\d+)$/);
      if (courseMatch && request.method === 'GET') {
        const course = await env.DB.prepare('SELECT * FROM courses WHERE id = ?')
          .bind(Number(courseMatch[1]))
          .first();
        if (!course) return errorJson(404, 'Not Found', `Course not found with id: ${courseMatch[1]}`, pathname);
        return json(mapCourse(course));
      }

      // POST /api/enrollments
      if (pathname === '/api/enrollments' && request.method === 'POST') {
        const body = await request.json().catch(() => null);
        if (!body || !body.studentId || !body.courseId) {
          return errorJson(400, 'Bad Request', 'studentId and courseId are required', pathname);
        }
        const studentId = Number(body.studentId);
        const courseId = Number(body.courseId);

        const course = await env.DB.prepare('SELECT * FROM courses WHERE id = ?').bind(courseId).first();
        if (!course) return errorJson(404, 'Not Found', `Course not found with id: ${courseId}`, pathname);

        const existing = await env.DB.prepare(
          'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?'
        )
          .bind(studentId, courseId)
          .first();
        if (existing) {
          return errorJson(
            409,
            'Conflict',
            `Student ${studentId} is already enrolled in course '${course.title}'`,
            pathname
          );
        }

        const enrolledAt = new Date().toISOString();
        const ins = await env.DB.prepare(
          'INSERT INTO enrollments (student_id, course_id, enrolled_at) VALUES (?, ?, ?)'
        )
          .bind(studentId, courseId, enrolledAt)
          .run();

        return json(
          {
            enrollmentId: ins.meta.last_row_id,
            studentId,
            enrolledAt,
            course: mapCourse(course),
          },
          201
        );
      }

      // GET /api/students/:studentId/enrollments
      const enrollListMatch = pathname.match(/^\/api\/students\/(\d+)\/enrollments$/);
      if (enrollListMatch && request.method === 'GET') {
        const studentId = Number(enrollListMatch[1]);
        const rows = await env.DB.prepare(
          `SELECT e.id AS enrollment_id, e.student_id, e.enrolled_at, c.*
           FROM enrollments e
           JOIN courses c ON c.id = e.course_id
           WHERE e.student_id = ?
           ORDER BY e.enrolled_at DESC`
        )
          .bind(studentId)
          .all();

        return json(
          (rows.results || []).map((r) => ({
            enrollmentId: r.enrollment_id,
            studentId: r.student_id,
            enrolledAt: r.enrolled_at,
            course: mapCourse(r),
          }))
        );
      }

      // DELETE /api/students/:studentId/enrollments/:courseId
      const unenrollMatch = pathname.match(/^\/api\/students\/(\d+)\/enrollments\/(\d+)$/);
      if (unenrollMatch && request.method === 'DELETE') {
        const studentId = Number(unenrollMatch[1]);
        const courseId = Number(unenrollMatch[2]);
        const res = await env.DB.prepare(
          'DELETE FROM enrollments WHERE student_id = ? AND course_id = ?'
        )
          .bind(studentId, courseId)
          .run();
        if (!res.meta.changes) {
          return errorJson(404, 'Not Found', `Enrollment not found for student ${studentId} and course ${courseId}`, pathname);
        }
        return new Response(null, { status: 204 });
      }

      return errorJson(404, 'Not Found', 'Endpoint not found', pathname);
    } catch (err) {
      return errorJson(500, 'Internal Server Error', err?.message || 'Unexpected error', pathname);
    }
  },
};
