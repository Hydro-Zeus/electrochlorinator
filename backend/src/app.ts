import express from "express";
import cors from "cors";
import http from "http";
import cookieParser from "cookie-parser";

import { initSocketIO } from "./services/socket.service";
import config from "./config"; // Import your config file

import { errorHandler } from "./middlewares/errorHandler";
import { successHandler } from "./middlewares/successHandler"; // Re-evaluate if this should be a global middleware
import router from "./routes"; // Assuming this is your v1 routes

const app = express();
const server = http.createServer(app);

initSocketIO(server);

// Global Middlewares
app.use(
  cors({
    origin: config.frontendUrl.split(","), // Use config for CORS origin
    methods: ["POST", "GET", "PUT", "DELETE"],
    credentials: true,
  }),
);

app.use(express.json({ limit: "16kb" })); // Set JSON body limit
app.use(
  express.urlencoded({ extended: true, limit: "16kb" }),
); // Set URL-encoded body limit
app.use(express.static("public")); // Serve static files
app.use("/uploads", express.static("uploads"));
app.use(cookieParser());

app.use("/api", router); // Assuming your existing router handles /api/v1 routes

// Error handling middleware (must be after all routes)
app.use(errorHandler);
app.use(successHandler);

export { app, server };
