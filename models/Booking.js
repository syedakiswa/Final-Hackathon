
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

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

    serviceName: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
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
