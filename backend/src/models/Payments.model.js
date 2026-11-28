
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: [true, "Order is required"],
        },

        amount: {
            type: Number,
            required: [true, "Payment amount is required"],
            min: [0.01, "Payment amount must be greater than zero"],
        },

        paymentDate: {
            type: Date,
            default: Date.now,
        },

        paymentMethod: {
            type: String,
            enum: ["bank_transfer", "upi", "cash", "cheque", "other"],
            default: "bank_transfer",
        },

        referenceNumber: {
            type: String,
            trim: true,
            default: "",
        },

        notes: {
            type: String,
            trim: true,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
