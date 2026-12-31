import mongoose from "mongoose";
import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { Application } from "../models/application.model.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Admin job posting
export const postJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      position,
      companyId,
    } = req.body;
    const userId = req.id;

    const trimmedTitle = String(title || "").trim();
    const trimmedDescription = String(description || "").trim();
    const trimmedRequirements = String(requirements || "").trim();
    const trimmedLocation = String(location || "").trim();
    const trimmedJobType = String(jobType || "").trim();

    if (
      !trimmedTitle ||
      !trimmedDescription ||
      !trimmedRequirements ||
      salary === undefined ||
      salary === "" ||
      !trimmedLocation ||
      !trimmedJobType ||
      experience === undefined ||
      experience === "" ||
      position === undefined ||
      position === "" ||
      !companyId
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
        status: false,
      });
    }
    if (!isValidObjectId(companyId)) {
      return res.status(400).json({
        message: "Invalid company ID",
        success: false,
        status: false,
      });
    }
    if (Number(salary) <= 0 || Number.isNaN(Number(salary))) {
      return res.status(400).json({
        message: "Salary must be a positive number",
        success: false,
        status: false,
      });
    }
    if (Number(position) < 1 || Number.isNaN(Number(position))) {
      return res.status(400).json({
        message: "Open positions must be at least 1",
        success: false,
        status: false,
      });
    }
    if (Number(experience) < 0 || Number.isNaN(Number(experience))) {
      return res.status(400).json({
        message: "Experience must be 0 or greater",
        success: false,
        status: false,
      });
    }

    // Verify recruiter owns the company
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({
        message: "Company not found",
        success: false,
        status: false,
      });
    }
    if (String(company.userId) !== String(userId)) {
      return res.status(403).json({
        message: "You can only post jobs for companies you own",
        success: false,
        status: false,
      });
    }

    const job = await Job.create({
      title: trimmedTitle,
      description: trimmedDescription,
      requirements: trimmedRequirements
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean),
      salary: String(Number(salary)),
      location: trimmedLocation,
      jobType: trimmedJobType,
      experienceLevel: Number(experience),
      position: Number(position),
      company: companyId,
      created_by: userId,
    });
    return res.status(201).json({
      message: "Job posted successfully.",
      job,
      success: true,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Public job listing with escaped regex search, pagination, and sorting
export const getAllJobs = async (req, res) => {
  try {
    const keyword = String(req.query.keyword || "").trim();
    const location = String(req.query.location || "").trim();
    const jobType = String(req.query.jobType || "").trim();
    const sort = String(req.query.sort || "newest").trim().toLowerCase();

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 12));

    const query = {};
    if (keyword) {
      const safeKeyword = escapeRegex(keyword);
      query.$or = [
        { title: { $regex: safeKeyword, $options: "i" } },
        { description: { $regex: safeKeyword, $options: "i" } },
        { location: { $regex: safeKeyword, $options: "i" } },
        { jobType: { $regex: safeKeyword, $options: "i" } },
        { requirements: { $elemMatch: { $regex: safeKeyword, $options: "i" } } },
      ];
    }
    if (location) {
      query.location = { $regex: escapeRegex(location), $options: "i" };
    }
    if (jobType) {
      query.jobType = { $regex: escapeRegex(jobType), $options: "i" };
    }

    let sortQuery = { createdAt: -1 };
    if (sort === "oldest") {
      sortQuery = { createdAt: 1 };
    }

    const total = await Job.countDocuments(query);

    let jobsQuery = Job.find(query)
      .populate({ path: "company" })
      .sort(sortQuery);

    if (hasPagination && sort !== "salary_high" && sort !== "salary_low") {
      jobsQuery = jobsQuery.skip((page - 1) * limit).limit(limit);
    }

    let jobs = await jobsQuery;

    // salary is stored as String in the schema, so sort numerically when requested
    if (sort === "salary_high" || sort === "salary_low") {
      jobs = [...jobs].sort((a, b) => {
        const diff = (Number(b.salary) || 0) - (Number(a.salary) || 0);
        return sort === "salary_high" ? diff : -diff;
      });
      if (hasPagination) {
        const start = (page - 1) * limit;
        jobs = jobs.slice(start, start + limit);
      }
    }

    return res.status(200).json({
      jobs,
      pagination: {
        total,
        page: hasPagination ? page : 1,
        limit: hasPagination ? limit : total || 1,
        totalPages: hasPagination ? Math.max(1, Math.ceil(total / limit)) : 1,
      },
      success: true,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Public job detail (now populates company + applications)
export const getJobById = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
        success: false,
        status: false,
      });
    }
    const job = await Job.findById(jobId)
      .populate({ path: "company" })
      .populate({ path: "applications" });
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found", success: false, status: false });
    }
    return res.status(200).json({ job, success: true, status: true });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Admin jobs created by logged-in recruiter
