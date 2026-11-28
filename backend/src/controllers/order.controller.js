
import Order from "../models/Order.model.js";
import Client from "../models/Client.model.js";

// Create a new order
export const createOrder = async (req, res, next) => {
    try {
        const {
            client,
            orderNumber,
            orderDate,
            dueDate,
            orderAmount,
            orderStatus,
            description,
        } = req.body;

        // Check whether the client exists
        const existingClient = await Client.findById(client);

        if (!existingClient) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        // Validate order amount
        if (typeof orderAmount !== "number" || orderAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Order amount must be greater than zero",
            });
        }

        // Initially, the entire order amount is outstanding
        const order = await Order.create({
            client,
            orderNumber,
            orderDate,
            dueDate,
            orderAmount,
            outstandingBalance: orderAmount,
            paymentStatus: "unpaid",
            orderStatus,
            description,
        });

        res.status(201).json({
            success: true,
            message: "Order created successfully",
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// Get all orders
export const getAllOrders = async (req, res, next) => {
    try {
        const orders = await Order.find()
            .populate("client", "companyName companyEmail companyContactNumber")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};

// Get a single order by ID
export const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("client", "companyName companyEmail companyContactNumber");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// Update order status
export const updateOrderStatus = async (req, res, next) => {
    try {
        const { orderStatus } = req.body;

        const allowedStatuses = [
            "draft",
            "confirmed",
            "in_progress",
            "completed",
            "cancelled",
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status",
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            data: order,
        });
    } catch (error) {
        next(error);
    }
};
