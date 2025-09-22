import winston from "winston";
import config from "../config";

// Define log format
const logFormat = winston.format.printf(
  ({ level, message, timestamp }) => {
    return `${timestamp} [${level}]: ${message}`;
  },
);

// Create logger
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json(),
  ),
  transports: [
    // Write all logs to combined.log
    new winston.transports.File({
      filename: "logs/combined.log",
    }),
    // Write errors to error.log
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
    }),
  ],
});

// If we're not in production, log to the console as well
if (config.environment !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({
          format: "YYYY-MM-DD HH:mm:ss",
        }),
        logFormat,
      ),
    }),
  );
}
export default logger;
