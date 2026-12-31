import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const sanitizeUser = (user) => ({
  _id: user._id,
  fullname: user.fullname,
  email: user.email,
  phoneNumber: user.phoneNumber,
  role: user.role,
  profile: user.profile,
  savedJobs: user.savedJobs || [],
});

export const register = async (req, res) => {
  try {
    const { fullname, email, phoneNumber, password, adharcard, pancard, role } =
      req.body;

    if (
      !fullname ||
      !email ||
      !phoneNumber ||
      !password ||
      !role ||
      !pancard ||
      !adharcard
    ) {
      return res.status(400).json({
        message: "Missing required fields",
        success: false,
      });
    }

    const emailNormalized = String(email).trim().toLowerCase();
    const fullnameTrimmed = String(fullname).trim();
    const phoneTrimmed = String(phoneNumber).trim();
    const panTrimmed = String(pancard).trim().toUpperCase();
    const adharTrimmed = String(adharcard).trim();

    if (fullnameTrimmed.length < 2 || !/^[a-zA-Z\s.]+$/.test(fullnameTrimmed)) {
      return res.status(400).json({
        message: "Please provide a valid full name",
        success: false,
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
        success: false,
      });
    }
    if (!/^\+?\d{10,13}$/.test(phoneTrimmed.replace(/\s+/g, ""))) {
      return res.status(400).json({
        message: "Please provide a valid phone number",
        success: false,
      });
    }
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panTrimmed)) {
      return res.status(400).json({
        message: "Please provide a valid PAN number",
        success: false,
      });
    }
    if (!/^\d{12}$/.test(adharTrimmed)) {
      return res.status(400).json({
        message: "Please provide a valid 12-digit Aadhaar number",
        success: false,
      });
    }
    if (!["Student", "Recruiter"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role selected",
        success: false,
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
        success: false,
      });
    }

    const user = await User.findOne({ email: emailNormalized });
    if (user) {
      return res.status(400).json({
        message: "Email already exists",
        success: false,
      });
    }

    const existingAdharcard = await User.findOne({ adharcard: adharTrimmed });
    if (existingAdharcard) {
      return res.status(400).json({
        message: "Adhar number already exists",
        success: false,
      });
    }

    const existingPancard = await User.findOne({ pancard: panTrimmed });
    if (existingPancard) {
      return res.status(400).json({
        message: "Pan number already exists",
        success: false,
      });
    }

    const file = req.file;
    if (!file) {
      return res.status(400).json({
        message: "Profile image is required",
        success: false,
      });
    }

    const profilePhotoUrl = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      fullname: fullnameTrimmed,
      email: emailNormalized,
      phoneNumber: phoneTrimmed,
      adharcard: adharTrimmed,
      pancard: panTrimmed,
      password: hashedPassword,
      role,
      profile: {
        profilePhoto: profilePhotoUrl,
      },
    });

    await newUser.save();

    return res.status(201).json({
      message: `Account created successfully for ${fullnameTrimmed}`,
      success: true,
    });
  } catch (error) {
    console.error(error);
    if (error?.code === 11000) {
      return res.status(400).json({
        message: "An account with those unique details already exists",
        success: false,
      });
    }
    return res.status(500).json({
      message: "Server Error registering user",
      success: false,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Missing required fields",
        success: false,
      });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    if (user.role !== role) {
      return res.status(403).json({
        message: "You don't have the necessary role to access this resource",
        success: false,
      });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res
      .status(200)
      .cookie("token", token, {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "Strict",
        secure: process.env.NODE_ENV === "production",
      })
      .json({
        message: `Welcome back ${user.fullname}`,
        user: sanitizeUser(user),
        success: true,
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error login failed",
      success: false,
    });
  }
};

