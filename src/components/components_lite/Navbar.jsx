import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "@/lib/navigation";
import { usePathname } from "next/navigation";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Bell, Briefcase, CheckCheck, LogOut, Menu, User2, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import axios from "axios";
import { setUser } from "@/redux/authSlice";
import { USER_API_ENDPOINT } from "@/utils/data";

const Navbar = () => {
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`${USER_API_ENDPOINT}/notifications`, {
        withCredentials: true,
      });
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch {
      // Silently ignore when unauthenticated or offline
    }
  };

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const markAsRead = async (id) => {
    try {
      await axios.patch(
        `${USER_API_ENDPOINT}/notifications/${id}/read`,
        {},
        { withCredentials: true }
      );
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await axios.patch(
        `${USER_API_ENDPOINT}/notifications/read-all`,
        {},
        { withCredentials: true }
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      toast.error("Failed to mark notifications as read.");
    }
  };

  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        `${USER_API_ENDPOINT}/logout`,
        {},
        { withCredentials: true }
      );
      if (res && res.data && res.data.success) {
        dispatch(setUser(null));
        setMobileMenuOpen(false);
        navigate("/");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Axios error:", error);
      toast.error("Error logging out. Please try again.");
    }
  };

  const navLinks =
    user && user.role === "Recruiter"
      ? [
          { label: "Companies", to: "/admin/companies" },
          { label: "Jobs", to: "/admin/jobs" },
        ]
      : [
          { label: "Home", to: "/Home" },
          { label: "Browse", to: "/Browse" },
          { label: "Jobs", to: "/Jobs" },
        ];

  const isActive = (to) => {
    if (to === "/Home" && pathname === "/") return true;
    return pathname?.toLowerCase() === to.toLowerCase();
  };

  const initials = user?.fullname
    ? user.fullname
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#077c8c] to-[#0a96a8] text-white shadow-sm shadow-[#077c8c]/20 transition-transform group-hover:scale-105">
            <Briefcase className="h-4.5 w-4.5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Hire<span className="text-[#077c8c]">ly</span>
          </span>
        </Link>

        <div className="flex items-center gap-3 md:gap-6">
          <nav className="hidden sm:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? "bg-[#dfedf1] text-[#077c8c]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {!user ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link to="/login">
                <Button
                  variant="ghost"
                  className="text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button className="rounded-lg bg-[#077c8c] px-4 text-white shadow-sm shadow-[#077c8c]/20 hover:bg-[#066673]">
                  Get started
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Popover onOpenChange={(open) => open && fetchNotifications()}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Notifications"
                    className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#077c8c]/30 hover:text-[#077c8c]"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-80 rounded-xl border-slate-200 p-0 shadow-lg"
                  align="end"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#077c8c] hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => !n.read && markAsRead(n._id)}
                          className={`w-full px-4 py-3 text-left transition hover:bg-slate-50 ${
                            n.read ? "bg-white" : "bg-[#dfedf1]/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900">
                              {n.title}
                            </p>
                            {!n.read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#077c8c]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {n.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white p-1 pr-3 transition hover:border-[#077c8c]/25 hover:shadow-sm"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={user?.profile?.profilePhoto}
                        alt={user?.fullname || "User avatar"}
                      />
                      <AvatarFallback className="bg-[#dfedf1] text-xs font-semibold text-[#077c8c]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-sm font-medium text-slate-700 max-w-[120px] truncate">
                      {user?.fullname}
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-72 rounded-xl border-slate-200 p-4 shadow-lg"
                  align="end"
                >
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <Avatar className="h-11 w-11">
                      <AvatarImage
                        src={user?.profile?.profilePhoto}
                        alt={user?.fullname || "User avatar"}
                      />
                      <AvatarFallback className="bg-[#dfedf1] text-sm font-semibold text-[#077c8c]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">
                        {user?.fullname}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {user?.profile?.bio || user?.role}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col gap-1">
                    {user.role === "Student" && (
                      <Link
                        to="/Profile"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <User2 className="h-4 w-4 text-slate-500" />
                        View Profile
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={logoutHandler}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 sm:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 sm:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? "bg-[#dfedf1] text-[#077c8c]"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "Student" && (
              <Link
                to="/Profile"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Profile
              </Link>
            )}
          </nav>

          {!user ? (
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full rounded-lg">
                  Log in
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full rounded-lg bg-[#077c8c] text-white hover:bg-[#066673]">
                  Get started
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={logoutHandler}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
