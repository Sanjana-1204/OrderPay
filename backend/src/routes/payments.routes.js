
import express from "express";

import {
    createPayment,
    getPaymentsByOrder,
    getAllPayments,
} from "../controllers/payments.controller.js           ";

const router = express.Router();

// Record a payment
router.post("/", createPayment);

// Get all payments
router.get("/", getAllPayments);

// Get payment history for a specific order
router.get("/order/:orderId", getPaymentsByOrder);

export default router;
