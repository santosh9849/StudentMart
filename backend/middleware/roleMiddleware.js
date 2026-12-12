const User = require("../models/User");

const customerOnly = async (req, res, next) => {
    try {
        const userId =
            typeof req.user === "string"
                ? req.user
                : req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                message: "Not authorized. No token provided."
            });
        }

        const user = await User.findById(userId).select("role");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        if (String(user.role || "").trim().toLowerCase() === "admin") {
            return res.status(403).json({
                message: "Access denied. Admin accounts cannot access customer cart or orders."
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({
            message: "Role authorization failed"
        });
    }
};

module.exports = { customerOnly };