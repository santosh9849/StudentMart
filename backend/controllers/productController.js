const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

// Upload image to Cloudinary
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "studentmart/products" },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );

        streamifier.createReadStream(buffer).pipe(stream);
    });
};

// Add Product
const addProduct = async (req, res) => {
    try {
        const { name, price, category, description } = req.body || {};

        if (!name || price === undefined || !category || !description) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a product image"
            });
        }

        const uploadedImage = await uploadToCloudinary(req.file.buffer);

        const product = await Product.create({
            name,
            price,
            category,
            description,
            image: uploadedImage.secure_url
        });

        return res.status(201).json({
            message: "Product added successfully",
            product
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Get All Products
const getProducts = async (req, res) => {
    try {
        const { search, category, sort } = req.query;
        const filter = {};

        if (search) {
            filter.name = { $regex: search, $options: "i" };
        }

        if (category && category !== "All") {
            filter.category = category;
        }

        const sortOption = {};

        if (sort === "low-to-high") sortOption.price = 1;
        if (sort === "high-to-low") sortOption.price = -1;

        const products = await Product.find(filter).sort(sortOption);

        return res.status(200).json({ products });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Get Product Details
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({ product });

    } catch (error) {
        return res.status(400).json({
            message: "Invalid product ID"
        });
    }
};

// Update Product
const updateProduct = async (req, res) => {
    try {
        const { name, price, category, description } = req.body;

        const updateData = {
            name,
            price,
            category,
            description
        };

        // Upload new image if selected
        if (req.file) {
            const uploadedImage = await uploadToCloudinary(req.file.buffer);
            updateData.image = uploadedImage.secure_url;
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};


// Delete Product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

module.exports = {
    addProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
};