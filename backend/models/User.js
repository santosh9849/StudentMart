const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"]
        },
        phone: {
            type: String,
            default: ""
        },
        age: {
            type: Number,
            default: null
        },
        address: {
            type: String,
            default: ""
        },
        location: {
            addressLine: {
                type: String,
                trim: true,
                default: ""
            },
            city: {
                type: String,
                trim: true,
                default: ""
            },
            state: {
                type: String,
                trim: true,
                default: ""
            },
            pincode: {
                type: String,
                trim: true,
                default: ""
            },
            landmark: {
                type: String,
                trim: true,
                default: ""
            },
            latitude: {
                type: Number,
                default: null
            },
            longitude: {
                type: Number,
                default: null
            }
        },
        role: {
            type: String,
            enum: ["customer", "admin"],
            default: "customer"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);