import React from "react";
import { Link, useNavigate } from "@/lib/navigation";
import { usePathname } from "next/navigation";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Briefcase, LogOut, User2 } from "lucide-react";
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

  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        `${USER_API_ENDPOINT}/logout`,
        {},
        { withCredentials: true }
      );
      if (res && res.data && res.data.success) {
        dispatch(setUser(null));
        navigate("/");
        toast.success(res.data.message);
      } else {
        console.error("Error logging out:", res.data);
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

        <div className="flex items-center gap-6 md:gap-8">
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
            <div className="flex items-center gap-2.5">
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
              <PopoverContent className="w-72 rounded-xl border-slate-200 p-4 shadow-lg" align="end">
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
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
