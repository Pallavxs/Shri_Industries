import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, initialized, loading } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized || loading) {
    return <LoadingSpinner fullScreen text="Verifying access..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}
