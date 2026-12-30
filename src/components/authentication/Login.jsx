import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Link, useNavigate } from "@/lib/navigation";
import axios from "axios";
import { toast } from "sonner";
import { USER_API_ENDPOINT } from "@/utils/data.js";
import { useDispatch, useSelector } from "react-redux";
import { setLoading, setUser } from "@/redux/authSlice";
import { Briefcase, Loader2 } from "lucide-react";

const Login = () => {
  const [input, setInput] = useState({
    email: "",
    password: "",
    role: "",
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, user } = useSelector((store) => store.auth);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const email = input.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!input.password.trim()) {
      toast.error("Please enter your password.");
      return;
    }
    if (!input.role) {
      toast.error("Please select your role (Student or Recruiter).");
      return;
    }

    try {
      dispatch(setLoading(true));
      const res = await axios.post(
        `${USER_API_ENDPOINT}/login`,
        { ...input, email },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        dispatch(setUser(res.data.user));
        navigate("/");
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Login failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(7,124,140,0.12),_transparent_55%)]"
        />

        <form
          onSubmit={submitHandler}
          className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/50"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#077c8c] to-[#0a96a8] text-white shadow-sm shadow-[#077c8c]/20">
              <Briefcase className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Log in to manage your applications or job postings.
            </p>
          </div>

          <div className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="text-slate-700">
                Email
              </Label>
              <Input
                id="login-email"
                type="email"
                value={input.email}
                name="email"
                onChange={changeEventHandler}
                placeholder="you@example.com"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password" className="text-slate-700">
                Password
              </Label>
              <Input
                id="login-password"
                type="password"
                value={input.password}
                name="password"
                onChange={changeEventHandler}
                placeholder="••••••••"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700">I am a</Label>
              <div className="grid grid-cols-2 gap-3">
                {["Student", "Recruiter"].map((roleOption) => (
                  <label
                    key={roleOption}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                      input.role === roleOption
                        ? "border-[#077c8c] bg-[#dfedf1] text-[#077c8c]"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={roleOption}
                      checked={input.role === roleOption}
                      onChange={changeEventHandler}
                      className="sr-only"
                    />
                    {roleOption}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#077c8c] text-sm font-semibold text-white shadow-sm shadow-[#077c8c]/20 transition hover:bg-[#066673] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Log in"
            )}
          </button>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#077c8c] hover:text-[#077c8c]"
            >
              Create one
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
};

export default Login;
