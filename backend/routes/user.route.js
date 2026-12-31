import express from "express";
import {
  changePassword,
  forgotPassword,
  getNotifications,
  getSavedJobs,
  login,
  logout,
  markAllNotificationsRead,
  markNotificationRead,
  register,
  resetPassword,
  toggleSavedJob,
  updateProfile,
} from "../controllers/user.controller.js";
import authenticateToken from "../middleware/isAuthenticated.js";
import { profileUpload, singleUpload } from "../middleware/multer.js";

const router = express.Router();

router.route("/register").post(singleUpload, register);
router.route("/login").post(login);
router.route("/logout").post(logout);
router
  .route("/profile/update")
  .post(authenticateToken, profileUpload, updateProfile);
router.route("/password/change").post(authenticateToken, changePassword);
router.route("/password/forgot").post(forgotPassword);
router.route("/password/reset").post(resetPassword);
router.route("/saved-jobs").get(authenticateToken, getSavedJobs);
router.route("/saved-jobs/:jobId").post(authenticateToken, toggleSavedJob);
router.route("/notifications").get(authenticateToken, getNotifications);
router
  .route("/notifications/read-all")
  .patch(authenticateToken, markAllNotificationsRead);
router
  .route("/notifications/:id/read")
  .patch(authenticateToken, markNotificationRead);

export default router;
