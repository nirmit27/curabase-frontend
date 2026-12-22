import React from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./services/AuthContext";
import { useAuth } from "./services/useAuth";

// Components
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Records from "./pages/Patient/Records";
import MyRecord from "./pages/Patient/MyRecord";
import AddPatient from "./pages/Patient/AddPatient";
import UpdatePatient from "./pages/Patient/UpdatePatient";

import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/Signup";

import Unauthorized from "./pages/Unauthorized";
import Admin from "./pages/Admin";
import ChangePassword from "./pages/Auth/ChangePassword";

function RoleRedirectHome() {
  const { user } = useAuth();

  if (user?.role === "patient") {
    return <Navigate to="/my-record" replace />;
  }

  return <Home />;
}

function AppShell() {
  const location = useLocation();
  const hideSidebar = [
    "/login",
    "/signup",
    "/unauthorized",
    "/change-password",
  ].includes(location.pathname);

  return (
    <div className="min-h-screen flex bg-gray-50">
      {!hideSidebar && <Sidebar />}
      <main className={`flex-1 ${!hideSidebar ? "lg:ml-64" : ""}`}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedPermissions={["manage_users"]}>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <RoleRedirectHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-record"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <MyRecord />
              </ProtectedRoute>
            }
          />
          <Route
            path="/records"
            element={
              <ProtectedRoute>
                <Records />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add"
            element={
              <ProtectedRoute allowedRoles={["admin", "doctor"]}>
                <AddPatient />
              </ProtectedRoute>
            }
          />
          <Route
            path="/update"
            element={
              <ProtectedRoute allowedRoles={["admin", "doctor", "staff"]}>
                <UpdatePatient />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </Router>
  );
}
