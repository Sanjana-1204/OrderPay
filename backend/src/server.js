
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.config.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // 1. Connect to MongoDB first
        await connectDB();

        // 2. Start accepting HTTP requests only after DB connects
        app.listen(PORT, () => {
            console.log(`OrderPay server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start OrderPay:", error.message);
        process.exit(1);
    }
};

startServer();
