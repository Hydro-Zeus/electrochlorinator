// src/models/dashboard.model.ts
import { query } from "../db/index.js";

interface CountResult {
  count: string; // PostgreSQL COUNT() returns a string
}

export const getTotalCount = async (
  tableName: string,
): Promise<number> => {
  const result = await query<CountResult>(
    `SELECT COUNT(*) FROM ${tableName}`,
  );
  return parseInt(result.rows[0].count);
};

export const getCountSinceDate = async (
  tableName: string,
  dateField: string,
  startDate: Date,
  endDate: Date,
): Promise<number> => {
  const result = await query<CountResult>(
    `SELECT COUNT(*) FROM ${tableName} WHERE ${dateField} BETWEEN $1 AND $2`,
    [startDate, endDate],
  );
  return parseInt(result.rows[0].count);
};

export const getTotalRoleCount = async (
  rawSql: string,
  roleId: number,
) => {
  const { rows } = await query(rawSql, [roleId]);
  return rows.length > 0
    ? parseInt(rows[0].total_count)
    : 0;
};

export const getTotalEntityCount = async (
  rawSql: string,
) => {
  const { rows } = await query(rawSql);

  return rows.length > 0
    ? parseInt(rows[0].total_count)
    : 0;
};

export const getTotalRoleDeviceCount = async (
  rawSql: string,
  roleId: number,
) => {
  const { rows } = await query(rawSql, [roleId]);
  return rows.length > 0
    ? parseInt(rows[0].total_devices)
    : 0;
};
