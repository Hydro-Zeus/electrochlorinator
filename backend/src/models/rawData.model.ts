// src/models/rawData.model.ts

import { PoolClient } from 'pg';
import { ApiError } from '../utils/ApiError';

// Assuming you have a RawDataRecord interface defined in src/types/mqttPayload.d.ts
// If not, ensure it's there as discussed previously:

export interface RawDataRecord {
  raw_id?: string;
  created_at?: Date;
  hardware_id: string;
  raw_data: any; // Stored as JSONB in DB, so 'any' in TS
}

/**
 * Fetches raw data records from the database.
 * @param client PostgreSQL client.
 * @param limit The maximum number of records to fetch.
 * @param offset The number of records to skip.
 * @returns An array of RawDataRecord.
 */
export const getRawData = async (
  client: PoolClient,
  limit: number = 100, // Default limit to avoid fetching too much data
  offset: number = 0
): Promise<RawDataRecord[]> => {
  try {
    const query = `
      SELECT raw_id, created_at, hardware_id, raw_data
      FROM raw_data
      ORDER BY created_at DESC;`;
    const res = await client.query(query, []);
    return res.rows;
  } catch (error: any) {
    throw new ApiError(500, `Failed to fetch raw data: ${error.message}`, error);
  }
};