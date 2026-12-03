import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import medicineRoutes from "./routes/medicines.js";
import requireAuth from "./middleware/requireAuth.js";

const app = express();
const port = process.env.PORT || 5000;

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  throw new Error("Set MONGODB_URI and JWT_SECRET in Backend/.env before starting the server.");
}

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/medicines", requireAuth, medicineRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  const isInvalidRequest = error.status === 400;
  res.status(isInvalidRequest ? 400 : 500).json({
    message: isInvalidRequest ? "Invalid request body." : "An unexpected server error occurred.",
  });
});

try {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => {
    console.log(`ExpiryMed API listening on port ${port}`);
  });
} catch (error) {
  console.error("Could not connect to MongoDB:", error.message);
  process.exitCode = 1;
}
