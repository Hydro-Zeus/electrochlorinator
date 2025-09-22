import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse";

export const successHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.successData) {
    const { message, data, statusCode } = res.successData;
    res
      .status(statusCode || 200)
      .json(
        new ApiResponse(
          statusCode || 200,
          message || "Operation successful",
          data || null,
        ),
      );
  }
  next();
};
