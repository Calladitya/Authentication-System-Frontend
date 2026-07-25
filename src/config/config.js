const dotenv = require("dotenv");

dotenv.config();

// Check required environment variables
if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined in environment variables");
}

if (!process.env.EMAIL) {
    throw new Error("EMAIL is not defined in environment variables");
}

if (!process.env.APP_PASSWORD) {
    throw new Error("APP_PASSWORD is not defined in environment variables");
}

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
}

// Export configuration
const config = {
    MONGO_URI: process.env.MONGO_URI,
    EMAIL: process.env.EMAIL,
    APP_PASSWORD: process.env.APP_PASSWORD,
    JWT_SECRET: process.env.JWT_SECRET,
};

module.exports = config;