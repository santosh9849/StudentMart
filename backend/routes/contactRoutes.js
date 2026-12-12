const express = require("express");
const router = express.Router();

const ContactInfo = require("../models/ContactInfo");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// GET official contact & social links (Public - anyone can view)
router.get("/", async (req, res) => {
    try {
        const info = await ContactInfo.findOne().sort({ updatedAt: -1 });
        res.status(200).json({ contact: info || null });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT create or update contact & social links (Admin only)
router.put("/", protect, adminOnly, async (req, res) => {
    try {
        const {
            companyName,
            email,
            phone,
            whatsapp,
            address,
            supportHours,
            facebook,
            instagram,
            linkedin,
            twitter,
            website
        } = req.body || {};

        let info = await ContactInfo.findOne().sort({ updatedAt: -1 });

        if (!info) {
            info = await ContactInfo.create({
                companyName: companyName || "StudentMart",
                email: email || "",
                phone: phone || "",
                whatsapp: whatsapp || "",
                address: address || "",
                supportHours: supportHours || "Mon - Sat, 9:00 AM - 6:00 PM",
                facebook: facebook || "",
                instagram: instagram || "",
                linkedin: linkedin || "",
                twitter: twitter || "",
                website: website || ""
            });
        } else {
            info.companyName = companyName ?? info.companyName;
            info.email = email ?? info.email;
            info.phone = phone ?? info.phone;
            info.whatsapp = whatsapp ?? info.whatsapp;
            info.address = address ?? info.address;
            info.supportHours = supportHours ?? info.supportHours;
            info.facebook = facebook ?? info.facebook;
            info.instagram = instagram ?? info.instagram;
            info.linkedin = linkedin ?? info.linkedin;
            info.twitter = twitter ?? info.twitter;
            info.website = website ?? info.website;
            await info.save();
        }

        res.status(200).json({
            message: "Contact details updated successfully!",
            contact: info
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;