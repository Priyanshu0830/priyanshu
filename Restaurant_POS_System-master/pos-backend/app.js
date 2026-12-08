// Mount each route file safely, and record what happened
const fs = require("fs");
const path = require("path");

const routeStatus = {};
const mountRoute = (mountPath, loader) => {
    try {
        const mod = loader();
        const handler =
            typeof mod === "function" ? mod : mod && (mod.router || mod.default);
        if (typeof handler !== "function") {
            routeStatus[mountPath] = `FAILED: exported ${typeof mod} with keys [${Object.keys(mod || {}).join(", ")}]`;
            console.error(mountPath, routeStatus[mountPath]);
            return;
        }
        app.use(mountPath, handler);
        routeStatus[mountPath] = "ok";
    } catch (err) {
        routeStatus[mountPath] = `FAILED: ${err.message}`;
        console.error(mountPath, routeStatus[mountPath]);
    }
};

mountRoute("/api/user", () => require("./routes/userRoute"));
mountRoute("/api/order", () => require("./routes/orderRoute"));
mountRoute("/api/table", () => require("./routes/tableRoute"));
mountRoute("/api/payment", () => require("./routes/paymentRoute"));

// TEMPORARY: remove after debugging
app.get("/api/health", (req, res) => {
    const list = (p) => {
        try { return fs.readdirSync(p); } catch (e) { return "missing"; }
    };
    res.json({
        routeStatus,
        appFolder: list(__dirname),
        routesFolder: list(path.join(__dirname, "routes")),
    });
});
