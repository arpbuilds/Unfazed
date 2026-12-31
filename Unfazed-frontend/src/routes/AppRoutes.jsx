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
import Messages from "../pages/therapist/Messages";
import Analytics from "../pages/therapist/Analytics";
import ClientPortal from "../pages/client/ClientPortal";

const ProtectedRoute = ({ children }) => {
  const { therapist, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F4] flex flex-col items-center justify-center gap-3 text-[#5C6660]">
        <div className="w-6 h-6 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin" />
        <p className="text-sm">Loading your practice...</p>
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
        path="/messages"
        element={
          <ProtectedRoute>
            <Messages />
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
