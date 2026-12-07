const express = require("express");
const Provider = require("../models/Provider");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const User = require("../models/User");

const router = express.Router();

// Get all customers
router.get(
    "/customers",
    authMiddleware,
    roleMiddleware("Admin"),
    async (req, res) => {
        try {
            const customers = await User.find({ role: "Customer" })
                .select("-password")
                .sort({ createdAt: -1 });

            res.status(200).json(customers);

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Get all providers
router.get(
    "/providers",
    authMiddleware,
    roleMiddleware("Admin"),
    async (req, res) => {
        try {
            const providers = await Provider.find().sort({
                createdAt: -1
            });

            res.status(200).json(providers);

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);
// Verify or reject provider
router.patch(
    "/providers/:id",
    authMiddleware,
    roleMiddleware("Admin"),
    async (req, res) => {
        try {
            const { status } = req.body;

            if (!["Verified", "Rejected"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid status"
                });
            }

            const provider = await Provider.findByIdAndUpdate(
                req.params.id,
                { status },
                { returnDocument: "after", runValidators: true }
            );

            if (!provider) {
                return res.status(404).json({
                    message: "Provider not found"
                });
            }

            res.status(200).json({
                message: `Provider ${status}`,
                provider
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Admin: Search and Filter Bookings
router.get(
    "/bookings",
    authMiddleware,
    roleMiddleware("Admin"),
    async (req, res) => {
        try {
            const { trackingNumber, status, category, area } = req.query;

            const allowedStatuses = [
                "Requested",
                "Accepted",
                "On the way",
                "In Progress",
                "Completed",
                "Cancelled"
            ];

            if (status && !allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid booking status"
                });
            }

            const filter = {};

            if (trackingNumber) {
                filter.trackingNumber = {
                    $regex: trackingNumber.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    $options: "i"
                };
            }

            if (status) {
                filter.status = status;
            }

            if (category) {
                filter.category = {
                    $regex: category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    $options: "i"
                };
            }

            if (area) {
                filter.address = {
                    $regex: area.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    $options: "i"
                };
            }

            const bookings = await Booking.find(filter)
                .populate("customer", "name email")
                .populate({
                    path: "provider",
                    populate: {
                        path: "user",
                        select: "name email"
                    }
                })
                .sort({ createdAt: -1 });

            res.status(200).json({
                totalResults: bookings.length,
                bookings
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Assign provider to booking
router.patch(
    "/bookings/:id/assign",
    authMiddleware,
    roleMiddleware("Admin"),
    async (req, res) => {
        try {
            const { providerId } = req.body;

            const provider = await Provider.findOne({
                _id: providerId,
                status: "Verified"
            });

            if (!provider) {
                return res.status(404).json({
                    message: "Verified provider not found"
                });
            }

            const booking = await Booking.findById(req.params.id);

            if (!booking) {
                return res.status(404).json({
                    message: "Booking not found"
                });
            }

            if (booking.status !== "Requested" || booking.provider) {
                return res.status(400).json({
                    message: "Booking cannot be assigned"
                });
            }

            booking.provider = provider._id;
            await booking.save();

            res.status(200).json({
                message: "Provider assigned successfully",
                booking
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// Admin Dashboard Statistics
router.get(
    "/dashboard",
    authMiddleware,
    roleMiddleware("Admin"),
    async (req, res) => {
        try {
            const totalBookings = await Booking.countDocuments();

            const requested = await Booking.countDocuments({ status: "Requested" });
            const accepted = await Booking.countDocuments({ status: "Accepted" });
            const onTheWay = await Booking.countDocuments({ status: "On the way" });
            const inProgress = await Booking.countDocuments({ status: "In Progress" });
            const completed = await Booking.countDocuments({ status: "Completed" });
            const cancelled = await Booking.countDocuments({ status: "Cancelled" });

            const categoryStats = await Booking.aggregate([
                {
                    $group: {
                        _id: "$category",
                        total: { $sum: 1 }
                    }
                }
            ]);

            const areaStats = await Booking.aggregate([
                {
                    $group: {
                        _id: "$address",
                        total: { $sum: 1 }
                    }
                }
            ]);

            const revenueResult = await Payment.aggregate([
                {
                    $match: { status: "Paid" }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: "$amount" }
                    }
                }
            ]);

            res.status(200).json({
                totalBookings,

                bookingsByStatus: {
                    requested,
                    accepted,
                    onTheWay,
                    inProgress,
                    completed,
                    cancelled
                },

                categoryStats,
                areaStats,

                totalRevenue: revenueResult[0]?.totalRevenue || 0
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

module.exports = router;