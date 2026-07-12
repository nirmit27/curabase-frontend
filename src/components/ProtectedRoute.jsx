import React from "react";
import { Navigate, useLocation } from "react-router-dom";

import { getStoredAuth } from "../services/auth";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();
  const auth = getStoredAuth();

  if (!auth?.token || !auth?.user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(auth.user.role)) {
    if (auth.user.role === "patient") {
      return <Navigate to="/my-record" replace />;
    }

    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
