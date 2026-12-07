
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

  bookingId: {
    type: String,
    unique: true,
    sparse: true
  },

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Provider",
    default: null
  },

  serviceId: {
    type: String,
    default: ""
  },

  serviceName: {
    type: String,
    required: true
  },

  category: {
    type: String,
    required: true
  },

  area: {
    type: String,
    default: ""
  },

  address: {
    type: String,
    required: true
  },

  trackingNumber: {
    type: String,
    unique: true,
    required: true
  },

  bookedAt: {
    type: Date
  },

  scheduledFor: {
    type: Date
  },

  quotedPrice: {
    type: Number,
    default: 0
  },

  channel: {
    type: String,
    default: "App"
  },

  sourceStatus: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    enum: [
      "Requested",
      "Accepted",
      "On the way",
      "In Progress",
      "Completed",
      "Cancelled"
    ],
    default: "Requested"
  },

  statusHistory: [{
    status: {
      type: String,
      required: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }]

}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