export const logout = async (req, res) => {
  try {
    return res
      .status(200)
      .cookie("token", "", {
        maxAge: 0,
        httpOnly: true,
        sameSite: "Strict",
        secure: process.env.NODE_ENV === "production",
      })
      .json({
        message: "Logged out successfully",
        success: true,
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error logging out",
      success: false,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { fullname, email, phoneNumber, bio, skills } = req.body;
    const files = req.files || {};
    const resumeFile = files.file?.[0] || req.file || null;
    const photoFile = files.profilePhoto?.[0] || null;

    const user = await User.findById(req.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (fullname !== undefined) {
      const fullnameTrimmed = String(fullname).trim();
      if (fullnameTrimmed.length < 2 || !/^[a-zA-Z\s.]+$/.test(fullnameTrimmed)) {
        return res.status(400).json({
          message: "Please provide a valid full name",
          success: false,
        });
      }
      user.fullname = fullnameTrimmed;
    }

    if (email !== undefined) {
      const emailNormalized = String(email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized)) {
        return res.status(400).json({
          message: "Please provide a valid email address",
          success: false,
        });
      }
      if (emailNormalized !== user.email) {
        const existingEmail = await User.findOne({
          email: emailNormalized,
          _id: { $ne: user._id },
        });
        if (existingEmail) {
          return res.status(400).json({
            message: "Email is already in use by another account",
            success: false,
          });
        }
        user.email = emailNormalized;
      }
    }

    if (phoneNumber !== undefined) {
      const phoneTrimmed = String(phoneNumber).trim();
      if (!/^\+?\d{10,13}$/.test(phoneTrimmed.replace(/\s+/g, ""))) {
        return res.status(400).json({
          message: "Please provide a valid phone number",
          success: false,
        });
      }
      if (phoneTrimmed !== user.phoneNumber) {
        const existingPhone = await User.findOne({
          phoneNumber: phoneTrimmed,
          _id: { $ne: user._id },
        });
        if (existingPhone) {
          return res.status(400).json({
            message: "Phone number is already in use by another account",
            success: false,
          });
        }
        user.phoneNumber = phoneTrimmed;
      }
    }

    if (bio !== undefined) {
      user.profile.bio = String(bio).trim();
    }

    if (skills !== undefined) {
      user.profile.skills = String(skills)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (resumeFile) {
      if (resumeFile.mimetype !== "application/pdf") {
        return res.status(400).json({
          message: "Only PDF files are allowed for resume upload",
          success: false,
        });
      }
      user.profile.resume = `${req.protocol}://${req.get("host")}/uploads/${resumeFile.filename}`;
      user.profile.resumeOriginalName = resumeFile.originalname;
    }

    if (photoFile) {
      const allowedImageTypes = new Set([
        "image/jpeg",
        "image/png",
        "image/webp",
      ]);
      if (!allowedImageTypes.has(photoFile.mimetype)) {
        return res.status(400).json({
          message: "Only JPG, PNG, or WEBP images are allowed for profile photo",
          success: false,
        });
      }
      user.profile.profilePhoto = `${req.protocol}://${req.get("host")}/uploads/${photoFile.filename}`;
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user: sanitizeUser(user),
      success: true,
    });
  } catch (error) {
    console.error(error);
    if (error?.code === 11000) {
      return res.status(400).json({
        message: "Email or phone number is already in use",
        success: false,
      });
    }
    return res.status(500).json({
      message: "Server Error updating profile",
      success: false,
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
        success: false,
      });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
        success: false,
      });
    }

    const user = await User.findById(req.id);
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect",
        success: false,
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({
      message: "Password updated successfully",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error changing password",
      success: false,
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const emailNormalized = String(req.body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
        success: false,
      });
    }

    const user = await User.findOne({ email: emailNormalized });
    if (!user) {
      // Return generic success to avoid leaking account existence
      return res.status(200).json({
        message:
          "If an account exists with that email, a password reset token has been generated.",
        success: true,
      });
    }

    const rawToken = crypto.randomBytes(20).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save();

    const responsePayload = {
      message:
        "If an account exists with that email, a password reset token has been generated.",
      success: true,
    };

    // Since no SMTP server is configured, expose token in non-production for testing
    if (process.env.NODE_ENV !== "production") {
      responsePayload.resetToken = rawToken;
    }

    return res.status(200).json(responsePayload);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error processing password reset request",
      success: false,
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({
        message: "Reset token and new password are required",
        success: false,
      });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
        success: false,
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(String(token).trim())
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset token",
        success: false,
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({
      message: "Password has been reset successfully. You can now log in.",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server Error resetting password",
      success: false,
    });
  }
};

export const toggleSavedJob = async (req, res) => {
  try {
    const userId = req.id;
    const jobId = req.params.jobId;
    if (!isValidObjectId(jobId)) {
      return res.status(400).json({ message: "Invalid job ID", success: false });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }
    const alreadySaved = (user.savedJobs || []).some(
      (id) => String(id) === String(jobId)
    );
    if (alreadySaved) {
      user.savedJobs = user.savedJobs.filter(
        (id) => String(id) !== String(jobId)
      );
    } else {
      user.savedJobs = [...(user.savedJobs || []), jobId];
    }
    await user.save();
    return res.status(200).json({
      message: alreadySaved ? "Removed from saved jobs" : "Job saved successfully",
      saved: !alreadySaved,
      savedJobs: user.savedJobs,
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

export const getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.id).populate({
      path: "savedJobs",
      populate: { path: "company" },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }
    return res.status(200).json({
      savedJobs: user.savedJobs || [],
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.id })
      .sort({ createdAt: -1 })
      .limit(30);
    const unreadCount = notifications.filter((n) => !n.read).length;
    return res.status(200).json({
      notifications,
      unreadCount,
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ message: "Invalid notification ID", success: false });
    }
    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: req.id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res
        .status(404)
        .json({ message: "Notification not found", success: false });
    }
    return res.status(200).json({ notification, success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.id, read: false },
      { read: true }
    );
    return res.status(200).json({
      message: "All notifications marked as read",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};
