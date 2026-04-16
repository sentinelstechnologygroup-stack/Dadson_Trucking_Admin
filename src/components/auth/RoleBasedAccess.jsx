// src/components/auth/RoleBasedAccess.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { canAccessPath } from "@/components/auth/permissions";

export default function RoleBasedAccess({ children }) {
  const { role, isAuthenticated, isLoadingAuth, authMode } = useAuth();
  const location = useLocation();

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" />
      </div>
    );
  }

  if (!isAuthenticated && authMode !== "dev_bypass") {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessPath(role, location.pathname)) {
    return <Navigate to={role === "dispatcher" ? "/dispatch/dashboard" : "/admin/dashboard"} replace />;
  }

  return children;
}