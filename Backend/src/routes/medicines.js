import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import Medicine from "../models/Medicine.js";

const router = Router();

const medicineSchema = z.object({
  name: z.string().trim().min(2, "Medicine name must be at least 2 characters").max(100),
  category: z.string().trim().min(1, "Enter a category").max(60),
  batchNumber: z.string().trim().min(1, "Enter a batch number").max(60),
  quantity: z.number().int("Quantity must be a whole number").min(0, "Quantity cannot be negative"),
  minimumLevel: z
    .number()
    .int("Minimum level must be a whole number")
    .min(0, "Minimum level cannot be negative"),
  expiryDate: z
    .string()
    .refine((value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Enter a valid expiry date"),
});

function validationMessage(result) {
  return result.error.issues[0]?.message || "Please check the submitted information.";
}

function validMedicineId(id) {
  return mongoose.isValidObjectId(id);
}

router.get("/", async (req, res, next) => {
  const search = z.string().trim().max(100).safeParse(req.query.search ?? "");

  if (!search.success) {
    return res.status(400).json({ message: "Search text must be 100 characters or fewer." });
  }

  try {
    const filter = { userId: req.userId };
    if (search.data) {
      const escapedSearch = search.data.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { category: { $regex: escapedSearch, $options: "i" } },
        { batchNumber: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const medicines = await Medicine.find(filter).sort({ expiryDate: 1, name: 1 });
    return res.json({ medicines });
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  const parsed = medicineSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: validationMessage(parsed) });
  }

  try {
    const medicine = await Medicine.create({
      ...parsed.data,
      expiryDate: new Date(`${parsed.data.expiryDate}T00:00:00.000Z`),
      userId: req.userId,
    });

    return res.status(201).json({ medicine });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  if (!validMedicineId(req.params.id)) {
    return res.status(400).json({ message: "Invalid medicine ID." });
  }

  const parsed = medicineSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: validationMessage(parsed) });
  }

  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { ...parsed.data, expiryDate: new Date(`${parsed.data.expiryDate}T00:00:00.000Z`) },
      { new: true, runValidators: true },
    );

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found." });
    }

    return res.json({ medicine });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  if (!validMedicineId(req.params.id)) {
    return res.status(400).json({ message: "Invalid medicine ID." });
  }

  try {
    const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, userId: req.userId });

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found." });
    }

    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

export default router;
