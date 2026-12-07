
const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema({
  availabilityId: {
    type: String,
    required: true,
    unique: true
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Provider",
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  slot: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model(
  "ProviderAvailability",
  availabilitySchema
);
