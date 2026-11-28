
import Client from "../models/Client.model.js";

// Create a new client
export const createClient = async (req, res, next) => {
    try {
        const {
            companyName,
            companyEmail,
            companyContactNumber,
            contactPerson,
            contactPersonEmail,
            contactPersonPhone,
            address,
        } = req.body;

        const client = await Client.create({
            companyName,
            companyEmail,
            companyContactNumber,
            contactPerson,
            contactPersonEmail,
            contactPersonPhone,
            address,
        });

        res.status(201).json({
            success: true,
            message: "Client created successfully",
            data: client,
        });
    } catch (error) {
        next(error);
    }
};

// Get all clients
export const getAllClients = async (req, res, next) => {
    try {
        const clients = await Client.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: clients.length,
            data: clients,
        });
    } catch (error) {
        next(error);
    }
};

// Get a single client by ID
export const getClientById = async (req, res, next) => {
    try {
        const client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        res.status(200).json({
            success: true,
            data: client,
        });
    } catch (error) {
        next(error);
    }
};

// Update client details
export const updateClient = async (req, res, next) => {
    try {
        const client = await Client.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Client updated successfully",
            data: client,
        });
    } catch (error) {
        next(error);
    }
};
