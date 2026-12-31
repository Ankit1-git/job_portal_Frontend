import React, { useEffect, useRef, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Job1 from "./Job1";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Contact, FileText, KeyRound, Loader2, Mail, Pen, Upload } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Badge } from "../ui/badge";
import AppliedJob from "./AppliedJob";
import EditProfileModal from "./EditProfileModal";
import { useDispatch, useSelector } from "react-redux";
import useGetAppliedJobs from "@/hooks/useGetAllAppliedJobs";
import axios from "axios";
import { USER_API_ENDPOINT } from "@/utils/data";
import { setUser } from "@/redux/authSlice";
import { toast } from "sonner";

const Profile = () => {
  useGetAppliedJobs();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedJobs, setSavedJobs] = useState([]);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwdLoading, setPwdLoading] = useState(false);
  const fileInputRef = useRef(null);
  const dispatch = useDispatch();
  const { user } = useSelector((store) => store.auth);
  const isResume = Boolean(user?.profile?.resume);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const res = await axios.get(`${USER_API_ENDPOINT}/saved-jobs`, {
          withCredentials: true,
        });
        if (res.data.success) {
          setSavedJobs(res.data.savedJobs || []);
        }
      } catch (error) {
        console.error(error);
      }
    };
    if (user?.role === "Student") {
      fetchSavedJobs();
    }
  }, [user?.role, user?.savedJobs?.length]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF file.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Resume file must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      const res = await axios.post(
        `${USER_API_ENDPOINT}/profile/update`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        dispatch(setUser(res.data.user));
        toast.success("Resume uploaded successfully.");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to upload resume."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!pwdForm.currentPassword || pwdForm.newPassword.length < 6) {
      toast.error("Enter your current password and a new password (min 6 chars).");
      return;
    }
    try {
      setPwdLoading(true);
      const res = await axios.post(
        `${USER_API_ENDPOINT}/password/change`,
        pwdForm,
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setPwdForm({ currentPassword: "", newPassword: "" });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to change password."
      );
    } finally {
      setPwdLoading(false);
    }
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
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-center gap-5">
              <Avatar className="h-20 w-20 border-2 border-[#dfedf1]">
                <AvatarImage
                  src={user?.profile?.profilePhoto}
                  alt={user?.fullname || "User"}
                  className="object-cover"
                />
                <AvatarFallback className="bg-[#dfedf1] text-xl font-bold text-[#077c8c]">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {user?.fullname || "Your Profile"}
                  </h1>
                  <Badge
                    variant="secondary"
                    className="rounded-md bg-[#dfedf1] text-xs font-medium text-[#077c8c] hover:bg-[#dfedf1]"
                  >
                    Student
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {user?.profile?.bio ||
                    "Add a short bio to stand out to recruiters."}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setOpen(true)}
              variant="outline"
              className="gap-2 rounded-xl border-slate-200 text-slate-700 hover:border-[#077c8c]/40 hover:bg-[#dfedf1] hover:text-[#077c8c]"
            >
              <Pen className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <a
              href={user?.email ? `mailto:${user.email}` : undefined}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 transition hover:border-[#077c8c]/30 hover:bg-[#dfedf1]/40"
            >
              <Mail className="h-4 w-4 text-[#077c8c] shrink-0" />
              <span className="truncate">{user?.email || "No email"}</span>
            </a>
            <a
              href={user?.phoneNumber ? `tel:${user.phoneNumber}` : undefined}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 transition hover:border-[#077c8c]/30 hover:bg-[#dfedf1]/40"
            >
              <Contact className="h-4 w-4 text-[#077c8c] shrink-0" />
              <span className="truncate">
                {user?.phoneNumber || "No phone number"}
              </span>
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Skills
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {user?.profile?.skills?.length > 0 ? (
                  user.profile.skills.map((item, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="rounded-md bg-[#dfedf1] px-2.5 py-1 text-xs font-medium text-[#077c8c] hover:bg-[#dfedf1]"
                    >
                      {item}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-slate-400">
                    No skills added yet
                  </span>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Resume (PDF)
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                {isResume ? (
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={user?.profile?.resume}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#077c8c]/25 bg-[#dfedf1]/60 px-3 py-2 text-sm font-medium text-[#077c8c] transition hover:bg-[#dfedf1]"
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span className="truncate max-w-[200px]">
                      {user?.profile?.resumeOriginalName || "Download Resume"}
                    </span>
                  </a>
                ) : (
                  <span className="text-sm text-slate-400">
                    No resume uploaded
                  </span>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  className="sr-only"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 rounded-lg bg-[#077c8c] text-white hover:bg-[#066673]"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      {isResume ? "Replace PDF" : "Upload PDF"}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Applied Jobs
          </h2>
          <AppliedJob />
        </div>

        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Saved Jobs{" "}
            <span className="text-[#077c8c]">({savedJobs.length})</span>
          </h2>
          {savedJobs.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              You haven&apos;t saved any jobs yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {savedJobs.map((job) => (
                <Job1 key={job._id} job={job} />
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="h-5 w-5 text-[#077c8c]" />
            <h2 className="text-lg font-bold text-slate-900">
              Change Password
            </h2>
          </div>
          <form
            onSubmit={handlePasswordChange}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
          >
            <div className="space-y-1.5">
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={pwdForm.currentPassword}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, currentPassword: e.target.value })
                }
                placeholder="••••••••"
                className="rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={pwdForm.newPassword}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, newPassword: e.target.value })
                }
                placeholder="Min 6 characters"
                className="rounded-xl border-slate-200 focus-visible:ring-[#077c8c]"
              />
            </div>
            <Button
              type="submit"
              disabled={pwdLoading}
              className="rounded-xl bg-[#077c8c] text-white hover:bg-[#066673]"
            >
              {pwdLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Password"
              )}
            </Button>
          </form>
        </div>
      </main>
      <Footer />

      <EditProfileModal open={open} setOpen={setOpen} />
    </div>
  );
};

export default Profile;
