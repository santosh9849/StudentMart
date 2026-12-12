const express = require("express");
const router = express.Router();

const Offer = require("../models/Offer");
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// GET all active offers (Public - customers & visitors can see all offers)
router.get("/", async (req, res) => {
    try {
        const offers = await Offer.find({ isActive: true })
            .populate("product")
            .sort({ createdAt: -1 });

        // Filter out offers whose linked product was deleted
        const validOffers = offers.filter((offer) => offer.product);

        res.status(200).json({ offers: validOffers });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST create a new offer (Admin only)
router.post("/", protect, adminOnly, async (req, res) => {
    try {
        const {
            title,
            description,
            discountPercent,
            couponCode,
            productId,
            validUntil
        } = req.body || {};

        if (!title || !description || !discountPercent || !productId) {
            return res.status(400).json({
                message: "Title, description, discount percentage, and product are required."
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Selected product not found." });
        }

        const offer = await Offer.create({
            title: title.trim(),
            description: description.trim(),
            discountPercent: Number(discountPercent),
            couponCode: couponCode ? couponCode.trim().toUpperCase() : "",
            product: product._id,
            validUntil: validUntil ? new Date(validUntil) : null
        });

        const populatedOffer = await Offer.findById(offer._id).populate("product");

        res.status(201).json({
            message: "Offer created successfully!",
            offer: populatedOffer
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE an offer (Admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
    try {
        const offer = await Offer.findByIdAndDelete(req.params.id);
        if (!offer) {
            return res.status(404).json({ message: "Offer not found." });
        }

        res.status(200).json({ message: "Offer deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;