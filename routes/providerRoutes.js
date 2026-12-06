
const express = require("express");
const multer = require("multer");
const Provider = require("../models/Provider");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const upload = multer({
    dest: "uploads/"
});

router.post(
    "/apply",
    authMiddleware,
    upload.single("document"),
    async (req, res) => {
        try {
            const { serviceCategory, phone, address } = req.body;

            if (!serviceCategory || !phone || !address || !req.file) {
                return res.status(400).json({
                    message: "All fields and document are required"
                });
            }

            const existingProvider = await Provider.findOne({
                user: req.user.id
            });

            if (existingProvider) {
                return res.status(409).json({
                    message: "Application already submitted"
                });
            }

            const provider = await Provider.create({
                user: req.user.id,
                serviceCategory,
                phone,
                address,
                documents: [req.file.path],
                status: "Pending"
            });

            res.status(201).json({
                message: "Provider application submitted",
                provider
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

module.exports = router;
