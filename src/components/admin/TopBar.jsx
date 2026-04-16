// src/components/admin/TopBar.jsx
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Plus, Search, User, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { listUnreadNotifications } from "@/repositories/fleetops/notificationsRepository";
import { getAuth, signOut } from "firebase/auth";

function NotificationBell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let mounted = true;
    listUnreadNotifications()
      .then((items) => mounted && setUnread(items.length))
      .catch(() => mounted && setUnread(0));
    return () => { mounted = false; };
  }, [location.pathname]);

  return (
    <button
      onClick={() => navigate("/Notifications")}
      className="relative p-2 rounded-md text-slate-500 hover:bg-slate-100 transition-colors"
      title="Notifications"
    >
      <Bell className="w-4 h-4" />
      {unread > 0 ? <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" /> : null}
    </button>
  );
}

const QUICK_ACTIONS = [
  { label: "Create New Load", path: "/Loads?action=create" },
  { label: "Review Documents", path: "/Documents?filter=pending" },
  { label: "Open Exceptions Queue", path: "/Issues?filter=open" },
];

export default function TopBar({ onMenuToggle, pageTitle, breadcrumbs = [], user }) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  async function handleLogout() {
    const auth = getAuth();
    await signOut(auth).catch(() => {});
    window.location.href = "/";
  }

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 sticky top-0 z-30 flex-shrink-0">
      <button onClick={onMenuToggle} className="lg:hidden p-2 rounded-md text-slate-500 hover:bg-slate-100 flex-shrink-0">
        <Menu className="w-5 h-5" />
      </button>

      <div className="hidden sm:flex items-center gap-2 flex-1 min-w-0">
        {breadcrumbs.length > 0 ? (
          <nav className="flex items-center gap-1 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                {index > 0 ? <span className="text-slate-300">/</span> : null}
                {crumb.path ? (
                  <button onClick={() => navigate(crumb.path)} className="text-slate-500 hover:text-slate-800 transition-colors">
                    {crumb.label}
                  </button>
                ) : (
                  <span className="text-slate-800 font-medium">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : (
          <h1 className="text-base font-semibold text-slate-900 truncate">{pageTitle}</h1>
        )}
      </div>

      <div className="flex items-center gap-1.5 ml-auto">
        {searchOpen ? (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-md px-3 h-9 w-64 transition-all">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search loads, drivers…"
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setSearchOpen(false);
                  setSearchQuery("");
                }
                if (event.key === "Enter" && searchQuery.trim()) {
                  navigate(`/Loads?search=${encodeURIComponent(searchQuery.trim())}`);
                  setSearchOpen(false);
                  setSearchQuery("");
                }
              }}
            />
            <button onClick={() => { setSearchOpen(false); setSearchQuery(""); }}>
              <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
            </button>
          </div>
        ) : (
          <button onClick={() => setSearchOpen(true)} className="p-2 rounded-md text-slate-500 hover:bg-slate-100 transition-colors">
            <Search className="w-4 h-4" />
          </button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="hidden sm:flex items-center gap-1.5 h-8 px-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors">
              <Plus className="w-3.5 h-3.5" />
              Quick Action
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {QUICK_ACTIONS.map((action) => (
              <DropdownMenuItem key={action.label} onClick={() => navigate(action.path)} className="gap-2 cursor-pointer">
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 h-8 px-2 rounded-md hover:bg-slate-100 transition-colors">
              <div className="w-6 h-6 rounded-full bg-blue-700 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">
                  {(user?.fullName || user?.full_name || "A").charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="hidden md:block text-sm font-medium text-slate-700 max-w-[120px] truncate">
                {user?.fullName || user?.full_name || "Admin"}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 hidden md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-3 py-2 border-b border-slate-100">
              <p className="text-xs font-medium text-slate-800 truncate">{user?.fullName || user?.full_name || "Admin"}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email || ""}</p>
            </div>
            <DropdownMenuItem onClick={() => navigate("/Settings")} className="gap-2 cursor-pointer mt-1">
              <User className="w-4 h-4 text-slate-500" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="gap-2 cursor-pointer text-red-600 focus:text-red-600">
              <LogOut className="w-4 h-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
