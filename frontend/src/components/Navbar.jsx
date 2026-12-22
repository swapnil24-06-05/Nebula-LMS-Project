import { NavLink } from 'react-router-dom';
import { BookOpen, GraduationCap, User } from 'lucide-react';

export default function Navbar({ studentId, onStudentIdChange }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand">
          <GraduationCap size={26} />
          <span>Nebula LMS</span>
        </NavLink>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <BookOpen size={17} />
            <span>Courses</span>
          </NavLink>
          <NavLink
            to="/my-enrollments"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <GraduationCap size={17} />
            <span>My Enrollments</span>
          </NavLink>
        </nav>

        <div className="student-switcher" title="Active Student ID for enrollment demo">
          <User size={16} />
          <label htmlFor="student-id-input">Student ID:</label>
          <input
            id="student-id-input"
            type="number"
            min="1"
            value={studentId}
            onChange={(e) => {
              const val = Math.max(1, parseInt(e.target.value, 10) || 1);
              onStudentIdChange(val);
            }}
          />
        </div>
      </div>
    </header>
  );
}
