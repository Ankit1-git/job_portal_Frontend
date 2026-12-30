import React, { useState } from "react";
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
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { setAllAppliedJobs } from "@/redux/jobSlice";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { toast } from "sonner";

const AppliedJob = () => {
  const { allAppliedJobs } = useSelector((store) => store.job);
  const dispatch = useDispatch();
  const [withdrawingId, setWithdrawingId] = useState(null);

  const handleWithdraw = async (applicationId) => {
    try {
      setWithdrawingId(applicationId);
      const res = await axios.delete(
        `${APPLICATION_API_ENDPOINT}/${applicationId}/withdraw`,
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        dispatch(
          setAllAppliedJobs(
            (allAppliedJobs || []).filter((app) => app._id !== applicationId)
          )
        );
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to withdraw application."
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableCaption>Your recent job applications</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Job Title</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!allAppliedJobs || allAppliedJobs.length <= 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center text-sm text-slate-500"
              >
                You have not applied to any jobs yet.
              </TableCell>
            </TableRow>
          ) : (
            allAppliedJobs.map((appliedJob) => (
              <TableRow key={appliedJob._id}>
                <TableCell className="text-slate-600">
                  {appliedJob?.createdAt?.split("T")[0]}
                </TableCell>
                <TableCell className="font-medium text-slate-900">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{appliedJob.job?.title}</span>
                    {appliedJob.job?.isActive === false && (
                      <Badge
                        variant="secondary"
                        className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-50"
                      >
                        Job Ended
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-slate-600">
                  {appliedJob.job?.company?.name}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={`capitalize ${
                      appliedJob?.status === "rejected"
                        ? "bg-rose-50 text-rose-700 hover:bg-rose-50"
                        : appliedJob?.status === "accepted"
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                        : "bg-[#dfedf1] text-[#077c8c] hover:bg-[#dfedf1]"
                    }`}
                  >
                    {appliedJob?.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {appliedJob?.status === "pending" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={withdrawingId === appliedJob._id}
                      onClick={() => handleWithdraw(appliedJob._id)}
                      className="rounded-lg border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    >
                      {withdrawingId === appliedJob._id
                        ? "Withdrawing..."
                        : "Withdraw"}
                    </Button>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AppliedJob;
