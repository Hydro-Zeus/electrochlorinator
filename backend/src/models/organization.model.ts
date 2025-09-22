// src/models/organization.model.ts
import { PoolClient } from "pg";
import { query as globalQuery } from "../db";
import { query } from "../db/index.js"; // Ensure your query function supports transactions (e.g., using pool.connect())
import {
  allOrganizationDeviceQuery,
  allOrganizationFacilityQuery,
  exportAllOrgQuery,
  getAllOrgsQuery,
  getOrgRegionCityQuery,
  insertOrgDeviceQuery,
  insertOrgQuery,
  orgDetailsByNameQuery,
  orgDetailsQuery,
  registerBulkOrganizationsQuery,
  updateOrganizationQuery,
  updateOrgQuery,
  updateOrgStatusQuery,
} from "../utils/queryHelper";

/* ---------- Interfaces ---------- */

// Updated interface to include region_id and city_id for model input
export interface OrganizationModelInput {
  name: string;
  address: string;
  email: string;
  phone_number: string;
  website?: string | null;
  type_id: number; // FK → type lookup table (assuming type_id is number)
  status_id: string; // CORRECTED: Changed from number to string
  comments?: string | null;
  region_id: string; // UUID string for region
  city_id: string; // UUID string for city
}

export interface OrganizationupdateModelInput {
  name: string;
  address: string;
  email: string;
  phone_number: string;
  website?: string | null;
  type_id: number; // FK → type lookup table (assuming type_id is number)
  comments?: string | null;
  region_id: string; // UUID string for region
  city_id: string; // UUID string for city
}

export interface OrganizationDeviceDetails {
  s_no: string;
  hardware_id: string;
  device_id: string;
  tagged_at: string;
  afe_id: string;
  sensor_id: string;
  mac_id: string;
  version: string;
  firmware_version: string;
  latitude: string;
  longitude: string;
  mode_name: string;
  protocol_name: string;
  region_name: string;
  city_name: string;
  facility_name: string;
  status_name: string;
  variant_name: string;
  sub_category_name: string;
  category_name: string;
  device_tag_name: string;
  last_pinged_at: string;
  comments: string;
  created_at: string;
  last_updated_at: string;
}

export interface OrganizationRecord {
  id: string;
  type_id: string | null;
  status_id: string | null;
  name: string | null;
  email: string | null;
  phone_number: string | null;
  region_name: string | null;
  city_name: string | null;
  total_facilities: string | null;
  total_devices: string | null;
  total_active_devices: string | null;
  total_inactive_devices: string | null;
  total_categories: string | null;
  total_sub_categories: string | null;
  total_variants: string | null;
  address: string | null;
  website: string | null;
  comments: string | null;
  created_at: Date;
  last_updated_at: Date;
  devices?: {
    device_id: string;
    latitude: string | null;
    longitude: string | null;
  }[];
}

export interface Organization
  extends Omit<
    OrganizationModelInput,
    | "region_id"
    | "city_id"
    | "phone_number"
    | "type_id"
    | "status_id"
  > {
  id: string; // maps to organization_id
  phone_number: string; // Explicitly keep this if it's different from frontend
  type_id: number;
  status_id: string; // CORRECTED: Changed from number to string
  created_at: Date;
  last_updated_at: Date;
  // Add region_name and city_name if you expect them in the returned Organization object
  region_name?: string;
  city_name?: string;
}

export interface OrganizationWithLookupNames
  extends Organization {
  type_name: string | null;
  status_name: string | null;
}

export interface PaginationOptions {
  page?: number;
  perPage?: number;
}

