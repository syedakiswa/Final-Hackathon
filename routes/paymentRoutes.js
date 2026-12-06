
const express = require("express");
const mongoose = require("mongoose");
const Wallet = require("../models/Wallet");
const Payment = require("../models/Payment");
const Booking = require("../models/Booking");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/pay",
    authMiddleware,
    roleMiddleware("Customer"),
    async (req, res) => {
        const session = await mongoose.startSession();

        try {
            const { bookingId, amount } = req.body;
            const idempotencyKey = req.headers["idempotency-key"];

            if (!bookingId || !idempotencyKey || !Number.isFinite(amount) || amount <= 0) {
                return res.status(400).json({
                    message: "Booking ID, valid amount and idempotency key are required"
                });
            }

            let result;

            await session.withTransaction(async () => {
                const existingPayment = await Payment.findOne({
                    $or: [
                        { idempotencyKey },
                        { booking: bookingId }
                    ]
                }).session(session);

                if (existingPayment) {
                    result = {
                        duplicate: true,
                        payment: existingPayment
                    };
                    return;
                }

                const booking = await Booking.findOne({
                    _id: bookingId,
                    customer: req.user.id
                }).session(session);

                if (!booking) {
                    const error = new Error("Your booking was not found");
                    error.statusCode = 404;
                    throw error;
                }

                let wallet = await Wallet.findOne({
                    user: req.user.id
                }).session(session);

                if (!wallet) {
                    await Wallet.create([{
                        user: req.user.id,
                        balance: 5000
                    }], { session });
                }

                wallet = await Wallet.findOneAndUpdate(
                    {
                        user: req.user.id,
                        balance: { $gte: amount }
                    },
                    {
                        $inc: { balance: -amount }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!wallet) {
                    const error = new Error("Insufficient wallet balance");
                    error.statusCode = 400;
                    throw error;
                }

                const [payment] = await Payment.create([{
                    customer: req.user.id,
                    booking: booking._id,
                    amount,
                    idempotencyKey,
                    status: "Paid"
                }], { session });

                result = {
                    duplicate: false,
                    payment,
                    remainingBalance: wallet.balance
                };
            });

            if (result.duplicate) {
                return res.status(200).json({
                    message: "Payment already processed",
                    payment: result.payment
                });
            }

            res.status(201).json({
                message: "Payment successful",
                ...result
            });

        } catch (error) {
            res.status(error.statusCode || 500).json({
                message: error.message
            });
        } finally {
            await session.endSession();
        }
    }
);


router.get(
    "/:id/receipt",
    authMiddleware,
    roleMiddleware("Customer"),
    async (req, res) => {
        try {
            const payment = await Payment.findOne({
                _id: req.params.id,
                customer: req.user.id,
                status: "Paid"
            }).populate("booking", "trackingNumber serviceName category address");

            if (!payment) {
                return res.status(404).json({
                    message: "Payment receipt not found"
                });
            }

            res.json({
                receipt: {
                    receiptId: payment._id,
                    trackingNumber: payment.booking.trackingNumber,
                    service: payment.booking.serviceName,
                    category: payment.booking.category,
                    address: payment.booking.address,
                    amount: payment.amount,
                    paymentStatus: payment.status,
                    paymentDate: payment.createdAt
                }
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);


module.exports = router;
