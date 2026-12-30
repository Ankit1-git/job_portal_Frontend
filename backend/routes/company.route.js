import express from "express";

import authenticateToken, {
  requireRecruiter,
} from "../middleware/isAuthenticated.js";
import {
  getAllCompanies,
  getCompanyById,
  registerCompany,
  updateCompany,
} from "../controllers/company.controller.js";
import { singleUpload } from "../middleware/multer.js";

const router = express.Router();

router
  .route("/register")
  .post(authenticateToken, requireRecruiter, registerCompany);
router.route("/get").get(authenticateToken, requireRecruiter, getAllCompanies);
router.route("/get/:id").get(authenticateToken, getCompanyById);
router
  .route("/update/:id")
  .put(authenticateToken, requireRecruiter, singleUpload, updateCompany);

export default router;
