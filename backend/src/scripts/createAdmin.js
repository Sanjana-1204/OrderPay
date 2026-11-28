import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.config.js";
import User from "../models/User.model.js";

const createAdmin = async () => {
    try {
        await connectDB();

        const existingUser = await User.findOne({
            email: process.env.ADMIN_EMAIL,
        });

        if (existingUser) {
            console.log("Admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            12
        );

        await User.create({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,
            role: "admin",
        });

        console.log("Admin account created successfully.");
    } catch (error) {
        console.error("Error creating admin:", error.message);
    } finally {
        await mongoose.connection.close();
    }
};

createAdmin();