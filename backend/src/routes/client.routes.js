
import express from "express";

import {
    createClient,
    getAllClients,
    getClientById,
    updateClient,
} from "../controllers/client.controller.js";

const router = express.Router();

// Create a client
router.post("/", createClient);

// Get all clients
router.get("/", getAllClients);

// Get a single client
router.get("/:id", getClientById);

// Update a client
router.put("/:id", updateClient);

export default router;
