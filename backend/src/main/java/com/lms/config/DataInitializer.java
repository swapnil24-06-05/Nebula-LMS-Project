package com.lms.config;

import com.lms.entity.Course;
import com.lms.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CourseRepository courseRepository;

    public DataInitializer(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Override
    public void run(String... args) {
        if (courseRepository.count() > 0) {
            return;
        }

        List<Course> seedCourses = List.of(
                new Course(
                        "Spring Boot Microservices Masterclass",
                        "Build production-ready REST APIs and microservices using Spring Boot, Spring Data JPA, validation, and OpenAPI documentation.",
                        "Dr. Ananya Sharma",
                        24,
                        new BigDecimal("2499.00")
                ),
                new Course(
                        "React 19 and Modern Frontend Architecture",
                        "Master React functional components, custom hooks, React Router, state management, and responsive UI patterns.",
                        "Marcus Vance",
                        18,
                        new BigDecimal("1999.00")
                ),
                new Course(
                        "SQL and Relational Database Design",
                        "Learn database normalization, indexing, query optimization, joins, and transactions with PostgreSQL and H2.",
                        "Priya Nair",
                        12,
                        new BigDecimal("1499.00")
                ),
                new Course(
                        "Docker and Kubernetes for Developers",
                        "Containerize Java and Node.js applications, write multi-stage Dockerfiles, and deploy workloads to Kubernetes clusters.",
                        "David Chen",
                        16,
                        new BigDecimal("2999.00")
                ),
                new Course(
                        "Data Structures and Algorithms in Java",
                        "Strengthen problem-solving skills with arrays, trees, graphs, dynamic programming, and time-complexity analysis.",
                        "Rohan Kulkarni",
                        30,
                        new BigDecimal("2199.00")
                ),
                new Course(
                        "Git, GitHub and CI/CD Workflows",
                        "Hands-on guide to branching strategies, pull requests, automated testing pipelines, and clean commit history.",
                        "Elena Rostova",
                        8,
                        new BigDecimal("0.00")
                ),
                new Course(
                        "REST API Security with Spring Security and JWT",
                        "Implement stateless authentication, role-based authorization, OAuth2 basics, and secure error handling.",
                        "Dr. Ananya Sharma",
                        14,
                        new BigDecimal("3499.00")
                ),
                new Course(
                        "TypeScript Essentials for React Developers",
                        "Write type-safe React components, API clients, and generic hooks with TypeScript and strict compiler checks.",
                        "Marcus Vance",
                        10,
                        new BigDecimal("1299.00")
                ),
                new Course(
                        "System Design Fundamentals",
                        "Understand load balancing, caching, database sharding, message queues, and designing scalable web systems.",
                        "Vikram Patel",
                        20,
                        new BigDecimal("3999.00")
                ),
                new Course(
                        "Cloud Computing with AWS and Serverless",
                        "Deploy scalable applications using EC2, S3, Lambda, API Gateway, and cloud-native security best practices.",
                        "Siddharth Verma",
                        18,
                        new BigDecimal("2799.00")
                ),
                new Course(
                        "Java Testing with JUnit 5 and Mockito",
                        "Write reliable unit and integration tests for Spring Boot services, controllers, and repositories.",
                        "Neha Kapoor",
                        10,
                        new BigDecimal("1599.00")
                ),
                new Course(
                        "Microservices Observability and Monitoring",
                        "Implement structured logging, distributed tracing, Prometheus metrics, and Grafana dashboards.",
                        "David Chen",
                        14,
                        new BigDecimal("2299.00")
                ),
                new Course(
                        "GraphQL API Development with Spring Boot",
                        "Design strongly typed schemas, queries, mutations, and data fetchers with Spring for GraphQL.",
                        "Dr. Ananya Sharma",
                        12,
                        new BigDecimal("1899.00")
                ),
                new Course(
                        "Python for Data Analytics and Automation",
                        "Analyze datasets, automate repetitive workflows, and build clean reporting scripts with Python and Pandas.",
                        "Priya Nair",
                        22,
                        new BigDecimal("2499.00")
                ),
                new Course(
                        "Web Performance and Accessibility Essentials",
                        "Optimize Core Web Vitals, bundle sizes, keyboard navigation, and WCAG accessibility in modern React apps.",
                        "Marcus Vance",
                        9,
                        new BigDecimal("1199.00")
                ),
                new Course(
                        "Apache Kafka Event-Driven Architecture",
                        "Build resilient asynchronous systems with Kafka producers, consumers, topics, partitions, and consumer groups.",
                        "Vikram Patel",
                        16,
                        new BigDecimal("3199.00")
                ),
                new Course(
                        "Linux Command Line and Shell Scripting",
                        "Master file permissions, process management, networking tools, and Bash automation for developers.",
                        "Rohan Kulkarni",
                        11,
                        new BigDecimal("999.00")
                ),
                new Course(
                        "Agile Software Engineering and Clean Code",
                        "Apply SOLID principles, refactoring patterns, code reviews, and iterative delivery in engineering teams.",
                        "Elena Rostova",
                        8,
                        new BigDecimal("0.00")
                )
        );

        courseRepository.saveAll(seedCourses);
    }
}
