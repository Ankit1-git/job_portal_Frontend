import jwt from "jsonwebtoken";

const authenticateToken = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res
        .status(401)
        .json({ message: "No token provided", success: false });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return res
        .status(401)
        .json({ message: "Invalid token", success: false });
    }
    req.id = decoded.userId;
    req.role = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token", success: false });
  }
};

export const requireRecruiter = (req, res, next) => {
  if (req.role !== "Recruiter") {
    return res.status(403).json({
      message: "Access denied. Recruiter account required.",
      success: false,
    });
  }
  next();
};

export default authenticateToken;
