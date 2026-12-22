import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import CourseListPage from './pages/CourseListPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import MyEnrollmentsPage from './pages/MyEnrollmentsPage';

export default function App() {
  const [studentId, setStudentId] = useState(() => {
    const saved = localStorage.getItem('lms_student_id');
    return saved ? Math.max(1, parseInt(saved, 10) || 1) : 1;
  });

  const handleStudentIdChange = (newId) => {
    setStudentId(newId);
    localStorage.setItem('lms_student_id', String(newId));
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar studentId={studentId} onStudentIdChange={handleStudentIdChange} />
        <main className="container main-content">
          <Routes>
            <Route path="/" element={<CourseListPage />} />
            <Route path="/courses/:id" element={<CourseDetailsPage studentId={studentId} />} />
            <Route path="/my-enrollments" element={<MyEnrollmentsPage studentId={studentId} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
