import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, DollarSign, Plus, Search, UserCheck, X } from 'lucide-react';
import { createCourse, fetchCourses } from '../api/courseApi';
import { getApiErrorMessage } from '../api/apiClient';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';

const INITIAL_COURSE_FORM = {
  title: '',
  description: '',
  instructor: '',
  durationHours: '',
  price: '',
};

export default function CourseListPage() {
  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxDuration, setMaxDuration] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Optional modal for creating a new course from the UI
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState(INITIAL_COURSE_FORM);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCourses({
        search: appliedSearch,
        maxPrice,
        maxDuration,
        page,
        size: 6,
      });
      setCourses(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load courses. Is the backend running?'));
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, maxPrice, maxDuration, page]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    setAppliedSearch(searchInput);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setMaxPrice('');
    setMaxDuration('');
    setPage(0);
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    try {
      await createCourse({
        title: formData.title,
        description: formData.description,
        instructor: formData.instructor,
        durationHours: Number(formData.durationHours),
        price: Number(formData.price),
      });
      setFormData(INITIAL_COURSE_FORM);
      setShowCreateModal(false);
      setCreateSuccess(`Course "${formData.title}" created successfully.`);
      setPage(0);
      loadCourses();
    } catch (err) {
      setCreateError(getApiErrorMessage(err, 'Failed to create course.'));
    } finally {
      setCreating(false);
    }
  };

  const hasActiveFilters = Boolean(appliedSearch || maxPrice !== '' || maxDuration !== '');

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Explore Courses</h1>
          <p className="subtitle">
            Browse available courses and enroll to start learning ({totalElements} total)
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setCreateError('');
            setShowCreateModal(true);
          }}
        >
          <Plus size={18} />
          <span>New Course</span>
        </button>
      </div>

      <form className="filter-bar" onSubmit={handleSearchSubmit}>
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search courses by title..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search courses by title"
          />
        </div>

        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Max price ($)"
          className="filter-input"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(0);
          }}
          aria-label="Maximum price"
        />

        <input
          type="number"
          min="1"
          placeholder="Max hours"
          className="filter-input"
          value={maxDuration}
          onChange={(e) => {
            setMaxDuration(e.target.value);
            setPage(0);
          }}
          aria-label="Maximum duration in hours"
        />

        <button type="submit" className="btn btn-primary">
          Search
        </button>

        {hasActiveFilters && (
          <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
            Clear
          </button>
        )}
      </form>

      {createSuccess && (
        <div className="alert alert-success" role="status">
          <span>{createSuccess}</span>
        </div>
      )}

      {loading && <LoadingState message="Loading courses..." />}

      {!loading && error && <ErrorState message={error} onRetry={loadCourses} />}

      {!loading && !error && courses.length === 0 && (
        <EmptyState
          title="No courses found"
          description={
            hasActiveFilters
              ? 'No courses match your current search or filter criteria.'
              : 'There are no courses available yet.'
          }
          action={
            hasActiveFilters && (
              <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                Reset Filters
              </button>
            )
          }
        />
      )}

      {!loading && !error && courses.length > 0 && (
        <>
          <div className="course-grid">
            {courses.map((course) => (
              <article key={course.id} className="course-card">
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

                <div className="course-card-footer">
                  <Link to={`/courses/${course.id}`} className="btn btn-primary btn-full">
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>

              <div className="page-numbers">
                {Array.from({ length: totalPages }, (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`page-btn ${idx === page ? 'active' : ''}`}
                    onClick={() => setPage(idx)}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showCreateModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="create-course-title">
          <div className="modal">
            <div className="modal-header">
              <h2 id="create-course-title">Create New Course</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {createError && <div className="alert alert-error">{createError}</div>}

            <form className="modal-form" onSubmit={handleCreateCourse}>
              <label>
                Title *
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Full-Stack Spring & React"
                />
              </label>

              <label>
                Instructor *
                <input
                  type="text"
                  required
                  value={formData.instructor}
                  onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  placeholder="e.g., Jane Smith"
                />
              </label>

              <div className="form-row">
                <label>
                  Duration (hours) *
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.durationHours}
                    onChange={(e) => setFormData({ ...formData, durationHours: e.target.value })}
                    placeholder="12"
                  />
                </label>

                <label>
                  Price ($) *
                  <div className="input-with-icon">
                    <DollarSign size={15} />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="49.99"
                    />
                  </div>
                </label>
              </div>

              <label>
                Description *
                <textarea
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what students will learn..."
                />
              </label>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
