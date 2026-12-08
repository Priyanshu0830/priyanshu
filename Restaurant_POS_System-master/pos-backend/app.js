const express = require("express");
const connectDB = require("./config/database");
const config = require("./config/config");
const globalErrorHandler = require("./middlewares/globalErrorHandler");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const app = express();

connectDB();

app.use(cors({ credentials: true, origin: ["http://localhost:5173"] }));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => res.json({ message: "Hello from POS Server!" }));

app.use("/api/user", require("./routes/userRoute"));

app.use(globalErrorHandler);

if (require.main === module) {
  app.listen(config.port, () => console.log(`Server on ${config.port}`));
}

module.exports = app;
