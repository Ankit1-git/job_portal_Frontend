import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useNavigate } from "@/lib/navigation";
import { useDispatch, useSelector } from "react-redux";
import AdminJobsTable from "./AdminJobsTable";
import useGetAllAdminJobs from "@/hooks/useGetAllJAdminobs";
import { setSearchJobByText } from "@/redux/jobSlice";
import { JOB_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Users,
} from "lucide-react";

const AdminJobs = () => {
  useGetAllAdminJobs();
  const { allAdminJobs } = useSelector((store) => store.job);
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [stats, setStats] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setSearchJobByText(input));
  }, [input, dispatch]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${JOB_API_ENDPOINT}/stats`, {
          withCredentials: true,
        });
        if (res.data.success || res.data.status) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, [allAdminJobs?.length]);

  const statCards = stats
    ? [
        {
          label: "Total Jobs",
          value: stats.totalJobs,
          sub: `${stats.activeJobs} active · ${stats.closedJobs} closed`,
          icon: Briefcase,
          color: "bg-[#dfedf1] text-[#077c8c]",
        },
        {
          label: "Total Applicants",
          value: stats.totalApplicants,
          sub: `${stats.totalCompanies} registered companies`,
          icon: Users,
          color: "bg-sky-50 text-sky-600",
        },
        {
          label: "Pending Review",
          value: stats.pendingApplicants,
          sub: "Awaiting your decision",
          icon: Clock,
          color: "bg-amber-50 text-amber-600",
        },
        {
          label: "Accepted",
          value: stats.acceptedApplicants,
          sub: `${stats.rejectedApplicants} rejected`,
          icon: CheckCircle2,
          color: "bg-emerald-50 text-emerald-600",
        },
      ]
    : [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Posted Jobs
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track open roles and review applicants in one place.
            </p>
          </div>
          <Button
            onClick={() => navigate("/admin/jobs/create")}
            className="gap-2 rounded-xl bg-[#077c8c] text-white shadow-sm shadow-[#077c8c]/20 hover:bg-[#066673]"
          >
            <Plus className="h-4 w-4" />
            Post New Job
          </Button>
        </div>

        {stats && (
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-[#077c8c]/15 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {card.label}
                    </p>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm">
          <div className="relative mb-5 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="h-10 rounded-xl border-slate-200 pl-9 focus-visible:ring-[#077c8c]"
              placeholder="Filter by role or company..."
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          <AdminJobsTable />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminJobs;
