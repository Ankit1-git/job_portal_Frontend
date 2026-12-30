import React, { useEffect, useState } from "react";
import ApplicantsTable from "./ApplicantsTable";
import axios from "axios";
import { Link, useParams } from "@/lib/navigation";
import { useDispatch, useSelector } from "react-redux";
import { setAllApplicants } from "@/redux/applicationSlice";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const statusTabs = ["all", "pending", "accepted", "rejected"];

const Applicants = () => {
  const params = useParams();
  const dispatch = useDispatch();
  const { applicants } = useSelector((store) => store.application);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!params?.id) return;
    const fetchAllApplicants = async () => {
      try {
        const res = await axios.get(
          `${APPLICATION_API_ENDPOINT}/${params.id}/applicants`,
          { withCredentials: true }
        );
        if (res.data.success) {
          dispatch(setAllApplicants(res.data.job));
        }
      } catch (error) {
        toast.error(
          error?.response?.data?.message || "Failed to load applicants."
        );
      }
    };
    fetchAllApplicants();
  }, [params?.id, dispatch]);

  const allApplications = applicants?.applications || [];
  const counts = {
    all: allApplications.length,
    pending: allApplications.filter((a) => (a.status || "pending") === "pending").length,
    accepted: allApplications.filter((a) => a.status === "accepted").length,
    rejected: allApplications.filter((a) => a.status === "rejected").length,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/admin/jobs"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-[#077c8c]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Posted Jobs
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Applicants{" "}
            <span className="text-[#077c8c]">({counts.all})</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {applicants?.title
              ? `Candidates who applied for ${applicants.title}`
              : "Review applied candidates, download CVs, and update status."}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statusTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                statusFilter === tab
                  ? "border-[#077c8c] bg-[#dfedf1] text-[#077c8c] shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#077c8c]/40"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider opacity-75">
                {tab}
              </p>
              <p className="mt-1 text-2xl font-bold">{counts[tab]}</p>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm">
          <ApplicantsTable statusFilter={statusFilter} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Applicants;
