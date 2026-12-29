const dotenv = require("dotenv");
dotenv.config();

for (const key of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[key]) throw new Error(`${key} is not defined in environment variables`);
}

const sameSite = (process.env.COOKIE_SAME_SITE || "none").toLowerCase();
if (!["none", "lax", "strict"].includes(sameSite)) throw new Error("COOKIE_SAME_SITE must be none, lax, or strict");

module.exports = {
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  EMAIL: process.env.EMAIL,
  APP_PASSWORD: process.env.APP_PASSWORD,
  PORT: Number(process.env.PORT) || 3000,
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  PASSWORD_RESET_URL: process.env.PASSWORD_RESET_URL || `${process.env.FRONTEND_ORIGIN || "http://localhost:5173"}/reset-password`,
  COOKIE_SAME_SITE: sameSite,
  COOKIE_SECURE: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === "true" : sameSite === "none",
};
