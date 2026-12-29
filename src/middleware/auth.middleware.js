const jwt = require("jsonwebtoken");
const Session = require("../models/session.model");
const config = require("../config/config");

async function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (decoded.typ !== "access" || !decoded.id || !decoded.sessionId) throw new Error("Invalid access token");
    const session = await Session.findOne({ _id: decoded.sessionId, userId: decoded.id, revoked: false }).select("_id");
    if (!session) return res.status(401).json({ message: "Session expired. Please log in again" });
    req.auth = { id: decoded.id, sessionId: decoded.sessionId };
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired access token" });
  }
}

module.exports = requireAuth;
