import { app, server } from "./app";
import { ConnectDB, endDbPool } from "./db"; // Your existing DB connection
import config from "./config"; // Import your config file
import { startMqttConsumer } from "./jobs/mqttConsumer"; // New MQTT consumer
import logger from "./services/logger";
import { toggleDeviceStatus } from "./jobs/scheduler";
import { startECMqttConsumer } from "./electrochlorinator/consumer/ec.mqtt.consumer";

// This is just a test route, can be removed or kept for basic server check
app.get("/", (req, res) => {
  res.send("Hello From Server");
});

// Function to start the application
const startApp = async () => {
  try {
    // Connect to your database
    await ConnectDB(); // Your existing DB connection function
    logger.info("Database connected successfully.");

    if (config.environment === "local") {
      // Start MQTT Consumer Worker (if needed)
      // This will run in the background, consuming MQTT messages
      // Remove this line if you don't need MQTT

      // await startMqttConsumer();
      await startECMqttConsumer();
      logger.info("MQTT Consumer worker started.");
    }

    if (config.enableScheduler === "true") {
      setInterval(function () {
        toggleDeviceStatus();
      }, 5000);
    }

    // Start the Express server
    server.listen(config.port, () => {
      logger.info(
        `Server is running on port ${config.port}`,
      );
      logger.info(
        `Access API at http://localhost:${config.port}/api/v1`,
      ); // Adjust as per your routes
    });
  } catch (error: any) {
    logger.error(
      "Error starting application: %s",
      error.message,
    );
    process.exit(1); // Exit if startup fails
  }
};

// Call the start function
startApp();
