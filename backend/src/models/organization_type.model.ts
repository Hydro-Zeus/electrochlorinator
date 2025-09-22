// src/models/organization_type.model.ts
import { query } from "../db/index.js";

export interface OrganizationType {
  type_id: number;
  name: string;
  created_at: Date;
}

export const getAllOrganizationTypesModel =
  async (): Promise<OrganizationType[]> => {
    const sql = `
    SELECT
      type_id,
      name,
      created_at
    FROM organization_type
    ORDER BY name ASC;
  `;
    const { rows } = await query<OrganizationType>(sql);
    return rows;
  };

export const getOrganizationTypeByNameModel = async (
  name: string,
): Promise<OrganizationType> => {
  const sql = `
    SELECT
      type_id,
      name,
      created_at
    FROM organization_type
    WHERE name = $1;
  `;
  const { rows } = await query<OrganizationType>(sql, [
    name,
  ]);
  return rows[0] ?? null;
};
