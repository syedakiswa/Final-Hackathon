
const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema({
  providerId: {
    type: String,
    unique: true,
    sparse: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  providerName: {
    type: String,
    default: ""
  },

  serviceId: {
    type: String,
    default: ""
  },

  serviceCategory: {
    type: String,
    required: true
  },

  phone: {
    type: String,
    default: ""
  },

  address: {
    type: String,
    default: ""
  },

  areasServed: [{
    type: String
  }],

  ratingAvg: {
    type: Number,
    default: 0
  },

  yearsExperience: {
    type: Number,
    default: 0
  },

  verified: {
    type: Boolean,
    default: false
  },

  joinedDate: {
    type: Date
  },

  documents: [{
    type: String
  }],

  status: {
    type: String,
    enum: ["Pending", "Verified", "Rejected"],
    default: "Pending"
  }

}, { timestamps: true });

module.exports = mongoose.model("Provider", providerSchema);
