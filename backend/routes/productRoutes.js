const express = require("express");
const router = express.Router();

const {
    addProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const upload = require("../middleware/upload");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// Add Product - Admin only
router.post("/", protect, adminOnly, upload.single("image"), addProduct);

// Get All Products - Everyone
router.get("/", getProducts);

// Get Product Details - Everyone
router.get("/:id", getProductById);

// Update Product - Admin only
router.put("/:id", protect, adminOnly, upload.single("image"), updateProduct);

// Delete Product - Admin only
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;