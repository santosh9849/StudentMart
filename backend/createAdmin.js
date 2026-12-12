const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
require("dotenv").config();

const User = require("./models/User");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const askQuestion = (question) =>
    new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));

async function createAdmin() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in backend/.env");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB.");

        const name = await askQuestion("Enter Admin Full Name: ");
        const emailInput = await askQuestion("Enter Admin Email: ");
        const password = await askQuestion("Enter Admin Password (min 8 chars): ");

        const email = emailInput.toLowerCase();

        if (!name || name.length < 2) {
            throw new Error("Admin name must be at least 2 characters.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error("Please enter a valid email address.");
        }

        if (!password || password.length < 8) {
            throw new Error("Password must be at least 8 characters.");
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new Error("An account with this email already exists.");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("\nAdmin account created successfully!");
        console.log(`Name: ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Role: ${admin.role}`);
    } catch (error) {
        console.error("\nError:", error.message);
    } finally {
        rl.close();
        await mongoose.disconnect();
        process.exit(0);
    }
}

createAdmin();