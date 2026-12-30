import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Badge } from "../ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Eye, MoreHorizontal, Power } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/navigation";
import { setAllAdminJobs } from "@/redux/jobSlice";
import { JOB_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { toast } from "sonner";

const AdminJobsTable = () => {
  const { allAdminJobs, searchJobByText } = useSelector((store) => store.job);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [filterJobs, setFilterJobs] = useState(allAdminJobs || []);

  useEffect(() => {
    const filteredJobs = (allAdminJobs || []).filter((job) => {
      if (!searchJobByText) return true;
      const q = searchJobByText.toLowerCase();
      return (
        job.title?.toLowerCase().includes(q) ||
        job?.company?.name?.toLowerCase().includes(q)
      );
    });
    setFilterJobs(filteredJobs);
  }, [allAdminJobs, searchJobByText]);

  const handleToggleStatus = async (jobId) => {
    try {
      const res = await axios.patch(
        `${JOB_API_ENDPOINT}/${jobId}/toggle-status`,
        {},
        { withCredentials: true }
      );
      if (res.data.status) {
        toast.success(res.data.message);
        const updated = (allAdminJobs || []).map((job) =>
          job._id === jobId ? { ...job, isActive: res.data.job.isActive } : job
        );
        dispatch(setAllAdminJobs(updated));
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update job status."
      );
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableCaption>Your posted jobs</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Company Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applicants</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filterJobs.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="py-10 text-center text-sm text-slate-500"
              >
                No jobs posted yet.
              </TableCell>
            </TableRow>
          ) : (
            filterJobs.map((job) => {
              const isActive = job.isActive !== false;
              return (
                <TableRow key={job._id || job.id}>
                  <TableCell className="font-medium text-slate-900">
                    {job?.company?.name}
                  </TableCell>
                  <TableCell className="text-slate-700">{job.title}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        isActive
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                          : "bg-rose-50 text-rose-700 hover:bg-rose-50"
                      }
                    >
                      {isActive ? "Active" : "Job Ended"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {job?.applications?.length || 0}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {job?.createdAt?.split("T")[0]}
                  </TableCell>
                  <TableCell className="text-right">
                    <Popover>
                      <PopoverTrigger className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                        <MoreHorizontal className="h-4 w-4" />
                      </PopoverTrigger>
                      <PopoverContent className="w-44 p-2" align="end">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/jobs/${job._id}/applicants`)
                          }
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-[#dfedf1] hover:text-[#077c8c]"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Applicants</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(job._id)}
                          className={`mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium ${
                            isActive
                              ? "text-rose-700 hover:bg-rose-50"
                              : "text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          <Power className="h-4 w-4" />
                          <span>{isActive ? "Close Job" : "Reopen Job"}</span>
                        </button>
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AdminJobsTable;
