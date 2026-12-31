import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/therapist/Dashboard";
import BookingPage from "../pages/client/BookingPage";
import Schedule from "../pages/therapist/Schedule";
import Clients from "../pages/therapist/Clients";
import Notes from "../pages/therapist/Notes";
import Payments from "../pages/therapist/Payments";
import Analytics from "../pages/therapist/Analytics";
import ClientPortal from "../pages/client/ClientPortal";

const ProtectedRoute = ({ children }) => {
  const { therapist, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600">
        Loading...
      </div>
    );
  }
  return therapist ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/schedule"
        element={
          <ProtectedRoute>
            <Schedule />
          </ProtectedRoute>
        }
      />
      <Route
        path="/clients"
        element={
          <ProtectedRoute>
            <Clients />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notes"
        element={
          <ProtectedRoute>
            <Notes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <Payments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />
      {/* Public branded therapist link: e.g. /dr-ananya-sharma */}
      <Route path="/:slug" element={<BookingPage />} />
      <Route path="/:slug/portal" element={<ClientPortal />} />
    </Routes>
  );
};

export default AppRoutes;
