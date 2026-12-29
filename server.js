
const app = require("./src/app");
const connectDB = require("./src/config/database");
const config = require("./src/config/config");

async function start() {
  try {
    await connectDB();
    app.listen(config.PORT, () => console.log(`Server is running on port ${config.PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  }
}

start();
