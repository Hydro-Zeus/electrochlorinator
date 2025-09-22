// src/models/region.model.ts
import { query } from "../db/index.js";
import {
  allRegionCitiesQuery,
  allRegionDeviceQuery,
  allRegionFacilityQuery,
  allRegionOrganizationQuery,
  allRegionsQuery,
  deleteRegionDeviceByDeviceIDQuery,
  regionDetailsQuery,
  regionFacilitiesByRegionId,
  storeRegionDeviceQuery,
  updateRegionQuery,
} from "../utils/queryHelper.js";

/* ------------------------------------------------------------------
   Interfaces
------------------------------------------------------------------ */

export interface Region {
  id: string; // maps to region_id
  name: string;
  comments: string | null;
  created_at: Date;
  last_updated_at: Date;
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

export interface RegionsListResult {
  last_updated_on:Date | null;
  regions: Region[];
  pagination: PaginationResult;
}

export interface RegionDetails {
  region_name: string;
  region_id: string;
  created_at: string; // ISO date string
  last_updated_at: string;
  total_devices: string;
  total_active_devices: string;
  total_inactive_devices: string;
  total_categories: string;
  total_sub_categories: string;
  total_variants: string;
  total_organization: string;
  total_cities: string;
  total_facility: string;
  devices?: { device_id: string; latitude: string | null; longitude: string | null }[];
}

export interface RegionOrganizations {
  region_name: string;
  region_id: string;
  organization_name: string;
  organization__id: string;
  total_devices: string;
  total_facility: string;
  created_at: string; // ISO date string
  last_updated_at: string;
}

export interface RegionWithCity {
  regionCities: any[];
  pagination: PaginationResult;
}

export interface RegionWithFacilities {
  regionFacilities: any[];
  pagination: PaginationResult;
}
export interface RegionWithDevices {
  regionDevices: any[];
  pagination: PaginationResult;
}

export interface RegionWithOrganization {
  regionOrganizations: any[];
  pagination: PaginationResult;
}

/* ------------------------------------------------------------------
   Model functions
------------------------------------------------------------------ */

/** Insert a region (or return existing one, case‑insensitive). */
export const createRegionModel = async (
  name: string,
  comments: string | null = null,
): Promise<Region> => {
  const normalized = name.trim().toLowerCase();

  // 1️⃣ lookup – case‑insensitive
  const lookupSql = `
    SELECT
      region_id         AS id,
      name,
      comments,
      created_at,
      last_updated_at
    FROM region
    WHERE LOWER(name) = $1
    LIMIT 1;
  `;
  const existing = await query<Region>(lookupSql, [
    normalized,
  ]);
  if (existing.rows.length) return existing.rows[0];

  // 2️⃣ insert new
  const insertSql = `
    INSERT INTO region (name, comments)
    VALUES ($1, $2)
    RETURNING
      region_id         AS id,
      name,
      comments,
      created_at,
      last_updated_at;
  `;
  const { rows } = await query<Region>(insertSql, [
    normalized,
    comments,
  ]);
  return rows[0];
};
export const getRegionByName = async (
  name: string,
): Promise<Region | null> => {
  const normalized = name.trim().toLowerCase();

  const sql = `
    SELECT
      region_id AS id,
      name,
      comments,
      created_at,
      last_updated_at
    FROM region
    WHERE LOWER(name) = $1
    LIMIT 1;
  `;

  const { rows } = await query<Region>(sql, [normalized]);
  return rows.length ? rows[0] : null;
};

/** Paginated list of regions. */
export const getAllRegionsModel = async ({
  page = 1,
  perPage = 10,
}: PaginationOptions): Promise<RegionsListResult & { last_updated_on: Date | null }> => {
  const offset = (page - 1) * perPage;

  // total count
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) FROM region`,
  );
  const totalItems = Number(cnt[0].count);

  // page results
  const { rows } = await query<Region>(
    `
    ${allRegionsQuery()}
    LIMIT  $1
    OFFSET $2
    `,
    [perPage, offset],
  );

const lastUpdatedSql = `
    SELECT 
    COALESCE(r.last_updated_at, r.created_at) AS last_updated_on,name
    FROM region r
    WHERE r.last_updated_at IS NOT NULL OR r.created_at IS NOT NULL
    ORDER BY COALESCE(r.last_updated_at, r.created_at) DESC NULLS LAST
    LIMIT 1;
  `;

  const { rows: lastUpdatedRes } = await query<Region & { last_updated_on: Date | null }>(
    lastUpdatedSql,
  );
  const lastUpdatedOn = lastUpdatedRes[0]?.last_updated_on ?? null;
  return {
    last_updated_on:lastUpdatedOn,
    regions: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getRegionDetailsModel = async (
  regionId: string, // Refers to region_id (stored as uuid)
): Promise<RegionDetails | null> => {
  const { rows } = await query<RegionDetails>(
    regionDetailsQuery(),
    [regionId],
  );

  const deviceSql = `
    SELECT 
      rd.device_id,
      d.latitude,
      d.longitude
    FROM region_device rd
    LEFT JOIN device d ON d.device_id = rd.device_id
    WHERE rd.region_id = $1;
  `;
  const { rows: deviceRows } = await query<{ device_id: string; latitude: string | null; longitude: string | null }>(deviceSql, [regionId]);

  //return rows[0] ?? null;

  return {
    ...rows[0] ?? null,
    devices: deviceRows,
  };
};

export const getRegionOrganizationModel = async (
  regionId: string, // Refers to region_id (stored as uuid)
): Promise<RegionOrganizations[] | null> => {
  const { rows } = await query<RegionOrganizations>(
    allRegionOrganizationQuery(),
    [regionId],
  );

  return rows ?? null;
};

export const getAllRegionCitiesModel = async ({
  page = 1,
  perPage = 10,
  regionId,
}: PaginationOptions & {
  regionId?: string;
}): Promise<RegionWithCity> => {
  const offset = (page - 1) * perPage;

  const rawSql = allRegionCitiesQuery();

  let countQuery = `SELECT COUNT(*) FROM ( ${rawSql} )`;
  let dataQuery = `
   SELECT * FROM ( ${rawSql} ) AS final_result
    LIMIT  $2
    OFFSET $3
  `;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    regionId ? [regionId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<RegionWithCity>(dataQuery, [
    regionId,
    perPage,
    offset,
  ]);

  return {
    regionCities: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllRegionFacilitiesModel = async ({
  page = 1,
  perPage = 10,
  regionId,
}: PaginationOptions & {
  regionId?: string;
}): Promise<RegionWithFacilities> => {
  const offset = (page - 1) * perPage;

  const rawSql = regionFacilitiesByRegionId();

  let countQuery = `SELECT COUNT(*) FROM ( ${rawSql} )`;
  let dataQuery = `
   SELECT * FROM ( ${rawSql} ) AS final_result
    LIMIT  $2
    OFFSET $3
  `;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    regionId ? [regionId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<RegionWithFacilities>(
    dataQuery,
    [regionId, perPage, offset],
  );

  return {
    regionFacilities: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllRegionDevicesModel = async ({
  page = 1,
  perPage = 10,
  regionId,
}: PaginationOptions & {
  regionId?: string;
}): Promise<RegionWithDevices> => {
  const offset = (page - 1) * perPage;

  const rawSql = allRegionDeviceQuery();

  let countQuery = `SELECT COUNT(*) FROM ( ${rawSql} )`;
  let dataQuery = `
   SELECT * FROM ( ${rawSql} ) AS final_result
    LIMIT  $2
    OFFSET $3
  `;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    regionId ? [regionId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<RegionWithDevices>(
    dataQuery,
    [regionId, perPage, offset],
  );

  return {
    regionDevices: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllRegionOrganizationModel = async ({
  page = 1,
  perPage = 10,
  regionId,
}: PaginationOptions & {
  regionId?: string;
}): Promise<RegionWithOrganization> => {
  const offset = (page - 1) * perPage;
  const rawSql = allRegionOrganizationQuery();

  let countQuery = `SELECT COUNT(*) FROM ( ${rawSql} )`;
  let dataQuery = `
   SELECT * FROM ( ${rawSql} ) AS final_result
    LIMIT  $2
    OFFSET $3
  `;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    regionId ? [regionId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<RegionWithOrganization>(
    dataQuery,
    [regionId, perPage, offset],
  );

  return {
    regionOrganizations: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};
export const getRegionIdByNameModel = async (
  name: string,
): Promise<Region> => {
  const sql = `
    SELECT
      region_id AS id,
      name,
      comments,
      created_at,
      last_updated_at
    FROM region
    WHERE name = $1;
  `;
  const { rows } = await query<Region>(sql, [name]);
  return rows[0] ?? null;
};

export const getAllExportRegionsModel = async () => {
  let sqlQuery = allRegionsQuery();

  const { rows } = await query(sqlQuery);

  return rows;
};

export const getAllExportRegionOrganizationModel = async (
  regionId: string,
) => {
  let sqlQuery = allRegionOrganizationQuery();

  const { rows } = await query(sqlQuery, [regionId]);

  return rows;
};

export const getAllExportRegionCitiesModel = async (
  regionId: string,
) => {
  let sqlQuery = allRegionCitiesQuery();

  const { rows } = await query(sqlQuery, [regionId]);

  return rows;
};

export const getAllExportRegionFacilityModel = async (
  regionId: string,
) => {
  let sqlQuery = allRegionFacilityQuery();

  const { rows } = await query(sqlQuery, [regionId]);

  return rows;
};

export const getAllExportRegionDeviceModel = async (
  regionId: string,
) => {
  let sqlQuery = allRegionDeviceQuery();

  const { rows } = await query(sqlQuery, [regionId]);

  return rows;
};

export const updateRegionModel = async (
  regionId: string,
  data: any,
) => {
  const checkQuery = `
    SELECT region_id 
    FROM region 
    WHERE LOWER(name) = LOWER($1) 
      AND region_id != $2
    LIMIT 1
  `;
  const existing = await query(checkQuery, [data.name, regionId]);

  if (existing.rows.length > 0) {
    throw new Error("Region with this name already exists");
  }

  const sqlQuery = updateRegionQuery();

  await query(sqlQuery, [
    data.name,
    data.comments,
    regionId,
  ]);
};

export const deleteRegionDeviceByDeviceIDModel = async (
  deviceId: string,
) => {
  await query(deleteRegionDeviceByDeviceIDQuery(), [
    deviceId,
  ]);
};

export const storeRegionDeviceModel = async (
  deviceId: string,
  regionId: string,
) => {
  await query(storeRegionDeviceQuery(), [
    deviceId,
    regionId,
  ]);
};
