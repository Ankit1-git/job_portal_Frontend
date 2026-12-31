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
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Eye, Loader2, MoreHorizontal, Pencil, Power, Trash2 } from "lucide-react";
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
  const [editJob, setEditJob] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    jobType: "",
    experience: "",
    position: "",
  });
  const [saving, setSaving] = useState(false);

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

  const openEditModal = (job) => {
    setEditJob(job);
    setEditForm({
      title: job.title || "",
      description: job.description || "",
      requirements: Array.isArray(job.requirements)
        ? job.requirements.join(", ")
        : job.requirements || "",
      salary: job.salary || "",
      location: job.location || "",
      jobType: job.jobType || "",
      experience: job.experienceLevel ?? "",
      position: job.position ?? 1,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editJob) return;
    try {
      setSaving(true);
      const res = await axios.put(
        `${JOB_API_ENDPOINT}/${editJob._id}`,
        editForm,
        { withCredentials: true }
      );
      if (res.data.success || res.data.status) {
        toast.success(res.data.message);
        const updated = (allAdminJobs || []).map((j) =>
          j._id === editJob._id ? res.data.job : j
        );
        dispatch(setAllAdminJobs(updated));
        setEditJob(null);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update job.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (jobId) => {
    try {
      const res = await axios.patch(
        `${JOB_API_ENDPOINT}/${jobId}/toggle-status`,
        {},
        { withCredentials: true }
      );
      if (res.data.success || res.data.status) {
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

  const handleDeleteJob = async (jobId, title) => {
    const confirmed = window.confirm(
      `Delete "${title}" and all associated applications? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const res = await axios.delete(`${JOB_API_ENDPOINT}/${jobId}`, {
        withCredentials: true,
      });
      if (res.data.success || res.data.status) {
        toast.success(res.data.message);
        dispatch(
          setAllAdminJobs((allAdminJobs || []).filter((j) => j._id !== jobId))
        );
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete job.");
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
                          onClick={() => openEditModal(job)}
                          className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                          <span>Edit Job</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(job._id)}
                          className={`mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium ${
                            isActive
                              ? "text-amber-700 hover:bg-amber-50"
                              : "text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          <Power className="h-4 w-4" />
                          <span>{isActive ? "Close Job" : "Reopen Job"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job._id, job.title)}
                          className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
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

      <Dialog open={Boolean(editJob)} onOpenChange={(o) => !o && setEditJob(null)}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit Job</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                rows={3}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-[#077c8c] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="edit-requirements">Requirements (comma separated)</Label>
              <Input
                id="edit-requirements"
                value={editForm.requirements}
                onChange={(e) =>
                  setEditForm({ ...editForm, requirements: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-location">Location</Label>
              <Input
                id="edit-location"
                value={editForm.location}
                onChange={(e) =>
                  setEditForm({ ...editForm, location: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-jobType">Job Type</Label>
              <Input
                id="edit-jobType"
                value={editForm.jobType}
                onChange={(e) =>
                  setEditForm({ ...editForm, jobType: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-salary">Salary (LPA)</Label>
              <Input
                id="edit-salary"
                type="number"
                value={editForm.salary}
                onChange={(e) =>
                  setEditForm({ ...editForm, salary: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-experience">Experience (Years)</Label>
              <Input
                id="edit-experience"
                type="number"
                value={editForm.experience}
                onChange={(e) =>
                  setEditForm({ ...editForm, experience: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-position">Open Positions</Label>
              <Input
                id="edit-position"
                type="number"
                value={editForm.position}
                onChange={(e) =>
                  setEditForm({ ...editForm, position: e.target.value })
                }
              />
            </div>
            <DialogFooter className="sm:col-span-2 mt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditJob(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#077c8c] text-white hover:bg-[#066673]"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminJobsTable;
