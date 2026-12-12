const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const getJwtSecret = () => process.env.JWT_SECRET || "studentmart_secret_key";

function normalizeRole(rawRole) {
    const val = String(rawRole || "customer").trim().toLowerCase();
    if (val === "admin" || val === "administrator") return "admin";
    return "customer";
}

function buildAuthPayload(user) {
    const role = normalizeRole(user.role);
    const token = jwt.sign(
        { id: user._id, role },
        getJwtSecret(),
        { expiresIn: "7d" }
    );

    return {
        token,
        user: {
            _id: user._id,
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            age: user.age ?? null,
            address: user.address || "",
            location: user.location || {
                addressLine: "",
                city: "",
                state: "",
                pincode: "",
                landmark: "",
                latitude: null,
                longitude: null
            },
            role
        }
    };
}

// POST /api/users/register
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, phone, address, location, role, adminCode } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required."
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long."
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({
                message: "An account with this email already exists."
            });
        }

        const requestedRole = String(role || "customer").trim().toLowerCase();
        let assignedRole = "customer";

        if (requestedRole === "admin") {
            const expectedCode = process.env.ADMIN_REGISTER_CODE || "STUDENTMART_ADMIN_2026";
            if (!adminCode || String(adminCode).trim() !== expectedCode) {
                return res.status(403).json({
                    message: "Invalid Admin Access Code."
                });
            }
            assignedRole = "admin";
        } else if (requestedRole !== "customer" && requestedRole !== "client") {
            return res.status(400).json({
                message: "Invalid account role selected. Choose Customer or Admin."
            });
        }

        const hashedPassword = await bcrypt.hash(String(password), 10);

        const newUser = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone ? String(phone).trim() : "",
            address: address ? String(address).trim() : "",
            ...(location && typeof location === "object" ? { location } : {}),
            role: assignedRole
        });

        const payload = buildAuthPayload(newUser);
        res.status(201).json({
            message: `${assignedRole === "admin" ? "Admin" : "Customer"} account created successfully!`,
            ...payload
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            const firstMsg = Object.values(error.errors || {})[0]?.message;
            return res.status(400).json({ message: firstMsg || error.message });
        }
        if (error.code === 11000) {
            return res.status(400).json({ message: "An account with this email already exists." });
        }
        res.status(500).json({
            message: error.message || "Registration failed on server."
        });
    }
});

// POST /api/users/login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(401).json({
                message: "No account found with this email."
            });
        }

        const isMatch = await bcrypt.compare(String(password), user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Incorrect password."
            });
        }

        const payload = buildAuthPayload(user);
        res.status(200).json({
            message: "Login successful!",
            ...payload
        });
    } catch (error) {
        res.status(500).json({
            message: error.message || "Login failed on server."
        });
    }
});

// GET /api/users/profile
router.get("/profile", protect, async (req, res) => {
    try {
        const userId = typeof req.user === "string" ? req.user : (req.user?.id || req.user?._id);
        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        res.status(200).json({
            user: {
                ...user.toObject(),
                role: normalizeRole(user.role)
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/users/profile
router.put("/profile", protect, async (req, res) => {
    try {
        const userId = typeof req.user === "string" ? req.user : (req.user?.id || req.user?._id);
        const existingUser = await User.findById(userId);
        if (!existingUser) {
            return res.status(404).json({ message: "User not found." });
        }

        const { name, phone, age, address, location } = req.body || {};

        if (name !== undefined) existingUser.name = String(name).trim();
        if (phone !== undefined) existingUser.phone = String(phone).trim();
        if (age !== undefined) existingUser.age = age === "" ? null : Number(age);

        if (location && typeof location === "object") {
            const currentLoc = existingUser.location?.toObject
                ? existingUser.location.toObject()
                : (existingUser.location || {});

            const mergedLocation = {
                addressLine: location.addressLine !== undefined ? String(location.addressLine).trim() : (currentLoc.addressLine || ""),
                city: location.city !== undefined ? String(location.city).trim() : (currentLoc.city || ""),
                state: location.state !== undefined ? String(location.state).trim() : (currentLoc.state || ""),
                pincode: location.pincode !== undefined ? String(location.pincode).trim() : (currentLoc.pincode || ""),
                landmark: location.landmark !== undefined ? String(location.landmark).trim() : (currentLoc.landmark || ""),
                latitude: location.latitude !== undefined ? location.latitude : (currentLoc.latitude ?? null),
                longitude: location.longitude !== undefined ? location.longitude : (currentLoc.longitude ?? null)
            };

            existingUser.location = mergedLocation;

            const formatted = [
                mergedLocation.addressLine,
                mergedLocation.landmark,
                mergedLocation.city,
                mergedLocation.state,
                mergedLocation.pincode
            ]
                .filter(Boolean)
                .join(", ");

            existingUser.address = address !== undefined ? String(address).trim() : formatted;
        } else if (address !== undefined) {
            existingUser.address = String(address).trim();
        }

        await existingUser.save();

        const sanitized = existingUser.toObject();
        delete sanitized.password;

        res.status(200).json({
            message: "Profile updated successfully!",
            user: {
                ...sanitized,
                role: normalizeRole(sanitized.role)
            }
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            const firstMsg = Object.values(error.errors || {})[0]?.message;
            return res.status(400).json({ message: firstMsg || error.message });
        }
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/users/change-password
router.put("/change-password", protect, async (req, res) => {
    try {
        const userId = typeof req.user === "string" ? req.user : (req.user?.id || req.user?._id);
        const { currentPassword, newPassword } = req.body || {};

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Current password and new password are required."
            });
        }

        if (String(newPassword).length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters long."
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        const isMatch = await bcrypt.compare(String(currentPassword), user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(String(newPassword), 10);
        await user.save();

        res.status(200).json({
            message: "Password updated successfully!"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/users/admin-stats (Admin only)
router.get("/admin-stats", protect, adminOnly, async (req, res) => {
    try {
        const [totalUsers, totalCustomers, totalAdmins, totalProducts, totalOrders] =
            await Promise.all([
                User.countDocuments(),
                User.countDocuments({ role: { $ne: "admin" } }),
                User.countDocuments({ role: "admin" }),
                Product.countDocuments(),
                Order.countDocuments()
            ]);

        res.status(200).json({
            totalUsers,
            totalCustomers,
            totalAdmins,
            totalProducts,
            totalOrders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/users/all (Admin only)
router.get("/all", protect, adminOnly, async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;