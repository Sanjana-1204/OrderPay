import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

import mongoose from "mongoose";
import Client from "../models/Client.model.js";
import Order from "../models/Order.model.js";
import Payment from "../models/Payments.model.js";

export function createOrderPayMcpServer() {
    const server = new McpServer({
        name: "orderpay",
        version: "1.0.0",
    });

    // 1. List clients
    server.registerTool(
        "list_clients",
        {
            description: "List all customers registered in OrderPay.",
            inputSchema: z.object({}),
        },
        async () => {
            const clients = await Client.find().sort({ createdAt: -1 });

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(clients, null, 2),
                    },
                ],
            };
        }
    );

    // 2. List orders
    server.registerTool(
        "list_orders",
        {
            description:
                "List customer orders. Optionally filter by client ID or payment status.",
            inputSchema: z.object({
                clientId: z.string().optional(),
                paymentStatus: z
                    .enum(["unpaid", "partially_paid", "paid", "overdue"])
                    .optional(),
            }),
        },
        async ({ clientId, paymentStatus }) => {
            const filter = {};

            if (clientId) {
                if (!mongoose.Types.ObjectId.isValid(clientId)) {
                    return {
                        isError: true,
                        content: [{ type: "text", text: "Invalid client ID." }],
                    };
                }
                filter.client = clientId;
            }

            if (paymentStatus) {
                filter.paymentStatus = paymentStatus;
            }

            const orders = await Order.find(filter)
                .populate("client", "companyName companyEmail")
                .sort({ createdAt: -1 });

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(orders, null, 2),
                    },
                ],
            };
        }
    );

    // 3. Get order details and payment history
    server.registerTool(
        "get_order_details",
        {
            description:
                "Get complete details of an order, including its customer and payment history.",
            inputSchema: z.object({
                orderId: z.string(),
            }),
        },
        async ({ orderId }) => {
            if (!mongoose.Types.ObjectId.isValid(orderId)) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Invalid order ID." }],
                };
            }

            const order = await Order.findById(orderId).populate(
                "client",
                "companyName companyEmail companyContactNumber"
            );

            if (!order) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Order not found." }],
                };
            }

            const payments = await Payment.find({ order: orderId }).sort({
                paymentDate: -1,
            });

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify({ order, payments }, null, 2),
                    },
                ],
            };
        }
    );

    // 4. Create an order
    server.registerTool(
        "create_order",
        {
            description:
                "Create a new order for an existing customer in OrderPay.",
            inputSchema: z.object({
                clientId: z.string(),
                orderNumber: z.string().min(1),
                orderAmount: z.number().positive(),
                dueDate: z.string().optional(),
                description: z.string().optional(),
            }),
        },
        async ({ clientId, orderNumber, orderAmount, dueDate, description }) => {
            if (!mongoose.Types.ObjectId.isValid(clientId)) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Invalid client ID." }],
                };
            }

            const client = await Client.findById(clientId);

            if (!client) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Customer not found." }],
                };
            }

            const existingOrder = await Order.findOne({ orderNumber });

            if (existingOrder) {
                return {
                    isError: true,
                    content: [
                        { type: "text", text: "This order number already exists." },
                    ],
                };
            }

            const order = await Order.create({
                client: clientId,
                orderNumber,
                orderAmount,
                outstandingBalance: orderAmount,
                dueDate: dueDate || null,
                description: description || "",
                paymentStatus: "unpaid",
                orderStatus: "confirmed",
            });

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(
                            {
                                message: "Order created successfully.",
                                order,
                            },
                            null,
                            2
                        ),
                    },
                ],
            };
        }
    );

    // 5. Record a payment
    server.registerTool(
        "record_payment",
        {
            description:
                "Record a payment against an existing order and update its outstanding balance.",
            inputSchema: z.object({
                orderId: z.string(),
                amount: z.number().positive(),
                paymentMethod: z
                    .enum(["bank_transfer", "upi", "cash", "cheque", "other"])
                    .default("bank_transfer"),
                referenceNumber: z.string().optional(),
                notes: z.string().optional(),
            }),
        },
        async ({
            orderId,
            amount,
            paymentMethod,
            referenceNumber,
            notes,
        }) => {
            if (!mongoose.Types.ObjectId.isValid(orderId)) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Invalid order ID." }],
                };
            }

            const order = await Order.findById(orderId);

            if (!order) {
                return {
                    isError: true,
                    content: [{ type: "text", text: "Order not found." }],
                };
            }

            if (amount > order.outstandingBalance) {
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: `Payment exceeds the outstanding balance of ${order.outstandingBalance}.`,
                        },
                    ],
                };
            }

            const payment = await Payment.create({
                order: orderId,
                amount,
                paymentMethod,
                referenceNumber: referenceNumber || "",
                notes: notes || "",
            });

            order.outstandingBalance -= amount;

            order.paymentStatus =
                order.outstandingBalance === 0 ? "paid" : "partially_paid";

            await order.save();

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(
                            {
                                message: "Payment recorded successfully.",
                                payment,
                                remainingOutstandingBalance: order.outstandingBalance,
                                paymentStatus: order.paymentStatus,
                            },
                            null,
                            2
                        ),
                    },
                ],
            };
        }
    );

    return server;
}