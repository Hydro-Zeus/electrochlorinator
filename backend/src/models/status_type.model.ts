// src/models/status_type.model.ts
import { query } from "../db/index.js";

export interface StatusType {
  status_id: string;
  name: string;
}

export const getStatusTypeByNameModel = async (name: string): Promise<StatusType | null> => {
  const { rows } = await query<StatusType>(
    `SELECT status_id::text, name FROM status_type WHERE name = $1`, // Cast to text if DB stores as number
    [name]
  );
  return rows[0] || null;
};

export const getAllStatusTypesModel = async (): Promise<StatusType[]> => {
  const { rows } = await query<StatusType>(
    `SELECT status_id::text, name FROM status_type ORDER BY name ASC` // Cast to text if DB stores as number
  );
  return rows;
};
