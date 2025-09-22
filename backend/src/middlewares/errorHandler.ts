import config from "../config";
import {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from "express";
import { ApiError } from "../utils/ApiError";

export const errorHandler: ErrorRequestHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!(err instanceof ApiError)) {
    err = new ApiError(
      500,
      err.message,
      "Internal Server Error",
    );
  }

  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    statusCode: err.statusCode,
    errors: err.errors || null,
    stack:
      config.environment === "development"
        ? err.stack
        : undefined,
  });
};
