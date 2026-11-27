import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import TvDisplayPage from './pages/TvDisplayPage.jsx';
import LoginForm from './components/admin/LoginForm.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';

function ProtectedAdminRoute({ children }) {
  const token = localStorage.getItem('slims_tv_admin_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<TvDisplayPage />} />
        <Route path="/login" element={<LoginForm />} />
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardPage />
            </ProtectedAdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
