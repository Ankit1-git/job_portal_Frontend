import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const applyJob = async (req, res) => {
  try {
    const userId = req.id;
    const jobId = req.params.id;
    if (!jobId || !isValidObjectId(jobId)) {
      return res
        .status(400)
        .json({ message: "Invalid job id", success: false });
    }
    const user = await User.findById(userId).select(
      "fullname role profile.resume"
    );
    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found", success: false });
    }
    if (user.role !== "Student") {
      return res.status(403).json({
        message: "Only students can apply for jobs",
        success: false,
      });
    }
    if (!user.profile?.resume) {
      return res.status(400).json({
        message: "Please upload your CV (PDF) on your profile before applying",
        success: false,
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: userId,
    });
    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job",
        success: false,
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false });
    }
    if (job.isActive === false) {
      return res.status(400).json({
        message: "This job has ended and is no longer accepting applications",
        success: false,
      });
    }

    const newApplication = await Application.create({
      job: jobId,
      applicant: userId,
    });
    job.applications.push(newApplication._id);
    await job.save();

    // Notify recruiter of the new application
    await Notification.create({
      recipient: job.created_by,
      title: "New Application Received",
      message: `${user.fullname} applied for "${job.title}".`,
      type: "application_submitted",
      relatedJob: job._id,
    });

    return res
      .status(201)
      .json({ message: "Application submitted", success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const getAppliedJobs = async (req, res) => {
  try {
    const userId = req.id;
    const application = await Application.find({ applicant: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "job",
        options: { sort: { createdAt: -1 } },
        populate: { path: "company", options: { sort: { createdAt: -1 } } },
      });

    return res.status(200).json({ application, success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const getApplicants = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!isValidObjectId(jobId)) {
      return res
        .status(400)
        .json({ message: "Invalid job id", success: false });
    }
    const job = await Job.findById(jobId).populate({
      path: "applications",
      options: { sort: { createdAt: -1 } },
      populate: {
        path: "applicant",
        select: "-password -adharcard -pancard",
        options: { sort: { createdAt: -1 } },
      },
    });
    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false });
    }
    if (String(job.created_by) !== String(req.id)) {
      return res.status(403).json({ message: "Forbidden", success: false });
    }

    return res.status(200).json({ job, success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const applicationId = req.params.id;
    if (!isValidObjectId(applicationId)) {
      return res
        .status(400)
        .json({ message: "Invalid application id", success: false });
    }
    if (!status) {
      return res.status(400).json({
        message: "status is required",
        success: false,
      });
    }

    const normalizedStatus = String(status).trim().toLowerCase();
    const allowedStatuses = ["pending", "accepted", "rejected"];
    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        message: "Invalid status value",
        success: false,
      });
    }

    const application = await Application.findById(applicationId).populate("job");
    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
        success: false,
      });
    }
    if (
      !application.job ||
      String(application.job.created_by) !== String(req.id)
    ) {
      return res.status(403).json({
        message: "Forbidden",
        success: false,
      });
    }

    application.status = normalizedStatus;
    await application.save();

    // Notify student of status update
    await Notification.create({
      recipient: application.applicant,
      title: `Application ${normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}`,
      message: `Your application for "${application.job.title}" has been ${normalizedStatus}.`,
      type: "status_updated",
      relatedJob: application.job._id,
    });

    return res
      .status(200)
      .json({ message: "Application status updated", success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const withdrawApplication = async (req, res) => {
  try {
    const applicationId = req.params.id;
    if (!isValidObjectId(applicationId)) {
      return res
        .status(400)
        .json({ message: "Invalid application id", success: false });
    }
    const application = await Application.findById(applicationId);
    if (!application) {
      return res
        .status(404)
        .json({ message: "Application not found", success: false });
    }
    if (String(application.applicant) !== String(req.id)) {
      return res.status(403).json({ message: "Forbidden", success: false });
    }
    if (application.status !== "pending") {
      return res.status(400).json({
        message: "Only pending applications can be withdrawn",
        success: false,
      });
    }
    await Job.findByIdAndUpdate(application.job, {
      $pull: { applications: application._id },
    });
    await Application.findByIdAndDelete(application._id);
    return res.status(200).json({
      message: "Application withdrawn successfully",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};
