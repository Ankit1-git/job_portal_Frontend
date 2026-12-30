import React from "react";
import JobCards from "./JobCards";
import { useSelector } from "react-redux";
import { Link } from "@/lib/navigation";
import { ArrowRight, Briefcase } from "lucide-react";

const LatestJobs = () => {
  const allJobs = useSelector((state) => state.jobs?.allJobs || []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Latest &amp; Top{" "}
            <span className="text-[#077c8c]">Job Openings</span>
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 sm:text-base">
            Fresh opportunities posted recently by verified recruiters.
          </p>
        </div>
        <Link
          to="/Jobs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#077c8c] transition hover:text-[#077c8c]"
        >
          View all jobs
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {allJobs.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Briefcase className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            No jobs right now
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            There are no open positions at the moment. Check back soon.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {allJobs.slice(0, 6).map((job, idx) =>
            job?._id ? (
              <JobCards key={job._id} job={job} />
            ) : (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
              >
                Invalid job data
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
};

export default LatestJobs;
