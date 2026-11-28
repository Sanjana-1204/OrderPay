
import Payment from "../models/Payments.model.js";
import Order from "../models/Order.model.js";

// Record a payment
export const createPayment = async (req, res, next) => {
    try {
        const {
            order,
            amount,
            paymentDate,
            paymentMethod,
            referenceNumber,
            notes,
        } = req.body;

        // Check whether the order exists
        const existingOrder = await Order.findById(order);

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        // Validate payment amount
        if (typeof amount !== "number" || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Payment amount must be greater than zero",
            });
        }

        // Prevent payments greater than the outstanding balance
        if (amount > existingOrder.outstandingBalance) {
            return res.status(400).json({
                success: false,
                message: "Payment exceeds the outstanding balance",
            });
        }

        // Create the payment record
        const payment = await Payment.create({
            order,
            amount,
            paymentDate,
            paymentMethod,
            referenceNumber,
            notes,
        });

        try {
            // Update the order's outstanding balance
            existingOrder.outstandingBalance -= amount;

            // Update payment status
            existingOrder.paymentStatus =
                existingOrder.outstandingBalance === 0
                    ? "paid"
                    : "partially_paid";

            await existingOrder.save();
        } catch (error) {
            // Remove the payment record if the order update fails
            await Payment.findByIdAndDelete(payment._id);
            throw error;
        }

        res.status(201).json({
            success: true,
            message: "Payment recorded successfully",
            data: {
                payment,
                outstandingBalance: existingOrder.outstandingBalance,
                paymentStatus: existingOrder.paymentStatus,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Get all payments for a particular order
export const getPaymentsByOrder = async (req, res, next) => {
    try {
        const existingOrder = await Order.findById(req.params.orderId);

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        const payments = await Payment.find({
            order: req.params.orderId,
        }).sort({ paymentDate: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments,
        });
    } catch (error) {
        next(error);
    }
};

// Get all payment records
export const getAllPayments = async (req, res, next) => {
    try {
        const payments = await Payment.find()
            .populate({
                path: "order",
                select: "orderNumber orderAmount outstandingBalance",
                populate: {
                    path: "client",
                    select: "companyName",
                },
            })
            .sort({ paymentDate: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments,
        });
    } catch (error) {
        next(error);
    }
};
