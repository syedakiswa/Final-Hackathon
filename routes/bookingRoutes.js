
const express = require("express");
const Booking = require("../models/Booking");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const Provider = require("../models/Provider");
const Notification = require("../models/Notification");
const { getIO } = require("../socket");

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    roleMiddleware("Customer"),
    async (req, res) => {
        try {
            const { serviceName, category, address } = req.body;

            if (!serviceName || !category || !address) {
                return res.status(400).json({
                    message: "All fields are required"
                });
            }

            const lastBooking = await Booking.findOne().sort({
                createdAt: -1
            });

            const nextNumber = lastBooking
                ? Number(lastBooking.trackingNumber.split("-")[2]) + 1
                : 1;

            const trackingNumber =
                `SH-2026-${String(nextNumber).padStart(4, "0")}`;

            const booking = await Booking.create({
                customer: req.user.id,
                serviceName,
                category,
                address,
                trackingNumber,
                status: "Requested",
                statusHistory: [{
                    status: "Requested"
                }]
            });

            res.status(201).json({
                message: "Booking created successfully",
                booking
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);


router.patch(
    "/:id/status",
    authMiddleware,
    roleMiddleware("Provider"),
    async (req, res) => {
        try {
            const { status } = req.body;

            const allowedStatuses = [
                "Accepted",
                "On the way",
                "In Progress",
                "Completed"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid booking status"
                });
            }

            const provider = await Provider.findOne({
                user: req.user.id,
                status: "Verified"
            });

            if (!provider) {
                return res.status(403).json({
                    message: "Verified provider required"
                });
            }

            const booking = await Booking.findOne({
                _id: req.params.id,
                provider: provider._id
            });

            if (!booking) {
                return res.status(404).json({
                    message: "Booking not found or not assigned to you"
                });
            }

            const transitions = {
                Requested: ["Accepted"],
                Accepted: ["On the way"],
                "On the way": ["In Progress"],
                "In Progress": ["Completed"]
            };

            if (!transitions[booking.status]?.includes(status)) {
                return res.status(400).json({
                    message: "Invalid status transition"
                });
            }

            booking.status = status;

            booking.statusHistory.push({
                status: status,
                updatedAt: new Date()
            });

            await booking.save();

            const notification = await Notification.create({
    user: booking.customer,
    message: `Your booking status is now ${booking.status}`,
    booking: booking._id
});

getIO().to(
    booking.customer.toString()
).emit("newNotification", notification);
            res.status(200).json({
                message: "Booking status updated",
                booking
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);


module.exports = router;
