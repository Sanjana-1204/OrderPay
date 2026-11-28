
import express from "express";

import {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
} from "../controllers/order.controller.js";

const router = express.Router();

// Create a new order
router.post("/", createOrder);

// Get all orders
router.get("/", getAllOrders);

// Get a single order
router.get("/:id", getOrderById);

// Update order status
router.patch("/:id/status", updateOrderStatus);

export default router;
