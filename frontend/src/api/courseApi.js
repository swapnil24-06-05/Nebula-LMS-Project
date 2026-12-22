import apiClient from './apiClient';

export async function fetchCourses({ search = '', maxPrice = '', maxDuration = '', page = 0, size = 6 } = {}) {
  const params = { page, size };
  if (search && search.trim()) {
    params.search = search.trim();
  }
  if (maxPrice !== '' && maxPrice !== null && maxPrice !== undefined) {
    params.maxPrice = maxPrice;
  }
  if (maxDuration !== '' && maxDuration !== null && maxDuration !== undefined) {
    params.maxDuration = maxDuration;
  }
  const response = await apiClient.get('/courses', { params });
  return response.data;
}

export async function fetchCourseById(id) {
  const response = await apiClient.get(`/courses/${id}`);
  return response.data;
}

export async function createCourse(courseData) {
  const response = await apiClient.post('/courses', courseData);
  return response.data;
}
