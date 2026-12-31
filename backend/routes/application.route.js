import express from "express";

import authenticateToken, {
  requireRecruiter,
} from "../middleware/isAuthenticated.js";
import {
  applyJob,
  getApplicants,
  getAppliedJobs,
  updateStatus,
  withdrawApplication,
} from "../controllers/application.controller.js";

const router = express.Router();

router.route("/apply/:id").post(authenticateToken, applyJob);
router.route("/get").get(authenticateToken, getAppliedJobs);
router
  .route("/:id/applicants")
  .get(authenticateToken, requireRecruiter, getApplicants);
router
  .route("/status/:id/update")
  .post(authenticateToken, requireRecruiter, updateStatus);
router.route("/:id/withdraw").delete(authenticateToken, withdrawApplication);

export default router;
