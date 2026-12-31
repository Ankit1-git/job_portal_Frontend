import express from "express";

import authenticateToken, {
  requireRecruiter,
} from "../middleware/isAuthenticated.js";
import {
  deleteJob,
  getAdminJobs,
  getAllJobs,
  getJobById,
  getRecruiterStats,
  postJob,
  toggleJobStatus,
  updateJob,
} from "../controllers/job.controller.js";

const router = express.Router();

router.route("/post").post(authenticateToken, requireRecruiter, postJob);
router.route("/get").get(getAllJobs);
router
  .route("/getadminjobs")
  .get(authenticateToken, requireRecruiter, getAdminJobs);
router
  .route("/stats")
  .get(authenticateToken, requireRecruiter, getRecruiterStats);
router.route("/get/:id").get(getJobById);
router.route("/:id").put(authenticateToken, requireRecruiter, updateJob);
router.route("/:id").delete(authenticateToken, requireRecruiter, deleteJob);
router
  .route("/:id/toggle-status")
  .patch(authenticateToken, requireRecruiter, toggleJobStatus);

export default router;
