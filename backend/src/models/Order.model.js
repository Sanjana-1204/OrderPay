
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Client",
            required: [true, "Client is required"],
        },

        orderNumber: {
            type: String,
            required: [true, "Order number is required"],
            unique: true,
            trim: true,
        },

        orderDate: {
            type: Date,
            default: Date.now,
        },

        dueDate: {
            type: Date,
            default: null,
        },

        orderAmount: {
            type: Number,
            required: [true, "Total order amount is required"],
            min: [0, "Order amount cannot be negative"],
        },
        outstandingBalance: {
            type: Number,
            required: true,
            min: [0, "Outstanding balance cannot be negative"],
        },

        paymentStatus: {
            type: String,
            enum: ["unpaid", "partially_paid", "paid", "overdue"],
            default: "unpaid",
        },

        orderStatus: {
            type: String,
            enum: ["draft", "confirmed", "in_progress", "completed", "cancelled"],
            default: "confirmed",
        },

        description: {
            type: String,
            trim: true,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