export const getAdminJobs = async (req, res) => {
  try {
    const adminId = req.id;
    const jobs = await Job.find({ created_by: adminId })
      .populate({ path: "company" })
      .sort({ createdAt: -1 });
    return res.status(200).json({ jobs, success: true, status: true });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Recruiter dashboard stats
export const getRecruiterStats = async (req, res) => {
  try {
    const adminId = req.id;
    const [jobs, totalCompanies] = await Promise.all([
      Job.find({ created_by: adminId }).select("_id isActive"),
      Company.countDocuments({ userId: adminId }),
    ]);

    const jobIds = jobs.map((j) => j._id);
    const activeJobs = jobs.filter((j) => j.isActive !== false).length;
    const closedJobs = jobs.length - activeJobs;

    const applications = jobIds.length
      ? await Application.find({ job: { $in: jobIds } }).select("status")
      : [];

    const pendingApplicants = applications.filter(
      (a) => a.status === "pending"
    ).length;
    const acceptedApplicants = applications.filter(
      (a) => a.status === "accepted"
    ).length;
    const rejectedApplicants = applications.filter(
      (a) => a.status === "rejected"
    ).length;

    return res.status(200).json({
      stats: {
        totalJobs: jobs.length,
        activeJobs,
        closedJobs,
        totalCompanies,
        totalApplicants: applications.length,
        pendingApplicants,
        acceptedApplicants,
        rejectedApplicants,
      },
      success: true,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Update an existing job owned by the recruiter
export const updateJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
        success: false,
        status: false,
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found", success: false, status: false });
    }
    if (String(job.created_by) !== String(req.id)) {
      return res
        .status(403)
        .json({ message: "Forbidden", success: false, status: false });
    }

    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      position,
    } = req.body;

    if (title !== undefined) {
      const val = String(title).trim();
      if (val.length < 2) {
        return res.status(400).json({
          message: "Title must be at least 2 characters",
          success: false,
          status: false,
        });
      }
      job.title = val;
    }
    if (description !== undefined) {
      const val = String(description).trim();
      if (val.length < 10) {
        return res.status(400).json({
          message: "Description must be at least 10 characters",
          success: false,
          status: false,
        });
      }
      job.description = val;
    }
    if (requirements !== undefined) {
      job.requirements = Array.isArray(requirements)
        ? requirements.map((r) => String(r).trim()).filter(Boolean)
        : String(requirements)
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean);
    }
    if (salary !== undefined) {
      if (Number(salary) <= 0 || Number.isNaN(Number(salary))) {
        return res.status(400).json({
          message: "Salary must be a positive number",
          success: false,
          status: false,
        });
      }
      job.salary = String(Number(salary));
    }
    if (location !== undefined) {
      const val = String(location).trim();
      if (!val) {
        return res.status(400).json({
          message: "Location is required",
          success: false,
          status: false,
        });
      }
      job.location = val;
    }
    if (jobType !== undefined) {
      const val = String(jobType).trim();
      if (!val) {
        return res.status(400).json({
          message: "Job type is required",
          success: false,
          status: false,
        });
      }
      job.jobType = val;
    }
    if (experience !== undefined) {
      if (Number(experience) < 0 || Number.isNaN(Number(experience))) {
        return res.status(400).json({
          message: "Experience must be 0 or greater",
          success: false,
          status: false,
        });
      }
      job.experienceLevel = Number(experience);
    }
    if (position !== undefined) {
      if (Number(position) < 1 || Number.isNaN(Number(position))) {
        return res.status(400).json({
          message: "Open positions must be at least 1",
          success: false,
          status: false,
        });
      }
      job.position = Number(position);
    }

    await job.save();
    await job.populate("company");

    return res.status(200).json({
      message: "Job updated successfully.",
      job,
      success: true,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Delete a job owned by the recruiter (and remove its applications)
export const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
        success: false,
        status: false,
      });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found", success: false, status: false });
    }
    if (String(job.created_by) !== String(req.id)) {
      return res
        .status(403)
        .json({ message: "Forbidden", success: false, status: false });
    }
    await Application.deleteMany({ job: job._id });
    await Job.findByIdAndDelete(job._id);

    return res.status(200).json({
      message: "Job deleted successfully.",
      success: true,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};

// Toggle job active / closed flag
export const toggleJobStatus = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
        success: false,
        status: false,
      });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found", success: false, status: false });
    }
    if (String(job.created_by) !== String(req.id)) {
      return res
        .status(403)
        .json({ message: "Forbidden", success: false, status: false });
    }
    job.isActive = job.isActive === false ? true : false;
    await job.save();
    return res.status(200).json({
      message: job.isActive
        ? "Job reopened successfully."
        : "Job closed successfully.",
      job,
      success: true,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Server Error", success: false, status: false });
  }
};
