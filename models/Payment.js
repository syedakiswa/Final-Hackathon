
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true,
        unique: true
    },
    amount: {
        type: Number,
        required: true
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
