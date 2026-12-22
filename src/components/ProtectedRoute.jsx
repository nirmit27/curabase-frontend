import React from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../services/useAuth";
import Loader from "./ui/Loader";

export default function ProtectedRoute({
  children,
  allowedRoles = [],
  allowedPermissions = [],
}) {
  const location = useLocation();
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.must_change_password && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }

  if (!user.must_change_password && location.pathname === "/change-password") {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    if (user.role === "patient") {
      return <Navigate to="/my-record" replace />;
    }

    return <Navigate to="/unauthorized" replace />;
  }

  if (
    allowedPermissions.length > 0 &&
    !allowedPermissions.some((permission) =>
      user.permissions?.includes(permission),
    )
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
