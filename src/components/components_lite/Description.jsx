import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Link, useNavigate, useParams } from "@/lib/navigation";
import { JOB_API_ENDPOINT, APPLICATION_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setSingleJob } from "@/redux/jobSlice";
import { toast } from "sonner";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  FileWarning,
  MapPin,
  Upload,
  Users,
} from "lucide-react";

const Description = () => {
  const params = useParams();
  const navigate = useNavigate();
  const jobId = params.id;

  const { singleJob } = useSelector((store) => store.job);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const { user } = useSelector((store) => store.auth);

  const isIntiallyApplied =
    singleJob?.applications?.some(
      (application) => application.applicant === user?._id
    ) || false;
  const [isApplied, setIsApplied] = useState(isIntiallyApplied);

  const applyJobHandler = async () => {
    if (singleJob?.isActive === false) {
      toast.error("This job has ended and is no longer accepting applications.");
      return;
    }
    if (!user) {
      toast.error("Please log in to apply for this job.");
      return;
    }
    if (user.role !== "Student") {
      toast.error("Only students can apply for jobs.");
      return;
    }
    if (!user.profile?.resume) {
      setCvModalOpen(true);
      return;
    }
    try {
      const res = await axios.post(
        `${APPLICATION_API_ENDPOINT}/apply/${jobId}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        setIsApplied(true);
        const updateSingleJob = {
          ...singleJob,
          applications: [
            ...(singleJob.applications || []),
            { applicant: user?._id },
          ],
        };
        dispatch(setSingleJob(updateSingleJob));
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to apply for job.");
    }
  };

  useEffect(() => {
    const fetchSingleJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${JOB_API_ENDPOINT}/get/${jobId}`, {
          withCredentials: true,
        });
        if (res.data.success || res.data.status) {
          dispatch(setSingleJob(res.data.job));
          setIsApplied(
            res.data.job.applications?.some(
              (application) => application.applicant === user?._id
            ) || false
          );
        } else {
          setError("Failed to fetch job details.");
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setError(err?.response?.data?.message || err.message || "An error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchSingleJobs();
  }, [jobId, dispatch, user?._id]);

  const company = singleJob?.company;
  const requirements = Array.isArray(singleJob?.requirements)
    ? singleJob.requirements.filter(Boolean)
    : [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/Jobs"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-[#077c8c]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to jobs
        </Link>

        {loading && !singleJob ? (
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-8" />
        ) : error && !singleJob ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : !singleJob ? null : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                {company && (
                  <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-12 w-12 rounded-xl border border-slate-200 bg-white">
                        <AvatarImage
                          src={company.logo}
                          alt={company.name || "Company logo"}
                          className="object-cover"
                        />
                        <AvatarFallback className="rounded-xl bg-[#dfedf1] text-sm font-bold text-[#077c8c]">
                          <Building2 className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-slate-900">
                          {company.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {company.location || singleJob.location}
                        </p>
                      </div>
                    </div>
                    {company.website && (
                      <a
                        href={
                          company.website.startsWith("http")
                            ? company.website
                            : `https://${company.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#077c8c]/25 bg-white px-3 py-1.5 text-xs font-medium text-[#077c8c] transition hover:bg-[#dfedf1]"
                      >
                        Website
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      {singleJob?.title}
                    </h1>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {singleJob?.isActive === false && (
                        <Badge
                          variant="secondary"
                          className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          Job Ended
                        </Badge>
                      )}
                      <Badge
                        variant="secondary"
                        className="rounded-md bg-[#dfedf1] px-2.5 py-1 text-xs font-medium text-[#077c8c] hover:bg-[#dfedf1]"
                      >
                        {singleJob?.position} Open Positions
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        {singleJob?.salary} LPA
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        {singleJob?.location}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="rounded-md bg-[#dfedf1] px-2.5 py-1 text-xs font-medium text-[#077c8c] hover:bg-[#dfedf1]"
                      >
                        {singleJob?.jobType}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Job Description
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
                    {singleJob?.description}
                  </p>
                </div>

                {requirements.length > 0 && (
                  <div className="mt-8 border-t border-slate-100 pt-6">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Requirements &amp; Skills
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {requirements.map((req, idx) => (
                        <Badge
                          key={idx}
                          variant="secondary"
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {req}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {company?.description && (
                  <div className="mt-8 border-t border-slate-100 pt-6">
                    <h2 className="text-lg font-semibold text-slate-900">
                      About {company.name}
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {company.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <aside>
              <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <Button
                  onClick={
                    isApplied || singleJob?.isActive === false
                      ? undefined
                      : applyJobHandler
                  }
                  disabled={isApplied || singleJob?.isActive === false}
                  className={`h-11 w-full rounded-xl font-semibold ${
                    singleJob?.isActive === false
                      ? "bg-rose-50 text-rose-700 border border-rose-200 cursor-not-allowed hover:bg-rose-50"
                      : isApplied
                      ? "bg-slate-200 text-slate-600 cursor-not-allowed hover:bg-slate-200"
                      : "bg-[#077c8c] text-white shadow-sm shadow-[#077c8c]/20 hover:bg-[#066673]"
                  }`}
                >
                  {singleJob?.isActive === false
                    ? "Job Ended — Closed"
                    : isApplied
                    ? "Already Applied"
                    : "Apply Now"}
                </Button>
                {singleJob?.isActive === false && (
                  <p className="mt-2.5 text-center text-xs text-rose-600">
                    This job is no longer accepting applications.
                  </p>
                )}
                {singleJob?.isActive !== false &&
                  user?.role === "Student" &&
                  !user?.profile?.resume &&
                  !isApplied && (
                    <p className="mt-2.5 text-center text-xs text-amber-700">
                      CV required to apply.{" "}
                      <Link
                        to="/profile"
                        className="font-semibold text-[#077c8c] underline hover:text-[#066673]"
                      >
                        Upload PDF on Profile
                      </Link>
                    </p>
                  )}

                <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-500">
                  Job Overview
                </h3>
                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-[#077c8c] shrink-0" />
                    <div>
                      <dt className="text-xs text-slate-500">Location</dt>
                      <dd className="font-medium text-slate-900">
                        {singleJob?.location}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <DollarSign className="mt-0.5 h-4 w-4 text-emerald-500 shrink-0" />
                    <div>
                      <dt className="text-xs text-slate-500">Salary</dt>
                      <dd className="font-medium text-slate-900">
                        {singleJob?.salary} LPA
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 text-amber-500 shrink-0" />
                    <div>
                      <dt className="text-xs text-slate-500">Experience</dt>
                      <dd className="font-medium text-slate-900">
                        {singleJob?.experienceLevel} Year(s)
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Briefcase className="mt-0.5 h-4 w-4 text-[#077c8c] shrink-0" />
                    <div>
                      <dt className="text-xs text-slate-500">Job Type</dt>
                      <dd className="font-medium text-slate-900">
                        {singleJob?.jobType}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="mt-0.5 h-4 w-4 text-sky-500 shrink-0" />
                    <div>
                      <dt className="text-xs text-slate-500">
                        Total Applicants
                      </dt>
                      <dd className="font-medium text-slate-900">
                        {singleJob?.applications?.length || 0}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 text-slate-400 shrink-0" />
                    <div>
                      <dt className="text-xs text-slate-500">Posted Date</dt>
                      <dd className="font-medium text-slate-900">
                        {singleJob?.createdAt?.split("T")[0]}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />

      <Dialog open={cvModalOpen} onOpenChange={setCvModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border-[#077c8c]/20 p-6">
          <DialogHeader className="items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#dfedf1] text-[#077c8c]">
              <FileWarning className="h-6 w-6" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900">
              CV Required to Apply
            </DialogTitle>
            <DialogDescription className="pt-1 text-sm text-slate-600">
              You haven&apos;t uploaded your resume yet. Please upload your CV
              (PDF) on your profile before applying for this job.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCvModalOpen(false)}
              className="rounded-xl border-slate-200"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                setCvModalOpen(false);
                navigate("/profile");
              }}
              className="gap-2 rounded-xl bg-[#077c8c] text-white hover:bg-[#066673]"
            >
              <Upload className="h-4 w-4" />
              Upload CV on Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Description;
