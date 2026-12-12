const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Offer title is required"],
            trim: true
        },
        description: {
            type: String,
            required: [true, "Offer description is required"],
            trim: true
        },
        discountPercent: {
            type: Number,
            required: [true, "Discount percentage is required"],
            min: 1,
            max: 95
        },
        couponCode: {
            type: String,
            trim: true,
            uppercase: true,
            default: ""
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "Please select a product for this offer"]
        },
        validUntil: {
            type: Date,
            default: null
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Offer", offerSchema);