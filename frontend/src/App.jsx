import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CleanerProfilePage from './pages/CleanerProfilePage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import HomeownerDashboardPage from './pages/HomeownerDashboardPage';
import CleanerDashboardPage from './pages/CleanerDashboardPage';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'cleaner' ? '/dashboard/cleaner' : '/dashboard/homeowner'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/cleaners/:id" element={<CleanerProfilePage />} />
      <Route
        path="/book/:id"
        element={
          <ProtectedRoute role="homeowner">
            <BookAppointmentPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/homeowner"
        element={
          <ProtectedRoute role="homeowner">
            <HomeownerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/cleaner"
        element={
          <ProtectedRoute role="cleaner">
            <CleanerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
