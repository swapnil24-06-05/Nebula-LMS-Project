import apiClient from './apiClient';

export async function enrollInCourse(studentId, courseId) {
  const response = await apiClient.post('/enrollments', { studentId, courseId });
  return response.data;
}

export async function fetchStudentEnrollments(studentId) {
  const response = await apiClient.get(`/students/${studentId}/enrollments`);
  return response.data;
}

export async function unenrollFromCourse(studentId, courseId) {
  await apiClient.delete(`/students/${studentId}/enrollments/${courseId}`);
}