export interface PaginationResult {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

export interface OrganizationsListResult {
  last_updated_on: Date | null;
  organizations: OrganizationWithLookupNames[];
  pagination: PaginationResult;
}

export const createOrganizationModel = async (
  data: OrganizationModelInput,
): Promise<Organization> => {
  const {
    name,
    address,
    email,
    phone_number,
    website,
    type_id,
    status_id,
    comments,
    region_id, // Destructure region_id
    city_id, // Destructure city_id
  } = data;

  const duplicateCheckQuery = `
    SELECT organization_id
    FROM organization
    WHERE LOWER(name) = LOWER($1)
    LIMIT 1;
  `;
  const { rows: existing } = await query(
    duplicateCheckQuery,
    [name],
  );
  if (existing.length > 0) {
    throw new Error(
      `Organization name "${name}" already exists.`,
    );
  }

  const insertOrgValues = [
    name,
    address,
    email,
    phone_number,
    website ?? null,
    type_id,
    status_id,
    comments ?? null,
  ];

  const { rows: orgRows } = await query<Organization>(
    insertOrgQuery(),
    insertOrgValues,
  );
  const newOrganization = orgRows[0]; // newOrganization.id should now correctly hold the UUID

  // **CRITICAL PRODUCTION NOTE:** Wrap this in a transaction!
  // If the query returns no rows (highly unlikely for an INSERT RETURNING),
  // then newOrganization would be undefined. Add a check.
  if (!newOrganization || !newOrganization.id) {
    throw new Error(
      "Failed to create organization or retrieve ID.",
    );
  }

  const organizationId = newOrganization.id; // This will now correctly get the UUID

  // 2. Insert into organization_region junction table
  const insertOrgRegionSql = `
    INSERT INTO organization_region
      (organization_id, region_id)
    VALUES
      ($1, $2);
  `;
  await query(insertOrgRegionSql, [
    organizationId,
    region_id,
  ]);

  // 3. Insert into organization_city junction table
  const insertOrgCitySql = `
    INSERT INTO organization_city
      (organization_id, city_id)
    VALUES
      ($1, $2);
  `;
  await query(insertOrgCitySql, [organizationId, city_id]);

  return newOrganization;
};

export const updateOrganizationModel = async (
  data: OrganizationupdateModelInput & { id: string },
): Promise<Organization> => {
  const {
    id,
    name,
    address,
    email,
    phone_number,
    website,
    type_id,
    comments,
    region_id,
    city_id,
  } = data;

  const duplicateCheckQuery = `
    SELECT organization_id
    FROM organization
    WHERE LOWER(name) = LOWER($1)
      AND organization_id != $2
    LIMIT 1;
  `;
  const { rows: existing } = await query(
    duplicateCheckQuery,
    [name, id],
  );
  if (existing.length > 0) {
    throw new Error(
      `Organization name "${name}" already exists.`,
    );
  }

  const updateOrgValues = [
    name,
    address,
    email,
    phone_number,
    website ?? null,
    type_id,
    comments ?? null,
    id, // WHERE clause
  ];

  const { rows: orgRows } = await query<Organization>(
    updateOrgQuery(),
    updateOrgValues,
  );
  const updatedOrganization = orgRows[0];

  if (!updatedOrganization || !updatedOrganization.id) {
    throw new Error("Failed to update organization.");
  }

  const organizationId = updatedOrganization.id;

  // organization_region update (replace old with new)
  if (region_id) {
    await query(
      `DELETE FROM organization_region WHERE organization_id = $1`,
      [organizationId],
    );
    await query(
      `INSERT INTO organization_region (organization_id, region_id) VALUES ($1, $2)`,
      [organizationId, region_id],
    );
  }

  // organization_city update (replace old with new)
  if (city_id) {
    await query(
      `DELETE FROM organization_city WHERE organization_id = $1`,
      [organizationId],
    );
    await query(
      `INSERT INTO organization_city (organization_id, city_id) VALUES ($1, $2)`,
      [organizationId, city_id],
    );
  }

  return updatedOrganization;
};

export const getAllOrganizationsModel = async ({
  page = 1,
  perPage = 10,
}: PaginationOptions): Promise<
  OrganizationsListResult & { last_updated_on: Date | null }
> => {
  const offset = (page - 1) * perPage;

  // total
  let countQuery = `SELECT COUNT(*) FROM organization o`;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
  );
  const totalItems = Number(cnt[0].count);

  let sqlQuery = getAllOrgsQuery();
  sqlQuery += `
        LIMIT  $1
        OFFSET $2
  `;

  // page data (join lookup tables for readable names)
  const { rows } = await query<OrganizationWithLookupNames>(
    sqlQuery,
    [perPage, offset],
  );

  const lastUpdatedSql = `
      SELECT 
      COALESCE(o.last_updated_at, o.created_at) AS last_updated_on
      FROM organization o
      WHERE o.last_updated_at IS NOT NULL OR o.created_at IS NOT NULL
      ORDER BY COALESCE(o.last_updated_at, o.created_at) DESC NULLS LAST
      LIMIT 1;
    `;

  const { rows: lastUpdatedRes } = await query<{
    last_updated_on: Date | null;
  }>(lastUpdatedSql);
  const lastUpdatedOn =
    lastUpdatedRes[0]?.last_updated_on ?? null;

