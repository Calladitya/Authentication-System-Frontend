const express = require("express");
const morgan = require("morgan");// HTTP request logger middleware for Node.js
const authRoutes = require("./routes/auth.routes");
const cookieParser = require("cookie-parser");

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

app.use("/api/auth",authRoutes);

module.exports = app;