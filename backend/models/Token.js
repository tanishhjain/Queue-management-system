const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema(
  {
    queue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Queue",
      required: true,
    },
    tokenNumber: {
      type: Number,
      required: true,
    },
    personName: {
      type: String,
      required: [true, "Person name is required"],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    // waiting -> serving -> served, or waiting -> cancelled
    status: {
      type: String,
      enum: ["waiting", "serving", "served", "cancelled"],
      default: "waiting",
    },
    // Determines ordering within the "waiting" list. Lower = closer to the front.
    position: {
      type: Number,
      required: true,
    },
    calledAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

tokenSchema.index({ queue: 1, status: 1, position: 1 });

module.exports = mongoose.model("Token", tokenSchema);
