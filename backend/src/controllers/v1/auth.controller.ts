import config from "../../config";
import { Request, Response, NextFunction } from "express";

import { asyncHandler } from "../../utils/asyncHandler";
import { loginUserService } from "../../services/auth.service";
import { ApiError } from "../../utils/ApiError";

export const login = asyncHandler(
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const { username, password } = req.body;

    // Optional: Basic validation
    if (!username || !password) {
      return next(
        new ApiError(
          400,
          "Username and password are required",
        ),
      );
    }

    // Call service
    const response = await loginUserService({
      username,
      password,
    });

    const isProduction =
      config.environment === "production";

    res.cookie("token", response.data.token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    // Send response (already formatted via ApiResponse)
    return res.status(response.statusCode).json(response);
  },
);
