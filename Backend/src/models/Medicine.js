import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    batchNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number." },
    },
    minimumLevel: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: "Minimum level must be a whole number." },
    },
    expiryDate: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

medicineSchema.index({ userId: 1, expiryDate: 1 });

export default mongoose.model("Medicine", medicineSchema);
