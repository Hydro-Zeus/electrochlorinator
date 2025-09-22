import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

export const validateRequest = (schema: any) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      allowUnknown: false,
    });

    if (error) {
      return next(
        new ApiError(
          400,
          "Validation failed",
          error.details.map((detail: any) => ({
            field: detail.path.join("."),
            message: detail.message,
          })),
        ),
      );
    }

    next();
  };
};
