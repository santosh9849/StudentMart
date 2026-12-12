const express = require("express");
const router = express.Router();
const Wishlist = require("../models/Wishlist");
const protect = require("../middleware/authMiddleware");

const customerOnly = (req, res, next) => {
    if (req.user?.role === "admin") {
        return res.status(403).json({
            message: "Wishlist is available for customer accounts only."
        });
    }
    next();
};

// GET /api/wishlist - Fetch customer's saved products
router.get("/", protect, customerOnly, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user.id }).populate("products");
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user.id, products: [] });
        }
        const validProducts = (wishlist.products || []).filter(Boolean);
        res.status(200).json({ products: validProducts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/wishlist/toggle - Add or remove a product from wishlist
router.post("/toggle", protect, customerOnly, async (req, res) => {
    try {
        const { productId } = req.body || {};
        if (!productId) {
            return res.status(400).json({ message: "Product ID is required." });
        }

        let wishlist = await Wishlist.findOne({ user: req.user.id });
        if (!wishlist) {
            wishlist = await Wishlist.create({
                user: req.user.id,
                products: [productId]
            });
            const populated = await wishlist.populate("products");
            return res.status(200).json({
                message: "Added to Wishlist!",
                saved: true,
                products: populated.products
            });
        }

        const exists = wishlist.products.some(
            (id) => id.toString() === productId.toString()
        );

        if (exists) {
            wishlist.products = wishlist.products.filter(
                (id) => id.toString() !== productId.toString()
            );
        } else {
            wishlist.products.push(productId);
        }

        await wishlist.save();
        const populated = await wishlist.populate("products");

        res.status(200).json({
            message: exists ? "Removed from Wishlist." : "Added to Wishlist!",
            saved: !exists,
            products: (populated.products || []).filter(Boolean)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;