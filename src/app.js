const express = require("express");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const config = require("./config/config");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin && origin === config.FRONTEND_ORIGIN) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  }
  if (req.method === "OPTIONS") return origin === config.FRONTEND_ORIGIN ? res.sendStatus(204) : res.sendStatus(403);
  return next();
});
app.use(express.json({ limit: "16kb" }));
app.use(morgan("dev"));
app.use(cookieParser());
app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use((req, res) => res.status(404).json({ message: "Endpoint not found" }));
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && "body" in error) return res.status(400).json({ message: "Invalid JSON body" });
  console.error("Request failed:", error.message);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
