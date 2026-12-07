
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  customerId: {
    type: String,
    sparse: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ""
  },
  area: {
    type: String,
    default: ""
  },
  city: {
    type: String,
    default: ""
  },
  gender: {
    type: String,
    default: ""
  },
  preferredLanguage: {
    type: String,
    default: ""
  },
  signupDate: {
    type: Date
  },
  role: {
    type: String,
    enum: ["Customer", "Provider", "Admin"],
    default: "Customer"
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
