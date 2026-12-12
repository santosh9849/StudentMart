const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

router.post("/register", async (req, res) => {
    try {
        const { name, email, password, phone, address, role, adminCode } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({
                message: "An account with this email already exists."
            });
        }

        const requestedRole = String(role || "customer").trim().toLowerCase();
        let assignedRole = "customer";

        if (requestedRole === "admin") {
            const expectedAdminCode = process.env.ADMIN_REGISTER_CODE || "STUDENTMART_ADMIN_2026";
            if (!adminCode || adminCode.trim() !== expectedAdminCode) {
                return res.status(403).json({
                    message: "Invalid Admin Access Code for creating an Admin account."
                });
            }
            assignedRole = "admin";
        } else if (requestedRole !== "customer" && requestedRole !== "client") {
            return res.status(400).json({
                message: "Invalid account role selected."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone ? phone.trim() : "",
            address: address ? address.trim() : "",
            role: assignedRole
        });

        const token = jwt.sign(
            { id: newUser._id, role: newUser.role },
            process.env.JWT_SECRET || "secretkey",
            { expiresIn: "7d" }
        );

        res.status(201).json({
            message: `${assignedRole === "admin" ? "Admin" : "Customer"} account created successfully!`,
            token,
            user: {
                _id: newUser._id,
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                address: newUser.address,
                location: newUser.location,
                role: newUser.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message || "Registration failed."
        });
    }
});

module.exports = router;