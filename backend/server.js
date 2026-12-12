const express = require("express");
const cors = require("cors");
require("dotenv").config();
console.log("Cloudinary Name:", !!process.env.CLOUDINARY_CLOUD_NAME);
console.log("Cloudinary API Key:", !!process.env.CLOUDINARY_API_KEY);
console.log("Cloudinary Secret:", !!process.env.CLOUDINARY_API_SECRET);

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const contactRoutes = require("./routes/contactRoutes");
const offerRoutes = require("./routes/offerRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/users", userRoutes);
app.get("/api/users/test", (req, res) => {
    res.send("User routes are working");
});

app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/wishlist", require("./routes/wishlistRoutes"));

// Connect MongoDB
connectDB();

// Test route
app.get("/", (req, res) => {
    res.send("User Profile Management API Running");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});