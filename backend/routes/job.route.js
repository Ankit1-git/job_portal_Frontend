import express from "express";

import authenticateToken, {
  requireRecruiter,
} from "../middleware/isAuthenticated.js";
import {
  getAdminJobs,
  getAllJobs,
  getJobById,
  postJob,
  toggleJobStatus,
} from "../controllers/job.controller.js";

const router = express.Router();

router.route("/post").post(authenticateToken, requireRecruiter, postJob);
router.route("/get").get(getAllJobs);
router
  .route("/getadminjobs")
  .get(authenticateToken, requireRecruiter, getAdminJobs);
router.route("/get/:id").get(getJobById);
router
  .route("/:id/toggle-status")
  .patch(authenticateToken, requireRecruiter, toggleJobStatus);
export default router;
