
import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: [true, "Client company name is required"],
            trim: true,
        },

        companyEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },

        companyContactNumber: {
            type: String,
            trim: true,
            default: "",
        },

        contactPerson: {
            type: String,
            trim: true,
            default: "",
        },

        contactPersonEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
        },

        contactPersonPhone: {
            type: String,
            trim: true,
            default: "",
        },

        address: {
            type: String,
            trim: true,
            default: "",
        },
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const Client = mongoose.model("Client", clientSchema);

export default Client;
