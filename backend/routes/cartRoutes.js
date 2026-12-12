const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");
const { customerOnly } = require("../middleware/roleMiddleware");

// Get user's cart (Customer only)
router.get("/", protect, customerOnly, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user })
            .populate("items.product");

        if (!cart) {
            return res.json({ items: [] });
        }

        const validItems = cart.items.filter((item) => item.product !== null);
        if (validItems.length !== cart.items.length) {
            cart.items = validItems;
            await cart.save();
        }

        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add product to cart (Customer only)
router.post("/add", protect, customerOnly, async (req, res) => {
    try {
        const { productId } = req.body;

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let cart = await Cart.findOne({ user: req.user });

        if (!cart) {
            cart = new Cart({
                user: req.user,
                items: []
            });
        }

        cart.items = cart.items.filter((item) => item.product !== null);

        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.items.push({
                product: productId,
                quantity: 1
            });
        }

        await cart.save();

        cart = await Cart.findById(cart._id)
            .populate("items.product");

        res.json({
            message: "Product added to cart",
            cart
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update product quantity (Customer only)
router.put("/update/:productId", protect, customerOnly, async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        const cart = await Cart.findOne({ user: req.user });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const item = cart.items.find(
            (item) => item.product && item.product.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        item.quantity = quantity;
        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.product");

        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Remove product from cart (Customer only)
router.delete("/remove/:productId", protect, customerOnly, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        cart.items = cart.items.filter(
            (item) => item.product && item.product.toString() !== req.params.productId
        );

        await cart.save();

        const updatedCart = await Cart.findById(cart._id)
            .populate("items.product");

        res.json({
            message: "Product removed from cart",
            cart: updatedCart
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;