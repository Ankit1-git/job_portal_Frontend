import React from "react";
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
import { FileText, MoreHorizontal } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setAllApplicants } from "@/redux/applicationSlice";
import { toast } from "sonner";
import axios from "axios";
import { APPLICATION_API_ENDPOINT } from "@/utils/data";

const shortlistingStatus = ["Accepted", "Rejected"];

const ApplicantsTable = ({ statusFilter = "all" }) => {
  const { applicants } = useSelector((store) => store.application);
  const dispatch = useDispatch();

  const statusHandler = async (status, id) => {
    try {
      const res = await axios.post(
        `${APPLICATION_API_ENDPOINT}/status/${id}/update`,
        { status },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        const updatedApplications = (applicants?.applications || []).map(
          (app) =>
            app._id === id
              ? { ...app, status: status.toLowerCase() }
              : app
        );
        dispatch(
          setAllApplicants({
            ...applicants,
            applications: updatedApplications,
          })
        );
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update status."
      );
    }
  };

  const allApplications = applicants?.applications || [];
  const applications =
    statusFilter === "all"
      ? allApplications
      : allApplications.filter(
          (item) => (item?.status || "pending") === statusFilter
        );

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableCaption>A list of candidates who applied for this job</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Full Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Resume (CV)</TableHead>
            <TableHead>Applied Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={7}
                className="py-10 text-center text-sm text-slate-500"
              >
                No candidates have applied to this job yet.
              </TableCell>
            </TableRow>
          ) : (
            applications.map((item) => (
              <TableRow key={item._id}>
                <TableCell className="font-medium text-slate-900">
                  {item?.applicant?.fullname}
                </TableCell>
                <TableCell className="text-slate-600">
                  {item?.applicant?.email}
                </TableCell>
                <TableCell className="text-slate-600">
                  {item?.applicant?.phoneNumber}
                </TableCell>
                <TableCell>
                  {item?.applicant?.profile?.resume ? (
                    <a
                      className="inline-flex items-center gap-1.5 font-medium text-[#077c8c] hover:underline"
                      href={item.applicant.profile.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="max-w-[160px] truncate">
                        {item.applicant.profile.resumeOriginalName || "View CV"}
                      </span>
                    </a>
                  ) : (
                    <span className="text-slate-400">No CV</span>
                  )}
                </TableCell>
                <TableCell className="text-slate-600">
                  {item?.createdAt?.split("T")[0]}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={`capitalize ${
                      item?.status === "rejected"
                        ? "bg-rose-50 text-rose-700 hover:bg-rose-50"
                        : item?.status === "accepted"
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                        : "bg-[#dfedf1] text-[#077c8c] hover:bg-[#dfedf1]"
                    }`}
                  >
                    {item?.status || "pending"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Popover>
                    <PopoverTrigger className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                      <MoreHorizontal className="h-4 w-4" />
                    </PopoverTrigger>
                    <PopoverContent className="w-36 p-2" align="end">
                      {shortlistingStatus.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => statusHandler(status, item?._id)}
                          className={`flex w-full items-center rounded-lg px-3 py-1.5 text-left text-sm font-medium transition ${
                            status === "Accepted"
                              ? "text-emerald-700 hover:bg-emerald-50"
                              : "text-rose-700 hover:bg-rose-50"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </PopoverContent>
                  </Popover>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default ApplicantsTable;
