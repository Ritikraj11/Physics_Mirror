import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import FacultyLayout from './layouts/FacultyLayout';
import StudentLayout from './layouts/StudentLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import StudentIdVerify from './pages/public/StudentIdVerify';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudents from './pages/admin/AdminStudents';
import AdminBatches from './pages/admin/AdminBatches';
import AdminFaculties from './pages/admin/AdminFaculties';
import AdminPayments from './pages/admin/AdminPayments';
import AdminReports from './pages/admin/AdminReports';
import AdminNotices from './pages/admin/AdminNotices';
import AdminCourses from './pages/admin/AdminCourses';
import AdminSettings from './pages/admin/AdminSettings';
import ManageEvents from './pages/admin/ManageEvents';
import AdminToppers from './pages/admin/AdminToppers';
import AdminEnquiries from './pages/admin/AdminEnquiries';

// Faculty Pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyActiveBatches from './pages/faculty/FacultyActiveBatches';
import FacultyStudents from './pages/faculty/FacultyStudents';
import FacultyAssignedBatches from './pages/faculty/FacultyAssignedBatches';
import FacultyAttendance from './pages/faculty/FacultyAttendance';
import FacultyDPP from './pages/faculty/FacultyDPP';
import FacultyDuePayments from './pages/faculty/FacultyDuePayments';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentEnrollments from './pages/student/StudentEnrollments';
import StudentProfile from './pages/student/StudentProfile';
import StudentCourses from './pages/student/StudentCourses';
import StudentFees from './pages/student/StudentFees';
import StudentIdCard from './pages/student/StudentIdCard';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify-id/:studentId" element={<StudentIdVerify />} />

      {/* Admin Portal */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="batches" element={<AdminBatches />} />
        <Route path="faculties" element={<AdminFaculties />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="notices" element={<AdminNotices />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="attendance" element={<FacultyAttendance />} />
        <Route path="dpp" element={<FacultyDPP />} />
        <Route path="active-batches" element={<FacultyActiveBatches />} />
        <Route path="assigned-batches" element={<FacultyAssignedBatches />} />
        <Route path="faculty-students" element={<FacultyStudents />} />
        <Route path="events" element={<ManageEvents />} />
        <Route path="toppers" element={<AdminToppers />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Faculty Portal */}
      <Route path="/faculty" element={<FacultyLayout />}>
        <Route index element={<FacultyDashboard />} />
        <Route path="active-batches" element={<FacultyActiveBatches />} />
        <Route path="students" element={<FacultyStudents />} />
        <Route path="assigned-batches" element={<FacultyAssignedBatches />} />
        <Route path="attendance" element={<FacultyAttendance />} />
        <Route path="dpp" element={<FacultyDPP />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="due-payments" element={<FacultyDuePayments />} />
        <Route path="events" element={<ManageEvents />} />
      </Route>

      {/* Student Portal */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="enrollments" element={<StudentEnrollments />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="courses" element={<StudentCourses />} />
        <Route path="fees" element={<StudentFees />} />
        <Route path="id-card" element={<StudentIdCard />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

