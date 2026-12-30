import { Company } from "../models/company.model.js";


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
    return res.status(500).json({ message: "Server error", success: false });
  }
};

export const getAllCompanies = async (req, res) => {
  try {
    const userId = req.id; // loggedin user id
    const companies = await Company.find({ userId });
    if (!companies) {
      return res.status(404).json({ message: "No companies found" });
    }
    return res.status(200).json({
      companies,
      success: true,
    });
  } catch (error) {
    console.error(error);
  }
};

//get company by id
export const getCompanyById = async (req, res) => {
  try {
    const companyId = req.params.id;
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }
    return res.status(200).json({ company, success: true });
  } catch (error) {
    console.error(error);
  }
};

//update company details
export const updateCompany = async (req, res) => {
  try {
    const { name, description, website, location } = req.body;
    const file = req.file;
    const updateData = { name, description, website, location };
    if (file) {
      updateData.logo = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
    }

    const company = await Company.findOneAndUpdate(
      { _id: req.params.id, userId: req.id },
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
    return res.status(500).json({ message: "Server error", success: false });
  }
};
