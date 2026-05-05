
const app = require("./src/app");
const connectDB = require("./src/config/database");
const config = require("./src/config/config");

connectDB(config.MONGO_URI);// Connect to the database using the URI from the config file

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});