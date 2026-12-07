
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({

  paymentId: {
    type: String,
    unique: true,
    sparse: true
  },

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  method: {
    type: String,
    default: "Wallet"
  },

  paidAt: {
    type: Date
  },

  isFlaggedFraud: {
    type: Boolean,
    default: false
  },

  idempotencyKey: {
    type: String,
    required: true,
    unique: true
  },

  status: {
    type: String,
    enum: ["Paid", "Failed"],
    default: "Paid"
  }

}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);
