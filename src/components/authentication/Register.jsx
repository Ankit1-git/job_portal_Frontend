import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Link, useNavigate } from "@/lib/navigation";
import axios from "axios";
import { USER_API_ENDPOINT } from "@/utils/data";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setLoading } from "@/redux/authSlice";
import { Briefcase, Loader2, Upload } from "lucide-react";

const Register = () => {
  const [input, setInput] = useState({
    fullname: "",
    email: "",
    password: "",
    role: "",
    phoneNumber: "",
    pancard: "",
    adharcard: "",
    file: "",
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, user } = useSelector((store) => store.auth);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };
  const ChangeFilehandler = (e) => {
    setInput({ ...input, file: e.target.files?.[0] });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const fullname = input.fullname.trim();
    const email = input.email.trim().toLowerCase();
    const phoneNumber = input.phoneNumber.trim();
    const pancard = input.pancard.trim().toUpperCase();
    const adharcard = input.adharcard.trim();

    if (fullname.length < 2 || !/^[a-zA-Z\s.]+$/.test(fullname)) {
      toast.error("Please enter a valid full name (letters only, min 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!/^\+?\d{10,13}$/.test(phoneNumber.replace(/\s+/g, ""))) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }
    if (input.password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pancard)) {
      toast.error("Please enter a valid PAN number (e.g., ABCDE1234F).");
      return;
    }
    if (!/^\d{12}$/.test(adharcard)) {
      toast.error("Please enter a valid 12-digit Aadhaar number.");
      return;
    }
    if (!input.role) {
      toast.error("Please select your role (Student or Recruiter).");
      return;
    }
    if (!input.file) {
      toast.error("Please upload a profile photo.");
      return;
    }

    const formData = new FormData();
    formData.append("fullname", fullname);
    formData.append("email", email);
    formData.append("password", input.password);
    formData.append("pancard", pancard);
    formData.append("adharcard", adharcard);
    formData.append("role", input.role);
    formData.append("phoneNumber", phoneNumber);
    formData.append("file", input.file);
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/register`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });
      if (res.data.success) {
        navigate("/login");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      const errorMessage = error.response
        ? error.response.data.message
        : "An unexpected error occurred.";
      toast.error(errorMessage);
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
          className="relative w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/50"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#077c8c] to-[#0a96a8] text-white shadow-sm shadow-[#077c8c]/20">
              <Briefcase className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Join Hirely as a candidate or recruiter in minutes.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="reg-fullname" className="text-slate-700">
                Full name
              </Label>
              <Input
                id="reg-fullname"
                type="text"
                value={input.fullname}
                name="fullname"
                onChange={changeEventHandler}
                placeholder="John Doe"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-email" className="text-slate-700">
                Email
              </Label>
              <Input
                id="reg-email"
                type="email"
                value={input.email}
                name="email"
                onChange={changeEventHandler}
                placeholder="you@example.com"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-phone" className="text-slate-700">
                Phone number
              </Label>
              <Input
                id="reg-phone"
                type="tel"
                value={input.phoneNumber}
                name="phoneNumber"
                onChange={changeEventHandler}
                placeholder="+91 9876543210"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="reg-password" className="text-slate-700">
                Password
              </Label>
              <Input
                id="reg-password"
                type="password"
                value={input.password}
                name="password"
                onChange={changeEventHandler}
                placeholder="••••••••"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-pan" className="text-slate-700">
                PAN Card Number
              </Label>
              <Input
                id="reg-pan"
                type="text"
                value={input.pancard}
                name="pancard"
                onChange={changeEventHandler}
                placeholder="ABCDEF1234G"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-adhar" className="text-slate-700">
                Aadhaar Card Number
              </Label>
              <Input
                id="reg-adhar"
                type="text"
                value={input.adharcard}
                name="adharcard"
                onChange={changeEventHandler}
                placeholder="123456789012"
                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-slate-700">I am registering as</Label>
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

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="reg-file" className="text-slate-700">
                Profile Photo
              </Label>
              <label
                htmlFor="reg-file"
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-sm text-slate-600 transition hover:border-[#077c8c] hover:bg-[#dfedf1]/50"
              >
                <span className="flex items-center gap-2 truncate">
                  <Upload className="h-4 w-4 text-[#077c8c] shrink-0" />
                  <span className="truncate">
                    {input.file ? input.file.name : "Click to upload an image"}
                  </span>
                </span>
                <span className="shrink-0 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm border border-slate-200">
                  Browse
                </span>
                <input
                  id="reg-file"
                  type="file"
                  accept="image/*"
                  onChange={ChangeFilehandler}
                  className="sr-only"
                />
              </label>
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
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#077c8c] hover:text-[#077c8c]"
            >
              Log in
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
};

export default Register;
