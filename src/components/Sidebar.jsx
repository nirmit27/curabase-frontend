import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Home,
  FileText,
  Plus,
  Edit3,
  LogOut,
  Users,
} from "lucide-react";
import { useAuth } from "../services/useAuth";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user: currentUser, logout } = useAuth();

  const navigationItems = useMemo(() => {
    const items = [];

    if (currentUser?.role === "patient") {
      items.push({ path: "/my-record", label: "My Record", icon: FileText });
    } else {
      items.push({ path: "/", label: "Dashboard", icon: Home });
      items.push({ path: "/records", label: "Records", icon: FileText });
    }

    return items;
  }, [currentUser?.role]);

  const actionItems = useMemo(() => {
    const items = [];

    if (["admin", "doctor"].includes(currentUser?.role)) {
      items.push({ path: "/add", label: "Admit Patient", icon: Plus });
    }

    if (["admin", "doctor", "staff"].includes(currentUser?.role)) {
      items.push({ path: "/update", label: "Edit Record", icon: Edit3 });
    }

    if (currentUser?.permissions?.includes("manage_users")) {
      items.push({ path: "/admin", label: "Administration", icon: Users });
    }

    return items;
  }, [currentUser?.role, currentUser?.permissions]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      if (error?.response?.status !== 401) {
        console.error("Could not complete server logout.", error);
      }
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        className={`lg:hidden fixed top-4 z-50 p-2 rounded-md text-white cursor-pointer transition-all duration-300 ${
          isOpen
            ? "left-48 bg-slate-700 hover:bg-slate-800"
            : "left-3 bg-blue-500 hover:bg-blue-600"
        }`}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-50 bg-opacity-50 lg:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`rounded-l-none rounded-tr-none rounded-br-md fixed left-0 top-0 bottom-0 w-64 bg-white text-gray-900 shadow-lg z-40 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 border-gray-200">
          <h1 className="text-2xl font-bold">Curabase</h1>
          <p className="text-gray-600 text-xs mt-1">Patient Management</p>
          {currentUser ? (
            <div className="mt-3 rounded-lg bg-slate-100 px-3 py-2 text-sm">
              <p className="font-semibold text-slate-800">
                {currentUser.username}
              </p>
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {currentUser.role}
              </p>
            </div>
          ) : null}
        </div>

        <div className="p-4">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
            Navigate
          </p>
          <nav className="space-y-1">
            {navigationItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive(path)
                    ? "bg-blue-500 text-white font-semibold shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {React.createElement(Icon, { size: 20 })}
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {actionItems.length > 0 ? (
          <div className="px-4 py-2">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
              Actions
            </p>
            <nav className="space-y-1">
              {actionItems.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(path)
                      ? "bg-blue-500 text-white font-semibold shadow-md"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {React.createElement(Icon, { size: 20 })}
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
          </div>
        ) : null}

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut size={16} />
            Logout
          </button>
          <p className="mt-3 text-gray-600 text-xs text-center">
            © 2026 Curabase
          </p>
        </div>
      </aside>
    </>
  );
}
