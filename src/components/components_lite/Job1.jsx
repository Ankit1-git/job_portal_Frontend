import React, { useState } from "react";
import { useNavigate } from "@/lib/navigation";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "@/redux/authSlice";
import { USER_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Bookmark, MapPin } from "lucide-react";

const Job1 = ({ job }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((store) => store.auth);
  const [saving, setSaving] = useState(false);

  const saved = Boolean(
    user?.savedJobs?.some((id) => String(id?._id || id) === String(job?._id))
  );
  const isClosed = job?.isActive === false;

  const handleToggleSave = async () => {
    if (!user) {
      toast.error("Please log in to save jobs.");
      navigate("/login");
      return;
    }
    try {
      setSaving(true);
      const res = await axios.post(
        `${USER_API_ENDPOINT}/saved-jobs/${job?._id}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        dispatch(setUser({ ...user, savedJobs: res.data.savedJobs }));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update saved job.");
    } finally {
      setSaving(false);
    }
  };

  const daysAgoFunction = (mongodbTime) => {
    if (!mongodbTime) return 0;
    const createdAt = new Date(mongodbTime);
    const currentTime = new Date();
    const timeDifference = currentTime - createdAt;
    return Math.max(0, Math.floor(timeDifference / (1000 * 24 * 60 * 60)));
  };

  const daysAgo = daysAgoFunction(job?.createdAt);
  const companyName = job?.company?.name || "Company";
  const initial = companyName.charAt(0).toUpperCase();

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isClosed
          ? "border-rose-200/80 opacity-85"
          : "border-slate-200/80 hover:border-[#077c8c]/50 hover:shadow-[#dfedf1]"
      }`}
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              {daysAgo === 0 ? "Posted today" : `${daysAgo}d ago`}
            </span>
            {isClosed && (
              <Badge
                variant="secondary"
                className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
              >
                Job Ended
              </Badge>
            )}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleToggleSave}
            aria-label={saved ? "Unsave job" : "Save job"}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
              saved
                ? "border-[#077c8c]/25 bg-[#dfedf1] text-[#077c8c]"
                : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-700"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Avatar className="h-11 w-11 rounded-xl border border-slate-200">
            <AvatarImage
              src={job?.company?.logo}
              alt={companyName}
              className="object-cover"
            />
            <AvatarFallback className="rounded-xl bg-[#dfedf1] text-sm font-bold text-[#077c8c]">
              {initial}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-slate-900">
              {companyName}
            </h2>
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{job?.location || "India"}</span>
            </p>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900">
            {job?.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {job?.description}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <Badge
            variant="secondary"
            className="rounded-md bg-[#dfedf1] px-2 py-0.5 text-xs font-medium text-[#077c8c] hover:bg-[#dfedf1]"
          >
            {job?.position} Positions
          </Badge>
          <Badge
            variant="secondary"
            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {job?.jobType}
          </Badge>
          <Badge
            variant="secondary"
            className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
          >
            {job?.salary} LPA
          </Badge>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
        <Button
          onClick={() => navigate(`/description/${job?._id}`)}
          variant="outline"
          className="flex-1 rounded-lg border-slate-200 text-slate-700 hover:border-[#077c8c]/40 hover:bg-[#dfedf1] hover:text-[#077c8c]"
        >
          Details
        </Button>
        <Button
          disabled={saving}
          onClick={handleToggleSave}
          className={`flex-1 rounded-lg ${
            saved
              ? "bg-slate-900 text-white hover:bg-slate-800"
              : "bg-[#077c8c] text-white hover:bg-[#066673]"
          }`}
        >
          {saved ? "Saved" : "Save"}
        </Button>
      </div>
    </article>
  );
};

export default Job1;
