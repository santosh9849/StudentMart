const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const customerOnly = (req, res, next) => {
    if (req.user?.role === "admin") {
        return res.status(403).json({
            message: "Access denied. Customer account required for this action."
        });
    }
    next();
};

const ALLOWED_STATUSES = [
    "Pending",
    "Confirmed",
    "Packed",
    "Shipped",
    "Delivered",
    "Cancelled"
];

// POST /api/orders/place - Customer places order from cart
router.post("/place", protect, customerOnly, async (req, res) => {
    try {
        const { customerName, email, phone, deliveryAddress } = req.body || {};

        if (!customerName || !email || !phone || !deliveryAddress?.addressLine) {
            return res.status(400).json({
                message: "Please provide full name, email, phone, and delivery address."
            });
        }

        const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
        if (!cart || !cart.items || cart.items.length === 0) {
            return res.status(400).json({ message: "Your cart is empty." });
        }

        const validItems = cart.items.filter((item) => item.product);
        if (validItems.length === 0) {
            return res.status(400).json({ message: "No valid products found in cart." });
        }

        const orderItems = validItems.map((item) => ({
            product: item.product._id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.image || ""
        }));

        const totalAmount = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const orderNumber = `SM-${Date.now().toString().slice(-6)}-${Math.floor(
            100 + Math.random() * 900
        )}`;

        const order = await Order.create({
            user: req.user.id,
            orderNumber,
            customerName: customerName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            deliveryAddress,
            items: orderItems,
            totalAmount,
            status: "Pending"
        });

        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/orders/my-orders - Logged-in customer's orders
router.get("/my-orders", protect, customerOnly, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/orders/all - Admin views all customer orders
router.get("/all", protect, adminOnly, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email phone")
            .sort({ createdAt: -1 });
        res.status(200).json({ orders });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/orders/:id/status - Admin updates order status
router.put("/:id/status", protect, adminOnly, async (req, res) => {
    try {
        const { status } = req.body || {};

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(", ")}`
            });
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        order.status = status;
        await order.save();

        res.status(200).json({
            message: `Order status updated to ${status}.`,
            order
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/orders/:id - Track single order
router.get("/:id", protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        const isOwner = order.user.toString() === req.user.id;
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to view this order." });
        }

        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;