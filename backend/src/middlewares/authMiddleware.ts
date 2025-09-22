import logger from "../services/logger";
// src/middlewares/authMiddleware.ts
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express"; // Import Express types
import config from "../config";
import { ApiError } from "../utils/ApiError.js";
import {
  findUserById,
  PublicUser,
} from "../models/user.model.js"; // Import PublicUser interface

// Define a custom Request interface to extend Express's Request
// to include the 'user' property.
interface AuthenticatedRequest extends Request {
  user?:
    | {
        id: string;
        role_id: string;
        iat?: number; // Issued at time (JWT standard claim)
        exp?: number; // Expiration time (JWT standard claim)
        // Add any other properties you might store in the JWT payload
      }
    | PublicUser; // req.user can also be a full PublicUser object from isAuthenticated
}

// 🔐 Authenticate middleware
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token =
      req.cookies?.token ||
      req.headers.authorization?.split(" ")[1];

    if (!token) {
      return next(
        new ApiError(
          401,
          "Unauthorized: No token provided or incorrect format.",
        ),
      );
    }

    // Ensure JWT_SECRET is defined and typed
    if (!config.jwtSecret) {
      logger.error(
        "JWT_SECRET is not defined in environment variables.",
      );
      return next(
        new ApiError(500, "Server configuration error."),
      );
    }

    // Explicitly type the decoded payload from jwt.verify
    const decoded = jwt.verify(token, config.jwtSecret) as {
      id: string;
      role_id: string;
      iat?: number;
      exp?: number;
    };
    req.user = decoded; // e.g., { id, role_id }
    next();
  } catch (error: any) {
    logger.error(
      "Authentication Error: %s",
      error.message || error,
    );
    // Differentiate between token issues and other errors if needed
    if (error instanceof jwt.JsonWebTokenError) {
      return next(
        new ApiError(401, "Unauthorized: Invalid token."),
      );
    }
    if (error instanceof jwt.TokenExpiredError) {
      return next(
        new ApiError(401, "Unauthorized: Token expired."),
      );
    }
    return next(
      new ApiError(
        401,
        "Unauthorized: Token verification failed.",
      ),
    );
  }
};

// 🛡️ Role-based Authorization
export const authorize = (roles: string[] = []) => {
  // roles is an array of role_ids (strings)
  if (!Array.isArray(roles)) {
    // Added runtime check for robustness
    roles = [roles]; // Ensure it's an array if a single string was passed
  }

  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.user || !req.user.role_id) {
        return next(
          new ApiError(
            403,
            "Forbidden: No role information in token.",
          ),
        );
      }

      // Check if the user's role_id is included in the allowed roles array
      if (!roles.includes(req.user.role_id)) {
        return next(
          new ApiError(
            403,
            "Forbidden: Insufficient permissions.",
          ),
        );
      }

      next();
    } catch (error: any) {
      logger.error(
        "Authorization Error: %s",
        error.message || error,
      );
      return next(
        new ApiError(
          500,
          "Server error during authorization.",
        ),
      );
    }
  };
};

// ✅ Checks if token is valid & sets user in `req.user` (more detailed user object)
export const isAuthenticated = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = req.cookies?.token; // Use optional chaining for safety
  if (!token)
    return next(
      new ApiError(401, "Unauthorized: Not logged in."),
    ); // Use ApiError

  try {
    if (!config.jwtSecret) {
      logger.error(
        "JWT_SECRET is not defined in environment variables.",
      );
      return next(
        new ApiError(500, "Server configuration error."),
      );
    }

    // Explicitly type the decoded payload
    const decoded = jwt.verify(token, config.jwtSecret) as {
      id: string;
      iat?: number;
      exp?: number;
    };
    const user = await findUserById(decoded.id);

    if (!user) {
      return next(
        new ApiError(401, "Unauthorized: User not found."),
      ); // Use ApiError
    }

    // The findUserById already returns PublicUser, which should not have password_hash.
    // So, `delete user.password_hash;` might not be strictly necessary if findUserById is typed correctly.
    // If PublicUser explicitly excludes password_hash, this line can be removed.
    // For safety, leaving it commented or removing if PublicUser is guaranteed.
    // if ('password_hash' in user) {
    //     delete user.password_hash;
    // }

    req.user = user; // Assign the full PublicUser object
    next();
  } catch (err: any) {
    logger.error(
      "Token Verification Failed: %s",
      err.message || err,
    );
    if (err instanceof jwt.JsonWebTokenError) {
      return next(
        new ApiError(401, "Unauthorized: Invalid token."),
      );
    }
    if (err instanceof jwt.TokenExpiredError) {
      return next(
        new ApiError(401, "Unauthorized: Token expired."),
      );
    }
    return next(
      new ApiError(
        401,
        "Unauthorized: Token verification failed.",
      ),
    );
  }
};
