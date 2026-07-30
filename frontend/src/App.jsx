import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Layout & Route Guards
import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import StudentRoute from './components/StudentRoute';
import StudentLayout from './components/StudentLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Members from './pages/Members';
import IssueBook from './pages/IssueBook';
import ReturnBook from './pages/ReturnBook';
import Reports from './pages/Reports';
import NotFound from './pages/NotFound';

// Student Pages
import StudentLogin from './pages/StudentLogin';
import StudentSignup from './pages/StudentSignup';
import StudentDashboard from './pages/StudentDashboard';
import StudentCatalog from './pages/StudentCatalog';

import AdminRequests from './pages/admin/AdminRequests';
import AdminFines from './pages/admin/AdminFines';
import AdminPurchases from './pages/admin/AdminPurchases';
import StudentRequests from './pages/StudentRequests';
import StudentBorrowed from './pages/StudentBorrowed';
import StudentFines from './pages/StudentFines';
import StudentPurchases from './pages/StudentPurchases';

// Custom Redirect Root
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/student/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'student') return <Navigate to="/student/dashboard" />;
  return <Navigate to="/student/login" />;
};

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<RootRedirect />} />

            {/* Public authentication pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/student/signup" element={<StudentSignup />} />

            {/* Admin Portal Routes */}
            <Route element={<AdminRoute />}>
              <Route element={<Layout />}>
                <Route path="/admin/dashboard" element={<Dashboard />} />
                <Route path="/books" element={<Books />} />
                <Route path="/members" element={<Members />} />
                <Route path="/issue" element={<IssueBook />} />
                <Route path="/return" element={<ReturnBook />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/requests" element={<AdminRequests />} />
                <Route path="/fines" element={<AdminFines />} />
                <Route path="/purchases" element={<AdminPurchases />} />
              </Route>
            </Route>

            {/* Student Portal Routes */}
            <Route element={<StudentRoute />}>
              <Route element={<StudentLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/catalog" element={<StudentCatalog />} />
                <Route path="/student/requests" element={<StudentRequests />} />
                <Route path="/student/borrowed" element={<StudentBorrowed />} />
                <Route path="/student/fines" element={<StudentFines />} />
                <Route path="/student/purchases" element={<StudentPurchases />} />
              </Route>
            </Route>

            {/* Catch-all 404 handler */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