  return {
    last_updated_on: lastUpdatedOn,
    organizations: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllExportOrganizationsModel = async () => {
  const { rows } = await query(exportAllOrgQuery());

  return rows;
};

export const getOrganizationByIdModel = async (
  organizationId: string,
): Promise<OrganizationRecord> => {
  let sqlQuery = orgDetailsQuery();

  const { rows } = await query<OrganizationRecord>(
    sqlQuery,
    [organizationId],
  );

  const deviceSql = `
    SELECT 
      o.device_id,
      d.latitude,
      d.longitude
    FROM organization_device o
    LEFT JOIN device d ON d.device_id = o.device_id
    WHERE o.organization_id = $1;
  `;
  const { rows: deviceRows } = await query<{
    device_id: string;
    latitude: string | null;
    longitude: string | null;
  }>(deviceSql, [organizationId]);

  //return rows[0] ?? null;
  return {
    ...(rows[0] ?? null),
    devices: deviceRows,
  };
};

export const getOrganizationByNameModel = async (
  organizationName: string,
) => {
  let sqlQuery = orgDetailsByNameQuery();

  const { rows } = await query(sqlQuery, [
    organizationName.toLowerCase(),
  ]);

  return rows[0] ?? "";
};

export const getOrganizationDeviceModel = async ({
  page = 1,
  perPage = 10,
  organizationId,
}: any) => {
  const offset = (page - 1) * perPage;

  let sqlQuery = allOrganizationDeviceQuery();

  // total count
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) FROM ( ${sqlQuery} )`,
    [organizationId],
  );

  const totalItems = Number(cnt[0].count);

  // page results
  const { rows } = await query<any>(
    ` SELECT * FROM ( ${sqlQuery} ) AS final_result LIMIT $2 OFFSET $3`,
    [organizationId, perPage, offset],
  );

  return {
    organizationDevice: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export interface OrganizationRegionCityDetails {
  organization_id: string; // UUID
  region_id: string; // UUID
  region_name: string;
  city_id: string; // UUID
  city_name: string;
}

export const getOrganizationRegionCityModel = async (
  organizationId: string,
): Promise<OrganizationRegionCityDetails | undefined> => {
  const sql = getOrgRegionCityQuery();
  const { rows } =
    await query<OrganizationRegionCityDetails>(sql, [
      organizationId,
    ]);
  return rows[0];
};

export const registerBulkOrganizationsModel = async (
  // Make sure this function name matches what your service calls
  {
    type_id,
    status_id,
    name,
    email,
    phone_number,
    address,
    website,
    comments,
  }: any,
  client?: PoolClient,
) => {
  // Returns result on insert, null on conflict
  const sql = registerBulkOrganizationsQuery();
  const vals = [
    type_id,
    status_id,
    name,
    email,
    phone_number,
    address,
    website,
    comments,
  ];

  const runner = client
    ? client.query.bind(client)
    : globalQuery;

  const { rows } = await runner(sql, vals);

  // If a conflict occurred and DO NOTHING was executed, 'rows' will be empty.
  if (rows.length === 0) {
    // We do NOT throw an error here.
    // Instead, we return null to indicate that no new record was inserted.
    return null; // <--- Change this to return null instead of throwing
  }
  return rows[0];
};

export const getAllOrganizationFacilityModel = async ({
  page = 1,
  perPage = 10,
  orgId,
}: any) => {
  const offset = (page - 1) * perPage;

  const rawSQl = allOrganizationFacilityQuery();

  // total count
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) FROM ( ${rawSQl} )`,
    [orgId],
  );
  const totalItems = Number(cnt[0].count);

  // page results
  const { rows } = await query<any>(
    ` SELECT * FROM ( ${rawSQl} ) AS final_result LIMIT $2 OFFSET $3`,
    [orgId, perPage, offset],
  );

  return {
    organizationFacility: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllExportOrganizationDevicesModel = async (
  organizationId: string,
) => {
  const sqlQuery = allOrganizationDeviceQuery();

  const { rows } = await query(sqlQuery, [organizationId]);

  return rows;
};

export const getAllExportOrganizationFacilityModel = async (
  orgId: string,
) => {
  const sqlQuery = allOrganizationFacilityQuery();

  const { rows } = await query(sqlQuery, [orgId]);

  return rows;
};

export const addOrgDevice = async (
  orgDetails: any,
  deviceId: string,
) => {
  const { rows } = await query(insertOrgDeviceQuery(), [
    orgDetails.organization_id,
    deviceId,
  ]);

  return rows;
};

export const getOrganizationByNameuniqeModel = async (
  organizationName: string,
  excludeId?: string, // optional exclude
) => {
  const sqlQuery = `
    SELECT *
    FROM organization
    WHERE LOWER(name) = LOWER($1)
    ${excludeId ? "AND organization_id != $2" : ""}
    LIMIT 1;
  `;

  const params = excludeId
    ? [organizationName, excludeId]
    : [organizationName];

  const { rows } = await query(sqlQuery, params);

  return rows[0] ?? null;
};
