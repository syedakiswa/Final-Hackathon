
const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    serviceCategory: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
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
