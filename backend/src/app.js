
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
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import { protect } from "./middleware/auth.middleware.js";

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
app.use(cookieParser());
// HTTP request logging
app.use(morgan("dev"));

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/clients", protect, clientRoutes);
app.use("/api/v1/orders", protect, orderRoutes);
app.use("/api/v1/payments", protect, paymentRoutes);

// MCP endpoint for Claude
app.all("/mcp", async (req, res) => {
    const expectedKey = process.env.MCP_API_KEY;
    const providedKey = req.headers.authorization;

    if (!expectedKey || providedKey !== `Bearer ${expectedKey}`) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized MCP connection.",
        });
    }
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
