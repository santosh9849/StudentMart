const mongoose = require("mongoose");

const contactInfoSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            default: "StudentMart"
        },
        email: {
            type: String,
            trim: true,
            default: ""
        },
        phone: {
            type: String,
            trim: true,
            default: ""
        },
        whatsapp: {
            type: String,
            trim: true,
            default: ""
        },
        address: {
            type: String,
            trim: true,
            default: ""
        },
        supportHours: {
            type: String,
            trim: true,
            default: "Mon - Sat, 9:00 AM - 6:00 PM"
        },
        facebook: {
            type: String,
            trim: true,
            default: ""
        },
        instagram: {
            type: String,
            trim: true,
            default: ""
        },
        linkedin: {
            type: String,
            trim: true,
            default: ""
        },
        twitter: {
            type: String,
            trim: true,
            default: ""
        },
        website: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("ContactInfo", contactInfoSchema);