import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";

  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (
      typeof payload !== "object" ||
      typeof payload.userId !== "string" ||
      !mongoose.isValidObjectId(payload.userId)
    ) {
      return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
    }

    req.userId = payload.userId;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "Your session has expired or is invalid. Please sign in again." });
    }

    return next(error);
  }
}

export default requireAuth;
