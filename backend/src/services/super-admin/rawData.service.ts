// src/services/rawData.service.ts

import { getDbClient } from "../../db";
import { getRawData } from "../../models/rawData.model";
import { RawDataRecord } from "../../types/mqttPayload";
import { ApiError } from "../../utils/ApiError";

/**
 * Service to retrieve raw data for API consumption.
 * @param limit Optional: maximum number of records.
 * @param offset Optional: number of records to skip.
 * @returns An array of RawDataRecord.
 */
export const fetchRawDataService = async (
  limit?: number,
  offset?: number,
): Promise<RawDataRecord[]> => {
  const client = await getDbClient();
  if (!client) {
    throw new ApiError(
      500,
      "Failed to connect to database.",
    );
  }
  try {
    const data = await getRawData(client, limit, offset);
    return data;
  } catch (error: any) {
    // throw error; // Re-throw ApiError or wrap other errors
    return [];
  } finally {
    client.release(); // Release the client back to the pool
  }
};
