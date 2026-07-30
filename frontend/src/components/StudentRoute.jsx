import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StudentRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!user) return <Navigate to="/student/login" replace />;

  if (user.role !== 'student') {
    return <Navigate to="/" replace />; // Send admins to their root
  }

  return children ? children : <Outlet />;
};

export default StudentRoute;
