import logger from "./logger";
// src/services/socket.service.ts
import { Server as HTTPServer } from "http";
import {
  Server as SocketIOServer,
  Socket,
} from "socket.io";

import config from "../config";

let io: SocketIOServer;

export function initSocketIO(
  server: HTTPServer,
): SocketIOServer {
  io = new SocketIOServer(server, {
    cors: {
      origin: config.frontendUrl.split(","),
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket: Socket) => {
    logger.info("Client connected: %s", socket.id);

    socket.on("disconnect", () => {
      logger.info("Client disconnected: %s", socket.id);
    });
  });

  return io;
}

export function getSocketIO(): SocketIOServer {
  if (!io) {
    throw new Error("Socket.IO not initialized yet.");
  }
  return io;
}
