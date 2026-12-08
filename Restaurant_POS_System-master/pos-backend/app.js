const express = require("express");
const connectDB = require("./config/database");
const config = require("./config/config");
const globalErrorHandler = require("./middlewares/globalErrorHandler");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const app = express();

const PORT = config.port;
connectDB();

// Middlewares
app.use(cors({
    credentials: true,
    origin: ['http://localhost:5173']
}));
app.use(express.json());
app.use(cookieParser());

// Root Endpoint
app.get("/", (req, res) => {
    res.json({ message: "Hello from POS Server!" });
});

// Mount each route file safely, and record what happened
const routeStatus = {};
const mountRoute = (path, file) => {
    try {
        const mod = require(file);
        const handler =
            typeof mod === "function" ? mod : mod && (mod.router || mod.default);
        if (typeof handler !== "function") {
            routeStatus[path] = `FAILED: ${file} exported ${typeof mod} with keys [${Object.keys(mod || {}).join(", ")}]`;
            console.error(routeStatus[path]);
            return;
        }
        app.use(path, handler);
        routeStatus[path] = "ok";
    } catch (err) {
        routeStatus[path] = `FAILED loading ${file}: ${err.message}`;
        console.error(routeStatus[path]);
    }
};

mountRoute("/api/user", "./routes/userRoute");
mountRoute("/api/order", "./routes/orderRoute");
mountRoute("/api/table", "./routes/tableRoute");
mountRoute("/api/payment", "./routes/paymentRoute");

// TEMPORARY: remove after debugging
app.get("/api/health", (req, res) => res.json(routeStatus));

// Global Error Handler
app.use(globalErrorHandler);

// Server (only listen when running locally)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`☑️  POS Server is listening on port ${PORT}`);
    });
}

module.exports = app;
