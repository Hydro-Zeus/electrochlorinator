// src/models/city.model.ts
import { query } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import {
  allCityDeviceQuery,
  allCityFacilityQuery,
  allCityOrganizationQuery,
  cityDetailsQuery,
  deleteCityDeviceByDeviceIDQuery,
  exportAllCityQuery,
  getCityIdByNameQuery,
  storeCityDeviceQuery,
  updateCityQuery,
} from "../utils/queryHelper.js";

/* ------------------------------------------------------------------
   Interfaces – aligned with new schema
------------------------------------------------------------------ */

export interface City {
  id: string; // maps to city_id
  name: string;
  region_id: string;
  comments: string | null;
  created_at: Date;
  last_updated_at: Date;
}

export interface CityWithRegionName extends City {
  region_name: string | null;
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

export interface CitiesListResult {
  last_updated_on:Date | null;
  cities: CityWithRegionName[];
  pagination: PaginationResult;
}

export interface CityDetails {
  city_id: string;
  city_name: string;
  region_name: string;
  created_at: string;
  last_updated_at: string | null;
  total_facilities: string | null;
  total_device: string | null;
  total_active_devices: string | null;
  total_inactive_devices: string | null;
  total_variants: string | null;
  total_sub_categories: string | null;
  total_categories: string | null;
  total_organizations: string | null;
  devices?: { device_id: string; latitude: string | null; longitude: string | null }[];
}

export interface CityOrganization {
  organization_id: string;
  organization_name: string;
  total_device: string;
  total_facility: string;
  created_at: string;
  last_updated_at: string;
}

export interface CityOrganizationListResult {
  cityOrganizations: CityOrganization[];
  pagination: PaginationResult;
}

export interface CityWithfacilities {
  cityFacilities: any[];
  pagination: PaginationResult;
}
export interface CityWithDevices {
  cityDevices: any[];
  pagination: PaginationResult;
}

/* ------------------------------------------------------------------
   Model functions
------------------------------------------------------------------ */

/** Insert a city (or return existing one, case‑insensitive). */
export const createCityModel = async (
  name: string,
  region_id: string,
  comments: string | null = null,
): Promise<City> => {
  const normalized = name.trim().toLowerCase();

  // 1️⃣ lookup
  const lookupSql = `
    SELECT
      city_id          AS id,
      name,
      region_id,
      comments,
      created_at,
      last_updated_at
    FROM city
    WHERE LOWER(name) = $1
    LIMIT 1;
  `;
  const existing = await query<City>(lookupSql, [
    normalized,
  ]);
  if (existing.rows.length) return existing.rows[0];

  // 2️⃣ insert
  const insertSql = `
    INSERT INTO city (name, region_id, comments)
    VALUES ($1, $2, $3)
    RETURNING
      city_id          AS id,
      name,
      region_id,
      comments,
      created_at,
      last_updated_at;
  `;
  const { rows } = await query<City>(insertSql, [
    normalized,
    region_id,
    comments,
  ]);
  return rows[0];
};

export const findCityByNameAndRegion = async (
  name: string,
  region_id: string,
): Promise<City | null> => {
  const normalized = name.trim().toLowerCase();

  const sql = `
    SELECT
      city_id          AS id,
      name,
      region_id,
      comments,
      created_at,
      last_updated_at
    FROM city
    WHERE LOWER(name) = $1
      AND region_id = $2
    LIMIT 1;
  `;

  const { rows } = await query<City>(sql, [normalized, region_id]);
  return rows.length ? rows[0] : null;
};


/** Paginated list of cities with region names. */
export const getAllCitiesModel = async (
  // This type definition is exactly what's needed for regionId: string | undefined
  {
    page = 1,
    perPage = 10,
    regionId,
  }: PaginationOptions & { regionId?: string },
): Promise<CitiesListResult & { last_updated_on: Date | null }> => {
  // ... rest of your model logic remains the same ...
  // It correctly handles `regionId` as a string for UUID.
  const offset = (page - 1) * perPage;

  let countQuery = `SELECT COUNT(*) FROM city`;
  let dataQuery = `
    SELECT
      c.city_id          AS id,
      c.name,
      c.region_id,
      c.comments,
      c.created_at,
      c.last_updated_at,
      r.name             AS region_name,
	(SELECT COUNT(DISTINCT(oc.organization_id)) FROM organization_city AS oc WHERE oc.city_id = c.city_id) AS total_organizations,
	(SELECT COUNT(DISTINCT(cf.facility_id)) FROM city_facility AS cf WHERE cf.city_id = c.city_id) AS total_facilities,
	(SELECT COUNT(DISTINCT(cd.device_id)) FROM city_device AS cd WHERE cd.city_id = c.city_id) AS total_devices
    FROM city       AS c
    LEFT JOIN region AS r ON r.region_id = c.region_id
  `;
  const queryParams: (string | number)[] = [];
  let paramIndex = 1;

  if (regionId) {
    countQuery += ` WHERE region_id = $${paramIndex}`;
    dataQuery += ` WHERE c.region_id = $${paramIndex}`;
    queryParams.push(regionId);
    paramIndex++;
  }

  dataQuery += `
    ORDER BY c.name ASC
    LIMIT  $${paramIndex}
    OFFSET $${paramIndex + 1}
  `;
  queryParams.push(perPage, offset);

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    regionId ? [regionId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<CityWithRegionName>(
    dataQuery,
    queryParams,
  );

  let lastUpdatedSql = `
  SELECT 
    c.city_id,
    c.name,
    COALESCE(c.last_updated_at, c.created_at) AS last_updated_on
  FROM city c
`;
const lastUpdatedParams: (string)[] = [];

if (regionId) {
  lastUpdatedSql += ` WHERE c.region_id = $1`;
  lastUpdatedParams.push(regionId);
}

lastUpdatedSql += ` ORDER BY COALESCE(c.last_updated_at, c.created_at) DESC LIMIT 1`;

const lastUpdatedRes = await query<{
  city_id: string;
  name: string;
  last_updated_on: Date | null;
}>(lastUpdatedSql, lastUpdatedParams);

const lastUpdatedRow = lastUpdatedRes.rows[0]?.last_updated_on ?? null;

  return {
    last_updated_on: lastUpdatedRow,   
    cities: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getCityDetailsMode = async (
  cityId: string, // Refers to device_id (stored as uuid)
): Promise<CityDetails | null> => {
  const { rows } = await query<CityDetails>(
    cityDetailsQuery(),
    [cityId],
  );

  const deviceSql = `
    SELECT 
      rd.device_id,
      d.latitude,
      d.longitude
    FROM city_device rd
    LEFT JOIN device d ON d.device_id = rd.device_id
    WHERE rd.city_id = $1;
  `;
  const { rows: deviceRows } = await query<{ device_id: string; latitude: string | null; longitude: string | null }>(deviceSql, [cityId]);

  //return rows[0] ?? null;
  return {
    ...rows[0] ?? null,
    devices: deviceRows,
  };
};

export const getAllCityOrganizationModel = async ({
  page = 1,
  perPage = 10,
  cityId,
}: any): Promise<CityOrganizationListResult> => {
  const offset = (page - 1) * perPage;

  const rawSQl = allCityOrganizationQuery();

  // total count
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) FROM ( ${rawSQl} )`,
    [cityId],
  );
  const totalItems = Number(cnt[0].count);

  // page results
  const { rows } = await query<any>(
    ` SELECT * FROM ( ${rawSQl} ) AS final_result LIMIT $2 OFFSET $3`,
    [cityId, perPage, offset],
  );

  return {
    cityOrganizations: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllCityFacilitiesModel = async ({
  page = 1,
  perPage = 10,
  cityId,
}: PaginationOptions & {
  cityId?: string;
}): Promise<CityWithfacilities> => {
  const offset = (page - 1) * perPage;

  const rawSql = allCityFacilityQuery();

  let countQuery = `SELECT COUNT(*) FROM ( ${rawSql} )`;
  let dataQuery = `
   SELECT * FROM ( ${rawSql} ) AS final_result
    LIMIT  $2
    OFFSET $3
  `;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    cityId ? [cityId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<CityWithfacilities>(
    dataQuery,
    [cityId, perPage, offset],
  );

  return {
    cityFacilities: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};
export const getAllCityDevicesModel = async ({
  page = 1,
  perPage = 10,
  cityId,
}: PaginationOptions & {
  cityId?: string;
}): Promise<CityWithDevices> => {
  const offset = (page - 1) * perPage;

  const rawSql = allCityDeviceQuery();

  let countQuery = `SELECT COUNT(*) FROM ( ${rawSql} )`;
  let dataQuery = `
   SELECT * FROM ( ${rawSql} ) AS final_result
    LIMIT  $2
    OFFSET $3
  `;

  const { rows: cnt } = await query<{ count: string }>(
    countQuery,
    cityId ? [cityId] : [],
  );
  const totalItems = Number(cnt[0].count);

  const { rows } = await query<CityWithDevices>(dataQuery, [
    cityId,
    perPage,
    offset,
  ]);

  return {
    cityDevices: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getCityIdByNameModel = async (
  name: string,
): Promise<City> => {
  const sql = getCityIdByNameQuery();
  const { rows } = await query<City>(sql, [name]);
  return rows[0] ?? null;
};

export const getAllExportCityOrganizationModel = async (
  cityId: string,
) => {
  const sqlQuery = allCityOrganizationQuery();

  const { rows } = await query(sqlQuery, [cityId]);

  return rows;
};

export const getAllExportCityFacilityModel = async (
  cityId: string,
) => {
  const sqlQuery = allCityFacilityQuery();

  const { rows } = await query(sqlQuery, [cityId]);

  return rows;
};

export const getAllExportCityDeviceModel = async (
  cityId: string,
) => {
  const sqlQuery = allCityDeviceQuery();

  const { rows } = await query(sqlQuery, [cityId]);

  return rows;
};

export const getAllExportCitiesModel = async () => {
  let dataQuery = exportAllCityQuery();

  const { rows } = await query(dataQuery);

  return rows;
};

export const updateCityModel = async (
  cityId: string,
  data: any,
) => {
  const checkQuery = `SELECT city_id FROM city WHERE name = $1 AND city_id != $2`;
    const existing = await query(checkQuery, [data.name, cityId]);

    if (existing.rows.length > 0) {
      throw new Error("City with this name already exists");
    }
  const sqlQuery = updateCityQuery();

  await query(sqlQuery, [
    data.name,
    data.comments,
    data.region_id,
    cityId,
  ]);
};

export const deleteCityDeviceByDeviceIDModel = async (
  deviceId: string,
) => {
  await query(deleteCityDeviceByDeviceIDQuery(), [
    deviceId,
  ]);
};

export const storeCityDeviceModel = async (
  deviceId: string,
  cityId: string,
) => {
  await query(storeCityDeviceQuery(), [deviceId, cityId]);
};
