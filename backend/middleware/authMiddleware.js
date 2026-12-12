const jwt = require("jsonwebtoken");

const getJwtSecret = () => process.env.JWT_SECRET || "studentmart_secret_key";

const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized. No token provided."
            });
        }

        const actualToken = authHeader.split(" ")[1];
        const decoded = jwt.verify(actualToken, getJwtSecret());

        req.user = {
            id: decoded.id,
            _id: decoded.id,
            role: decoded.role || "customer"
        };

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = protect;