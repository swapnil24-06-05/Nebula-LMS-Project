import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Trash2, UserCheck } from 'lucide-react';
import { fetchStudentEnrollments, unenrollFromCourse } from '../api/enrollmentApi';
import { getApiErrorMessage } from '../api/apiClient';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';

export default function MyEnrollmentsPage({ studentId }) {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [removingCourseId, setRemovingCourseId] = useState(null);

  const loadEnrollments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStudentEnrollments(studentId);
      setEnrollments(data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your enrollments.'));
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadEnrollments();
    setActionMessage('');
  }, [loadEnrollments]);

  const handleUnenroll = async (courseId, title) => {
    setRemovingCourseId(courseId);
    setActionMessage('');
    try {
      await unenrollFromCourse(studentId, courseId);
      setEnrollments((prev) => prev.filter((item) => item.course.id !== courseId));
      setActionMessage(`Unenrolled from "${title}".`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to unenroll from course.'));
    } finally {
      setRemovingCourseId(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Enrollments</h1>
          <p className="subtitle">
            Courses enrolled by Student #{studentId} ({enrollments.length})
          </p>
        </div>
        <Link to="/" className="btn btn-primary">
          Browse More Courses
        </Link>
      </div>

      {actionMessage && (
        <div className="alert alert-success" role="status">
          <span>{actionMessage}</span>
        </div>
      )}

      {loading && <LoadingState message="Loading your enrollments..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadEnrollments} />}

      {!loading && !error && enrollments.length === 0 && (
        <EmptyState
          title="No enrollments yet"
          description={`Student #${studentId} has not enrolled in any courses yet.`}
          action={
            <Link to="/" className="btn btn-primary">
              Explore Courses
            </Link>
          }
        />
      )}

      {!loading && !error && enrollments.length > 0 && (
        <div className="course-grid">
          {enrollments.map(({ enrollmentId, enrolledAt, course }) => (
            <article key={enrollmentId} className="course-card">
              <div className="course-card-top">
                <span className="badge badge-price">
                  {Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}
                </span>
                <span className="badge badge-duration">
                  <Clock size={14} />
                  {course.durationHours}h
                </span>
              </div>

              <h2 className="course-title">{course.title}</h2>
              <p className="course-instructor">
                <UserCheck size={15} />
                <span>{course.instructor}</span>
              </p>
              <p className="course-desc">{course.description}</p>

              <p className="enrolled-date">
                <Calendar size={14} />
                <span>Enrolled {new Date(enrolledAt).toLocaleDateString()}</span>
              </p>

              <div className="course-card-footer card-actions-row">
                <Link to={`/courses/${course.id}`} className="btn btn-secondary">
                  View Course
                </Link>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  disabled={removingCourseId === course.id}
                  onClick={() => handleUnenroll(course.id, course.title)}
                >
                  <Trash2 size={15} />
                  <span>{removingCourseId === course.id ? 'Removing...' : 'Unenroll'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
