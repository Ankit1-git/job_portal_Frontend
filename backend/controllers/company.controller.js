import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const registerCompany = async (req, res) => {
  try {
    const { companyName } = req.body;
    const trimmedName = String(companyName || "").trim();
    if (trimmedName.length < 2) {
      return res.status(400).json({
        message: "Company name must be at least 2 characters long",
        success: false,
      });
    }
    let company = await Company.findOne({ name: trimmedName });
    if (company) {
      return res.status(400).json({
        message: "Company already exists",
        success: false,
      });
    }
    company = await Company.create({
      name: trimmedName,
      userId: req.id,
    });
    return res.status(201).json({
      message: "Company registered successfully.",
      company,
      success: true,
    });
  } catch (error) {
    console.error(error);
    if (error?.code === 11000) {
      return res.status(400).json({
        message: "Company already exists",
        success: false,
      });
    }
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const getAllCompanies = async (req, res) => {
  try {
    const userId = req.id;
    const companies = await Company.find({ userId }).sort({ createdAt: -1 });
    return res.status(200).json({
      companies,
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const companyId = req.params.id;
    if (!isValidObjectId(companyId)) {
      return res
        .status(400)
        .json({ message: "Invalid company ID", success: false });
    }
    const company = await Company.findById(companyId);
    if (!company) {
      return res
        .status(404)
        .json({ message: "Company not found", success: false });
    }
    return res.status(200).json({ company, success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const companyId = req.params.id;
    if (!isValidObjectId(companyId)) {
      return res
        .status(400)
        .json({ message: "Invalid company ID", success: false });
    }
    const { name, description, website, location } = req.body;
    const file = req.file;
    const updateData = {};
    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        return res.status(400).json({
          message: "Company name must be at least 2 characters long",
          success: false,
        });
      }
      updateData.name = trimmedName;
    }
    if (description !== undefined) updateData.description = String(description).trim();
    if (website !== undefined) updateData.website = String(website).trim();
    if (location !== undefined) updateData.location = String(location).trim();
    if (file) {
      updateData.logo = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
    }

    const company = await Company.findOneAndUpdate(
      { _id: companyId, userId: req.id },
      updateData,
      { new: true }
    );
    if (!company) {
      return res
        .status(404)
        .json({ message: "Company not found or unauthorized", success: false });
    }
    return res
      .status(200)
      .json({ message: "Company updated", company, success: true });
  } catch (error) {
    console.error(error);
    if (error?.code === 11000) {
      return res.status(400).json({
        message: "A company with that name already exists",
        success: false,
      });
    }
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const companyId = req.params.id;
    if (!isValidObjectId(companyId)) {
      return res
        .status(400)
        .json({ message: "Invalid company ID", success: false });
    }
    const company = await Company.findById(companyId);
    if (!company) {
      return res
        .status(404)
        .json({ message: "Company not found", success: false });
    }
    if (String(company.userId) !== String(req.id)) {
      return res.status(403).json({ message: "Forbidden", success: false });
    }

    const linkedJobsCount = await Job.countDocuments({ company: companyId });
    if (linkedJobsCount > 0) {
      return res.status(400).json({
        message: `Cannot delete company with ${linkedJobsCount} posted job(s). Delete those jobs first.`,
        success: false,
      });
    }

    await Company.findByIdAndDelete(companyId);
    return res.status(200).json({
      message: "Company deleted successfully.",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};
