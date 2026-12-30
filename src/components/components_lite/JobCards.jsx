import React from "react";
import { Badge } from "../ui/badge";
import { useNavigate } from "@/lib/navigation";
import { MapPin, ArrowUpRight } from "lucide-react";

const JobCards = ({ job }) => {
  const navigate = useNavigate();
  const companyName = job?.company?.name || job?.name || "Company";
  const initial = companyName.charAt(0).toUpperCase();

  return (
    <article
      onClick={() => navigate(`/description/${job._id}`)}
      className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#077c8c]/50 hover:shadow-lg hover:shadow-[#dfedf1]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-[#077c8c]">
              {job?.company?.logo ? (
                <img
                  src={job.company.logo}
                  alt={companyName}
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                initial
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {companyName}
              </p>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{job.location || "India"}</span>
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition group-hover:bg-[#dfedf1] group-hover:text-[#077c8c]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <h3 className="mt-5 line-clamp-1 text-lg font-bold text-slate-900 group-hover:text-[#077c8c] transition-colors">
          {job.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {job.description}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        {job?.isActive === false && (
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
          {job.position} {job.position === 1 ? "Position" : "Positions"}
        </Badge>
        <Badge
          variant="secondary"
          className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
        >
          {job.salary} LPA
        </Badge>
        <Badge
          variant="secondary"
          className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          {job.jobType}
        </Badge>
      </div>
    </article>
  );
};

export default JobCards;
