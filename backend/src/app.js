
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import healthRoutes from "./routes/health.routes.js";
import clientRoutes from "./routes/client.routes.js";
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payments.routes.js";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { createOrderPayMcpServer } from "./mcp/orderpay.mcp.js";

const app = express();

// Security middleware
app.use(helmet());

// Cross-origin resource sharing
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
    })
);

// Request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logging
app.use(morgan("dev"));

// API routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/clients", clientRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/payments", paymentRoutes);

// MCP endpoint for Claude
app.all("/mcp", async (req, res) => {
    try {
        const mcpServer = createOrderPayMcpServer();

        const transport = new NodeStreamableHTTPServerTransport({
            sessionIdGenerator: undefined,
        });

        await mcpServer.connect(transport);
        await transport.handleRequest(req, res, req.body);
    } catch (error) {
        console.error("MCP Error:", error);

        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                message: "MCP server error",
            });
        }
    }
});

export default app;
