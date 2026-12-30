import { Job } from "../models/job.model.js";
//Admin job posting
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
        status: false,
      });
    }
    if (Number(salary) <= 0 || Number.isNaN(Number(salary))) {
      return res.status(400).json({
        message: "Salary must be a positive number",
        status: false,
      });
    }
    if (Number(position) < 1 || Number.isNaN(Number(position))) {
      return res.status(400).json({
        message: "Open positions must be at least 1",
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
      salary: Number(salary),
      location: trimmedLocation,
      jobType: trimmedJobType,
      experienceLevel: experience,
      position: Number(position),
      company: companyId,
      created_by: userId,
    });
    res.status(201).json({
      message: "Job posted successfully.",
      job,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", status: false });
  }
};

//Users
export const getAllJobs = async (req, res) => {
  try {
    const keyword = String(req.query.keyword || "").trim();
    const location = String(req.query.location || "").trim();
    const jobType = String(req.query.jobType || "").trim();

    const query = {};
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { location: { $regex: keyword, $options: "i" } },
        { jobType: { $regex: keyword, $options: "i" } },
        { requirements: { $elemMatch: { $regex: keyword, $options: "i" } } },
      ];
    }
    if (location) {
      query.location = { $regex: location, $options: "i" };
    }
    if (jobType) {
      query.jobType = { $regex: jobType, $options: "i" };
    }

    const jobs = await Job.find(query)
      .populate({
        path: "company",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({ jobs, status: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", status: false });
  }
};

//Users
export const getJobById = async (req, res) => {
  try {
    const jobId = req.params.id;
    const job = await Job.findById(jobId).populate({
      path: "applications",
    });
    if (!job) {
      return res.status(404).json({ message: "Job not found", status: false });
    }
    return res.status(200).json({ job, status: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", status: false });
  }
};

//Admin job created

export const getAdminJobs = async (req, res) => {
  try {
    const adminId = req.id;
    const jobs = await Job.find({ created_by: adminId })
      .populate({ path: "company" })
      .sort({ createdAt: -1 });
    return res.status(200).json({ jobs, status: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", status: false });
  }
};

// Toggle job active / closed flag (no hard delete)
export const toggleJobStatus = async (req, res) => {
  try {
    const jobId = req.params.id;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found", status: false });
    }
    if (String(job.created_by) !== String(req.id)) {
      return res.status(403).json({ message: "Forbidden", status: false });
    }
    job.isActive = job.isActive === false ? true : false;
    await job.save();
    return res.status(200).json({
      message: job.isActive ? "Job reopened successfully." : "Job closed successfully.",
      job,
      status: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", status: false });
  }
};
