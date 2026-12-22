import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Calendar, CheckCircle2, Clock, IndianRupee, UserCheck } from 'lucide-react';
import { fetchCourseById } from '../api/courseApi';
import { enrollInCourse } from '../api/enrollmentApi';
import { formatPriceINR, getApiErrorMessage } from '../api/apiClient';
import { ErrorState, LoadingState } from '../components/StateViews';

export default function CourseDetailsPage({ studentId }) {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [enrolling, setEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState('');
  const [enrollError, setEnrollError] = useState('');

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCourseById(id);
      setCourse(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load course details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCourse();
    setEnrollSuccess('');
    setEnrollError('');
  }, [loadCourse]);

  const handleEnroll = async () => {
    setEnrolling(true);
    setEnrollSuccess('');
    setEnrollError('');
    try {
      await enrollInCourse(studentId, Number(id));
      setEnrollSuccess(`Successfully enrolled Student #${studentId} in "${course.title}"!`);
    } catch (err) {
      setEnrollError(getApiErrorMessage(err, 'Enrollment failed. Please try again.'));
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to Courses</span>
      </Link>

      {loading && <LoadingState message="Loading course details..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadCourse} />}

      {!loading && !error && course && (
        <div className="details-card">
          <div className="details-header">
            <div className="details-badges">
              <span className="badge badge-price">
                {Number(course.price) === 0 ? (
                  'Free'
                ) : (
                  <>
                    <IndianRupee size={14} />
                    {Number(course.price).toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </>
                )}
              </span>
              <span className="badge badge-duration">
                <Clock size={14} />
                {course.durationHours} hours
              </span>
            </div>

            <h1>{course.title}</h1>

            <div className="details-meta">
              <span>
                <UserCheck size={16} />
                Instructor: <strong>{course.instructor}</strong>
              </span>
              {course.createdAt && (
                <span>
                  <Calendar size={16} />
                  Added {new Date(course.createdAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          <div className="details-body">
            <h3>About this course</h3>
            <p className="details-description">{course.description}</p>
          </div>

          {enrollSuccess && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} />
              <div>
                <span>{enrollSuccess}</span>{' '}
                <Link to="/my-enrollments" className="alert-link">
                  Go to My Enrollments →
                </Link>
              </div>
            </div>
          )}

          {enrollError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{enrollError}</span>
            </div>
          )}

          <div className="details-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleEnroll}
              disabled={enrolling}
            >
              {enrolling ? 'Enrolling...' : `Enroll Now (Student #${studentId})`}
            </button>
            <Link to="/my-enrollments" className="btn btn-secondary btn-lg">
              View My Enrollments
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
