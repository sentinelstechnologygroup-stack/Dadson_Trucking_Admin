// src/components/layout/UserMenu.jsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/context/AuthContext";

export default function UserMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const initials = useMemo(() => {
    const name = user?.name || "Admin";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [user]);

  function handleLogout() {
    logout();
    setIsOpen(false);
    navigate(ROUTES.login, { replace: true });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-left hover:bg-slate-800"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
          {initials}
        </div>
        <div className="hidden sm:block">
          <div className="text-sm font-medium text-slate-100">{user?.name || "Dadson Admin"}</div>
          <div className="text-xs text-slate-400">{user?.email || "admin@dadson.local"}</div>
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
          <div className="border-b border-slate-800 px-4 py-3">
            <div className="text-sm font-medium text-slate-100">{user?.name || "Dadson Admin"}</div>
            <div className="text-xs text-slate-400">{user?.email || "admin@dadson.local"}</div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              navigate(ROUTES.settings);
            }}
            className="block w-full px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-900"
          >
            Settings
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="block w-full px-4 py-3 text-left text-sm text-red-300 hover:bg-red-950/40"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}