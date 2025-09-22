// src/controllers/rawData.controller.ts

import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../../utils/ApiError';
import { fetchRawDataService } from '../../services/super-admin/rawData.service';
import { ApiResponse } from '../../utils/ApiResponse';

/**
 * Controller to handle fetching raw data requests.
 * Query parameters: limit (number), offset (number)
 */
export const getRawDataController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : undefined;

    // Validate inputs
    if (limit !== undefined && (isNaN(limit) || limit <= 0)) {
      throw new ApiError(400, "Invalid 'limit' parameter. Must be a positive number.");
    }
    if (offset !== undefined && (isNaN(offset) || offset < 0)) {
      throw new ApiError(400, "Invalid 'offset' parameter. Must be a non-negative number.");
    }

    const rawData = await fetchRawDataService(limit, offset);

    return res
      .status(200)
      .json(new ApiResponse(200, rawData, 'Raw data fetched successfully.'));

  } catch (error: any) {
    next(error); // Pass error to the error handling middleware
  }
};