import { query } from "../db";
import { ApiError } from "../utils/ApiError";
import { PoolClient } from "pg"; // Import PoolClient for transactions
import {
  allDeviceModesQuery,
  allDeviceProtocolQuery,
  deleteOrganizationDeviceByDeviceIDQuery,
  deviceByIdQuery,
  deviceDetailsQuery,
  deviceInfoQuery,
  deviceLatestDataQuery,
  deviceMPDataQuery,
  deviceMPRawDataQuery,
  exportAllDevices,
  getDeviceCountPerMonthQuery,
  getDeviceParamStatsQuery,
  graphDataQuery,
  lastTenDeviceParamsQuery,
  mpDeviceDataQuery,
  mpDeviceRawDataQuery,
  storeOrganizationDeviceQuery,
  updateDeviceInfoQuery,
  updateDeviceQuery,
} from "../utils/queryHelper";

/* ──────────────────────────────────────────────────────────
   Lookup‑table interfaces (IDs are already PK names)
─────────────────────────────────────────────────────────── */

export interface Organization {
  id: string;
  name: string;
}
export interface Facility {
  id: string;
  name: string;
}
export interface Region {
  id: string;
  name: string;
}
export interface City {
  id: string;
  name: string;
}
export interface Category {
  id: string;
  name: string;
}
export interface Subcategory {
  id: string;
  name: string;
  category_id: string;
}
export interface Variant {
  id: string;
  name: string;
  sub_category_id: string;
}

export interface DeviceId {
  device_id: string;
}

/* ──────────────────────────────────────────────────────────
   1️⃣  𝘍𝘦𝘵𝘤𝘩 drop‑downs for the “Tag Device” form
─────────────────────────────────────────────────────────── */

export interface DeviceFormData {
  organizations: Organization[];
  facilities: Facility[];
  regions: Region[];
  cities: City[];
  categories: Category[];
  subcategories: Subcategory[];
  variants: Variant[];
  devices: DeviceId[]; // un‑tagged device list (hardware_id)
  modes: any;
  protocols: any;
}

export interface EntityStats {
  totActiveDevices: number;
  totInActiveDevices: number;
  totalCategory: number;
  totalSubCategory: number;
  totalVariant: number;
  totalCity: number;
  totalRegion: number;
  totalFacilities: number;
  totalOrganization: number;
  totalSuperadmin: number;
  totalAdmins: number;
  totalTechnicians: number;
  totalAnalysts: number;
  totalactiveDevicesLast24h: number;
  totalinActiveDevicesLast24h: number;
  totDevices: number;
  totalNontagged:number;
  totaltagged:number;
  regionPercentageChange:number;
  cityPercentageChange:number;
  organisationPercentageChange:number;
  facilityPercentageChange:number;
  totalDevicesSuperadmin:number;
  totalDevicesAdmins:number;
  totalDevicesAnalysts:number;
  totalDevicesTechnicians:number;
}

export interface Device {
  // This represents the base device table columns
  device_id: string;
  facility_id: string;
  tag_id: string; // From device_tag table (can be '1' or '2')
  status_id: string; // From status_type (assuming string from previous fixes)
  variant_id: string | null; // UUID, can be null
  hardware_id: string | null;
  version: string | null;
  firmware_version: string | null;
  latitude: number | null;
  longitude: number | null;
  comments: string | null;
  created_at: Date;
  last_updated_at: Date | null;
  tagged_at: Date | null; // From device table
  is_verified: boolean | null;
  last_pinged_at: Date | null;
}

export interface DeviceDisplayWithNames extends Device {
  organization_id: string; // Assuming organization_id comes from facility
  organization_name: string;
  facility_name: string;
  region_name: string;
  city_name: string;
  category_name: string | null; // For device_variant -> category
  subcategory_name: string | null; // For device_variant -> subcategory
  variant_name: string | null; // From variant table
  status_name: string; // From status_type
  tag_name: string; // From device_tag
}

export interface DevicesListResult {
  last_updated_on: Date | null;
  devices: Device[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
    currentCount: number; // ADD THIS LINE
  };
}

export enum DeviceParams {
  ph = "ph",
  chlorine = "chlorine",
  tds = "tds",
  temperature = "temperature",
  conductivity = "conductivity",
}

export type GraphPoints = {
  x: string;
  y: string;
};

export type GraphResponse = {
  name: string;
  data: GraphPoints;
};

export interface TagDeviceParams {
  deviceId: string; // This is the hardware_id
  facilityId: string;
  variantId: string;
  statusId: number;
  tagId: number;
  longitude?: string | null;
  latitude?: string | null;
  comments?: string | null;
}

export interface TaggedDeviceRow {
  device_id: string; // This would be hardware_id from DB
  facility_id: string | null;
  variant_id: string | null;
  status_id: number | null;
  tag_id: string | null;
  comments: string | null;
  created_at: Date;
  tagged_at: Date | null;
  last_updated_at: Date;
  // Add mode and protocol if they exist in the device table and you want them returned
  mode: string | null;
  protocol: string | null;
}

export interface DeviceRecord {
  device_id: string; // Maps to hardware_id
  comments: string | null;
  created_at: Date;
  tagged_at: Date | null;
  last_updated_at: Date;
  status_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  region_name: string | null;
  city_name: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  variant_name: string | null;
  tag_id?: string; // Include tag_id for frontend logic (e.g., "Not Tagged" display)
}

export interface DeviceListResult {
  last_updated_on: Date | null;
  devices: DeviceRecord[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
}

export interface PaginationOptions {
  page?: number;
  perPage?: number;
  search?: string;
  tagged?: boolean; // For devices
  variant_id?: string | null;
  status?: string | null;
  categroie_id?: string | null;
  role_id?: string | null;
}

interface GetAllDevicesModelParams
  extends PaginationOptions {
  // `tagged` and `search` are already in PaginationOptions
}

export interface DeviceFullInfo extends DeviceRecord {
  longitude: string | null;
  latitude: string | null;
  tag_name: string | null;
  mode: string | null; // NEW
  protocol: string | null; // NEW
  mode_id: string | null;
}

export interface DashboardFullInfo {
  latitude: number | null;
  longitude: number | null;
}

export interface DeviceDetails {
  s_no: string;
  device_id: string;
  hardware_id: string;
  longitude: number | null;
  latitude: number | null;
  comments: string | null;
  mode_id: string | null;
  created_at: string; // ISO date string
  tagged_at: string | null;
  last_updated_at: string | null;
  last_pinged_at: string | null;
  tag_name: string | null;
  is_verified: string | null;
  status_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  region_name: string | null;
  city_name: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  variant_name: string | null;
  ph: string | null;
  chlorine: string | null;
  tds: string | null;
  temperature: string | null;
  conductivity: string | null;
  sensor_id: string | null;
  afe_id: string | null;
  mac_id: string | null;
  entry_date: string | null;
  entry_time: string | null;
  version: string | null;
  firmware_version: string | null;
  mode_name: string | null;
  protocol_name: string | null;
  sub_category_name: string | null;
}

export interface DeviceMPRawDetails {
  s_no: string;
  device_id: string;
  hardware_id: string;
  longitude: number | null;
  latitude: number | null;
  comments: string | null;
  mode_id: string | null;
  created_at: string; // ISO date string
  r11: string;
  r12: string;
  r13: string;
  r14: string;
  r21: string;
  r22: string;
  r23: string;
  r24: string;
  r31: string;
  r32: string;
  r33: string;
  r34: string;
  t1: string;
  t2: string;
  c1: string;
  c2: string;
  r11_2w: string;
  r12_2w: string;
  r33_2w: string;
  r34_2w: string;
  ph: string | null;
  chlorine: string | null;
  tds: string | null;
  temperature: string | null;
  conductivity: string | null;
  sensor_id: string | null;
  afe_id: string | null;
  mac_id: string | null;
  entry_date: string | null;
  entry_time: string | null;
}

export interface DeviceMetricRecord {
  data_id: number;
  device_id: string; // Maps to hardware_id
  ph: number;
  chlorine: number;
  tds: number;
  temperature: number;
  conductivity: number;
  created_at: Date;
}

export interface DeviceRawMetricRecord {
  data_id: number;
  device_id: string; // Maps to hardware_id
  r11: string;
  r12: string;
  r13: string;
  r14: string;
  r21: string;
  r22: string;
  r23: string;
  r24: string;
  r31: string;
  r32: string;
  r33: string;
  r34: string;
  t1: string;
  t2: string;
  c1: string;
  c2: string;
  r11_2w: string;
  r12_2w: string;
  r33_2w: string;
  r34_2w: string;
  ph: string;
  chlorine: string;
  tds: string;
  temperature: string;
  conductivity: string;
  created_at: Date;
}

export interface GetDeviceLastTenRawDataParams {
  deviceId: string[];
  lastInterval?: number;
  rangeFrom?: any;
  rangeTo?: any;
  paramType?: string;
  page: number;
  limit: number;
}

export interface DeviceMetricListResult {
  data: DeviceMetricRecord[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
}

export interface PaginatedResult<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const fetchDeviceFormDataModel =
  async (): Promise<DeviceFormData> => {
    const queries: Record<keyof DeviceFormData, string> = {
      organizations: `SELECT organization_id AS id, name
                    FROM organization ORDER BY name`,
      facilities: `SELECT facility_id     AS id, name
                    FROM facilities ORDER BY name`, // All facilities initially
      regions: `SELECT region_id       AS id, name
                    FROM region ORDER BY name`,
      cities: `SELECT city_id         AS id, name
                    FROM city ORDER BY name`,
      categories: `SELECT category_id     AS id, name
                    FROM category ORDER BY name`,
      subcategories: `SELECT sub_category_id AS id,
                           name,
                           category_id
                    FROM sub_category ORDER BY name`,
      variants: `SELECT variant_id      AS id,
                           name,
                           sub_category_id
                    FROM variant ORDER BY name`,
      // Fetch only untagged devices to be selected for tagging
      devices: `SELECT hardware_id,  device_id -- Alias to device_id for frontend dropdown
            FROM device
            WHERE tag_id = 2 -- 'untagged' status
            ORDER BY created_at DESC`,
      modes: `SELECT mode_id  AS id,
                    name
                    FROM device_mode`,
      protocols: `SELECT protocol_id AS id,
                name
                FROM device_protocol`,
    };

    const data: Partial<DeviceFormData> = {};
    for (const key in queries) {
      // @ts-ignore – keyof safeguard above
      const { rows } = await query(queries[key]);
      // @ts-ignore – typed assignment
      data[key] = rows;
    }

    return data as DeviceFormData;
  };

/* ──────────────────────────────────────────────────────────
   2️⃣  “Tag” a device  →  update + guard against double‑tag
─────────────────────────────────────────────────────────── */

export const tagDeviceModel = async (
  {
    deviceId, // maps to hardware_id in DB
    facilityId,
    variantId,
    statusId,
    tagId,
    longitude = null,
    latitude = null,
    comments = null,
  }: TagDeviceParams,
  client?: PoolClient, // Allow passing an optional transaction client
): Promise<TaggedDeviceRow> => {
  const sql = updateDeviceQuery();

  const runner = client ? client.query.bind(client) : query; // Use provided client or global query
  const { rows, rowCount } = await runner<TaggedDeviceRow>(
    sql,
    [
      facilityId,
      variantId,
      statusId,
      tagId,
      longitude,
      latitude,
      comments,
      deviceId, // This is the hardware_id
    ],
  );

  if (rowCount === 0)
    throw new ApiError(
      400,
      "Device ID is already tagged or does not exist in untagged state.",
    );

  return rows[0];
};

export const updateDeviceModel = async (
  deviceId: string,
  data: any,
) => {
  const {
    organizationId,
    facilityId,
    regionId,
    cityId,
    comments,
  } = data;

  if (
    !deviceId ||
    !organizationId ||
    !facilityId ||
    !regionId ||
    !cityId ||
    !comments
  ) {
    throw new ApiError(
      400,
      "All required fields must be provided",
    );
  }

  const updatedDevice = await query(
    `UPDATE device
    SET comments = $1,
        last_updated_at = NOW()
    WHERE device_id = $2;
    `,
    [comments, deviceId],
  );

  if (updatedDevice.rowCount === 0) {
    throw new ApiError(404, "Device not found");
  }

  await query(
    `
    UPDATE organization_device
    SET organization_id = $1
    WHERE device_id = $2;
    `,
    [organizationId, deviceId],
  );

  // region_device
  await query(
    `
    UPDATE region_device
    SET region_id = $1
    WHERE device_id = $2;
    `,
    [regionId, deviceId],
  );

  // city_device
  await query(
    `
    UPDATE city_device
    SET city_id = $1
    WHERE device_id = $2;
    `,
    [cityId, deviceId],
  );

  // facility_device
  await query(
    `
    UPDATE facility_device
    SET facility_id = $1
    WHERE device_id = $2;
    `,
    [facilityId, deviceId],
  );

  return updatedDevice.rows[0];
};

/* ──────────────────────────────────────────────────────────
   3️⃣  Paginated device list   (tagged vs un‑tagged)
─────────────────────────────────────────────────────────── */

export const getAllDevicesModel = async ({
  page = 1,
  perPage = 10,
  tagged, // boolean: true for 'tagged', false for 'untagged'
  search, // string: search query
  variant_id,
  status,
  categroie_id,
  role_id
}: GetAllDevicesModelParams): Promise<
  DevicesListResult & { last_updated_on: Date | null }
> => {
  const offset = (page - 1) * perPage;
  const conditions: string[] = [];
  const queryParamsForWhere: (string | boolean)[] = [];
  let whereParamCount = 1;

  // IMPORTANT: Tag filtering logic. '1' for tagged, '2' for untagged.
  if (tagged !== undefined) {
    if (tagged === true) {
      conditions.push(`d.tag_id = $${whereParamCount}`); // Filter for TAGGED devices (tag_id = '1')
      queryParamsForWhere.push("1");
    } else {
      conditions.push(`d.tag_id = $${whereParamCount}`); // Filter for UNTAGGED devices (tag_id = '2')
      queryParamsForWhere.push("2");
    }
    whereParamCount++;
  }

  if (search) {
    // Search across relevant columns from device and joined tables
    conditions.push(
      `(d.device_id ILIKE $${whereParamCount}
      OR d.comments ILIKE $${whereParamCount}
      OR f.name ILIKE $${whereParamCount} -- Facility name
      OR o.name ILIKE $${whereParamCount} -- Organization name
      OR c.name ILIKE $${whereParamCount} -- City name
      OR r.name ILIKE $${whereParamCount} -- Region name
      OR cat.name ILIKE $${whereParamCount} -- Category name
      OR scat.name ILIKE $${whereParamCount} -- Subcategory name
      OR v.name ILIKE $${whereParamCount} -- Variant name
      OR st.name ILIKE $${whereParamCount} -- Device Status name
      OR dt.name ILIKE $${whereParamCount})`, // Device Tag name
    );
    queryParamsForWhere.push(`%${search}%`);
    whereParamCount++;
  }
  //console.log('asdfasdfasdfasdfasd-....',variant_id)
  if (variant_id ) {
    conditions.push(`d.variant_id = $${whereParamCount}`);
    queryParamsForWhere.push(variant_id);
    whereParamCount++;
  }

  if (status ) {
    conditions.push(`d.status_id  = ${status}`);
  }

  if (categroie_id ) {
    conditions.push(`cat.category_id = $${whereParamCount}`);
    queryParamsForWhere.push(categroie_id);
    whereParamCount++;
  }

  if (role_id ) {
    conditions.push(`u.role_id = $${whereParamCount}`);
    queryParamsForWhere.push(role_id);
    whereParamCount++;
  }

  let whereClause = "";
  if (conditions.length > 0) {
    whereClause = `WHERE ${conditions.join(" AND ")}`;
  }

  // Combine query parameters: WHERE clause parameters first, then LIMIT, then OFFSET.
  // This order is crucial for how node-postgres binds parameters ($1, $2, etc.).
  const finalQueryParams: (string | number | boolean)[] = [
    ...queryParamsForWhere,
    perPage, // This will be the LIMIT parameter
    offset, // This will be the OFFSET parameter
  ];

  // Parameter indices for LIMIT and OFFSET based on how many WHERE params were added.
  // E.g., if 0 WHERE params, LIMIT is $1, OFFSET is $2.
  // If 1 WHERE param ($1), LIMIT is $2, OFFSET is $3.
  const limitParamIndex = queryParamsForWhere.length + 1;
  const offsetParamIndex = queryParamsForWhere.length + 2;

  // --- COUNT Query ---
  const countSql = `
    SELECT COUNT(d.device_id)
    FROM device d
    LEFT JOIN facilities f ON d.facility_id = f.facility_id
    LEFT JOIN organization o ON f.organization_id = o.organization_id
    LEFT JOIN organization_city oc ON o.organization_id = oc.organization_id -- Link Organization to City
    LEFT JOIN city c ON oc.city_id = c.city_id
    LEFT JOIN region r ON c.region_id = r.region_id
    LEFT JOIN status_type st ON d.status_id = st.status_id -- Join to device_status for status_name
    LEFT JOIN device_tag dt ON d.tag_id = dt.tag_id
    LEFT JOIN device_mode dm ON dm.mode_id = d.mode_id
    LEFT JOIN variant v ON d.variant_id = v.variant_id
    LEFT JOIN sub_category scat ON v.sub_category_id = scat.sub_category_id -- Link Variant to Subcategory
    LEFT JOIN category cat ON scat.category_id = cat.category_id -- Link Subcategory to Category
    LEFT JOIN device_user du ON du.device_id = d.device_id
    LEFT JOIN users u ON u.user_id = du.user_id
    ${whereClause}
  `;

  const countRes = await query<{ count: string }>(
    countSql,
    queryParamsForWhere,
  );
  const totalItems = parseInt(countRes.rows[0].count);

  // --- DATA Query ---
  const dataSql = `
    SELECT
        d.device_id,
        d.facility_id,
        d.tag_id,
        d.status_id,
        d.variant_id,
        d.hardware_id,
        d.version,
        d.firmware_version,
        d.latitude,
        d.longitude,
        d.comments,
        d.created_at,
        d.last_updated_at,
        d.tagged_at,
        d.is_verified,
        d.last_pinged_at,
        dm.name AS mode_name,
        f.name AS facility_name,
        f.organization_id, -- Used to link to organization table
        o.name AS organization_name,
        c.name AS city_name,
        r.name AS region_name,
        st.name AS status_name, -- From device_status table
        dt.name AS tag_name,    -- From device_tag table
        v.name AS variant_name,
        cat.name AS category_name,
        scat.name AS subcategory_name,
        u.role_id AS role_id
     FROM device d
     LEFT JOIN facilities f ON d.facility_id = f.facility_id
     LEFT JOIN organization o ON f.organization_id = o.organization_id
     LEFT JOIN organization_city oc ON o.organization_id = oc.organization_id -- CRITICAL: Correct way to join organization to city
     LEFT JOIN city c ON oc.city_id = c.city_id
     LEFT JOIN region r ON c.region_id = r.region_id
     LEFT JOIN device_status st ON d.status_id = st.status_id -- Corrected table name based on your schema
     LEFT JOIN device_tag dt ON d.tag_id = dt.tag_id
     LEFT JOIN device_mode dm ON dm.mode_id = d.mode_id
     LEFT JOIN variant v ON d.variant_id = v.variant_id
     LEFT JOIN sub_category scat ON v.sub_category_id = scat.sub_category_id -- CRITICAL: Correct join order & column
     LEFT JOIN category cat ON scat.category_id = cat.category_id -- CRITICAL: Correct join order & column
     LEFT JOIN device_user du ON du.device_id = d.device_id
     LEFT JOIN users u ON u.user_id = du.user_id
     ${whereClause}
     ORDER BY d.created_at DESC
     LIMIT $${limitParamIndex} OFFSET $${offsetParamIndex}
  `;

  const dataRes = await query<DeviceDisplayWithNames>(
    dataSql,
    finalQueryParams,
  );

  const currentCount = dataRes.rows.length;
  const totalPages = Math.ceil(totalItems / perPage);

  const lastUpdatedSql = `
    SELECT 
    COALESCE(d.last_updated_at, d.created_at) AS last_updated_on
    FROM device d
    WHERE d.last_updated_at IS NOT NULL OR d.created_at IS NOT NULL
    ORDER BY COALESCE(d.last_updated_at, d.created_at) DESC NULLS LAST
    LIMIT 1;
  `;

  const { rows: lastUpdatedRes } = await query<
    Region & { last_updated_on: Date | null }
  >(lastUpdatedSql);
  const lastUpdatedOn =
    lastUpdatedRes[0]?.last_updated_on ?? null;

  return {
    last_updated_on: lastUpdatedOn,
    devices: dataRes.rows,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      perPage,
      currentCount,
    },
  };
};

/* ──────────────────────────────────────────────────────────
   4️⃣  Single device by ID   (same joins)
─────────────────────────────────────────────────────────── */

export const getDeviceByIdModel = async (
  deviceId: string, // This refers to hardware_id
): Promise<DeviceRecord | null> => {
  const { rows } = await query<DeviceRecord>(
    deviceByIdQuery(),
    [deviceId],
  );
  return rows[0] ?? null;
};

/* ──────────────────────────────────────────────────────────
   5️⃣  List of *untagged* device IDs (for dropdowns)
─────────────────────────────────────────────────────────── */

export const getAllUntaggedDeviceIdsModel = async ({
  page = 1,
  perPage = 10,
}: {
  page?: number;
  perPage?: number;
}): Promise<{
  deviceIds: DeviceId[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
}> => {
  const offset = (page - 1) * perPage;

  /* count */
  // Note: If tag_id is always 1 or 2, then tag_id IS NULL should be tag_id = 2
  // Assuming tag_id 2 means untagged based on device_tag table
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) FROM device WHERE tag_id = 2`,
  );
  const totalItems = Number(cnt[0].count);

  /* list */
  const { rows } = await query<DeviceId>(
    `SELECT hardware_id AS device_id -- Alias hardware_id to device_id
     FROM device
     WHERE tag_id = 2
     ORDER BY created_at DESC
     LIMIT $1 OFFSET $2`,
    [perPage, offset],
  );

  return {
    deviceIds: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getDeviceInfoModel = async (
  deviceId: string, // Refers to hardware_id (stored as VARCHAR or TEXT)
): Promise<DeviceFullInfo | null> => {
  const { rows } = await query<DeviceFullInfo>(
    deviceInfoQuery(),
    [deviceId],
  );

  return rows[0] ?? null;
};

export const getDeviceDetailsModel = async (
  deviceId: string, // Refers to device_id (stored as uuid)
): Promise<DeviceDetails[] | null> => {
  const { rows } = await query<DeviceDetails>(
    deviceDetailsQuery(),
    [deviceId],
  );

  return rows ?? null;
};

export const getDeviceMPDetailModel = async (
  deviceId: string, // Refers to device_id (stored as uuid)
): Promise<DeviceDetails[] | null> => {
  const { rows } = await query<DeviceDetails>(
    deviceMPDataQuery(),
    [deviceId],
  );

  return rows ?? null;
};

export const getDeviceMPRawDetailModel = async (
  deviceId: string, // Refers to device_id (stored as uuid)
): Promise<DeviceMPRawDetails[] | null> => {
  const { rows } = await query<DeviceMPRawDetails>(
    deviceMPRawDataQuery(),
    [deviceId],
  );

  return rows ?? null;
};

export const getDeviceLatestDataModel = async (
  deviceId: string,
): Promise<DeviceMetricRecord | null> => {
  const device_details = await query(
    `select mode_id from device where device_id = $1`,
    [deviceId],
  );
  const mode_id = device_details.rows[0].mode_id;
  let table_name = "";
  const selectedColumns = [
    "data_id",
    "device_id",
    "ROUND(ph::numeric, 2) AS ph",
    "ROUND(chlorine::numeric, 2) AS chlorine",
    "ROUND(tds::numeric, 2) AS tds",
    "ROUND(temperature::numeric, 2) AS temperature",
    "ROUND(conductivity::numeric, 2) AS conductivity",
    "created_at",
  ];
  if (mode_id == "1") {
    // fetch data from mp_device_raw_data
    table_name = "mp_device_raw_data";
    const extraColumns =
      "r11 r12 r13 r14 r21 r22 r23 r24 r31 r32 r33 r34 t1 t2 c1 c2 r11_2w r12_2w r33_2w r34_2w";

    selectedColumns.push(...extraColumns.split(" "));
  } else {
    // fetch data from mp_device_data
    table_name = "mp_device_data";
  }

  const { rows } = await query<DeviceMetricRecord>(
    deviceLatestDataQuery(selectedColumns, table_name),
    [deviceId],
  );
  console.log("rowsrowsrowsrows",rows)

  return rows[0] ?? null;
};

/* ──────────────────────────────────────────────────────────
   Last 10 mp_device_data rows for a device
─────────────────────────────────────────────────────────── */

export const getDeviceLastTenDataModel = async (
  params: GetDeviceLastTenRawDataParams, // Refers to hardware_id
): Promise<PaginatedResult<DeviceMetricRecord>> => {
  let rawSql = mpDeviceDataQuery(
    params.lastInterval ?? 0, // or null if not used
    params.rangeFrom ?? null,
    params.rangeTo ?? null,
    params.paramType ?? "all",
    params.deviceId, // your table name
  );

  //rawSql += ` LIMIT 10`;
  const rawId = String(params.deviceId ?? "");
  const deviceId = rawId.replace(/[{}"]/g, ""); 

  const queryParams: any[] =  [`{${deviceId}}`];

  // const { rows } = await query<DeviceMetricRecord>(rawSql, [
  //  [params.deviceId, params.rangeFrom, params.rangeTo].filter(Boolean),
  // ]);

  if (params.rangeFrom && params.rangeTo) {
    queryParams.push(params.rangeFrom, params.rangeTo);
  }
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const offset = (page - 1) * limit;

  const paginatedSql =
    rawSql +
    ` LIMIT $${queryParams.length + 1} OFFSET $${
      queryParams.length + 2
    }`;
  const rowsResult = await query<DeviceMetricRecord>(
    paginatedSql,
    [...queryParams, limit, offset],
  );

  const countSql = `SELECT COUNT(*) AS total FROM (${rawSql}) AS count_query`;
  const countResult = await query<{ total: string }>(
    countSql,
    queryParams,
  );
  
  const total = parseInt(
    countResult.rows[0]?.total ?? "0",
    10,
  );

  return {
    rows: rowsResult.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getDeviceLastTenRawDataModel = async (
  params: GetDeviceLastTenRawDataParams, // Refers to hardware_id
): Promise<PaginatedResult<DeviceRawMetricRecord>> => {
  //let rawSql = mpDeviceRawDataQuery();
  let rawSql = mpDeviceRawDataQuery(
    params.lastInterval ?? 0,
    params.rangeFrom ?? null,
    params.rangeTo ?? null,
    params.paramType ?? "all",
    params.deviceId,
  );
  // rawSql += ` LIMIT 10`;

  const rawId = String(params.deviceId ?? "");
  const deviceId = rawId.replace(/[{}"]/g, ""); 

  const queryParams: any[] = [`{${deviceId}}`];

  if (params.rangeFrom && params.rangeTo) {
    queryParams.push(params.rangeFrom, params.rangeTo);
  }
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const offset = (page - 1) * limit;

  const paginatedSql =
    rawSql +
    ` LIMIT $${queryParams.length + 1} OFFSET $${
      queryParams.length + 2
    }`;
    
  const rowsResult = await query<DeviceRawMetricRecord>(
    paginatedSql,
    [...queryParams, limit, offset],
  );

  const countSql = `SELECT COUNT(*) AS total FROM (${rawSql}) AS count_query`;
  const countResult = await query<{ total: string }>(
    countSql,
    queryParams,
  );
  
  const total = parseInt(
    countResult.rows[0]?.total ?? "0",
    10,
  );

  return {
    rows: rowsResult.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getEntityStatsModel = async () => {
  const queries: Record<keyof EntityStats, string> = {
    totDevices: `SELECT COUNT(*) AS "totDevices" FROM device`,
    totActiveDevices: `SELECT COUNT(*) AS "totActiveDevices" FROM device AS d  WHERE d.status_id = 1`,
    totInActiveDevices: `SELECT COUNT(*) AS "totInActiveDevices" FROM device AS d WHERE d.status_id = 2`,
    totalCategory: `SELECT COUNT(*) AS "totalCategory" FROM category`,
    totalSubCategory: `SELECT COUNT(*) AS "totalSubCategory" FROM sub_category`,
    totalVariant: `SELECT COUNT(*) AS "totalVariant" FROM variant`,
    totalCity: `SELECT COUNT(*) AS "totalCity" FROM city`,
    totalRegion: `SELECT COUNT(*) AS "totalRegion" FROM region`,
    totalFacilities: `SELECT COUNT(*) AS "totalFacilities" FROM facilities`,
    totalOrganization: `SELECT COUNT(*) AS "totalOrganization" FROM organization`,
    totalSuperadmin: `SELECT COUNT(*) AS "totalSuperadmin" FROM users WHERE role_id = 1`,
    totalAdmins: `SELECT COUNT(*) AS "totalAdmins" FROM users WHERE role_id = 2`,
    totalTechnicians: `SELECT COUNT(*) AS "totalTechnicians" FROM users WHERE role_id = 3`,
    totalAnalysts: `SELECT COUNT(*) AS "totalAnalysts" FROM users WHERE role_id = 4`,

    totalDevicesSuperadmin: `SELECT COUNT(DISTINCT d.device_id) as "totalDevicesSuperadmin"
FROM device d
JOIN device_user du ON d.device_id = du.device_id
JOIN users u ON du.user_id = u.user_id
WHERE u.role_id = 1;
`,
    totalDevicesAdmins: `SELECT COUNT(DISTINCT d.device_id) as "totalDevicesAdmins"
FROM device d
JOIN device_user du ON d.device_id = du.device_id
JOIN users u ON du.user_id = u.user_id
WHERE u.role_id = 2;
`,
    totalDevicesTechnicians: `SELECT COUNT(DISTINCT d.device_id) as "totalDevicesTechnicians"
FROM device d
JOIN device_user du ON d.device_id = du.device_id
JOIN users u ON du.user_id = u.user_id
WHERE u.role_id = 3;
`,
    totalDevicesAnalysts: `SELECT COUNT(DISTINCT d.device_id) as "totalDevicesAnalysts"
FROM device d
JOIN device_user du ON d.device_id = du.device_id
JOIN users u ON du.user_id = u.user_id
WHERE u.role_id = 4;
`,
    //
    totalNontagged: `SELECT COUNT(*) AS "totalNontagged" FROM device WHERE tag_id = 2`,
    totaltagged: `SELECT COUNT(*) AS "totaltagged" FROM device WHERE tag_id = 1`,
    regionPercentageChange : `WITH current_month_regions AS (
    SELECT COUNT(*) as current_count
    FROM region
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
),
last_month_regions AS (
    SELECT COUNT(*) as last_count
    FROM region
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
)
SELECT 
    CASE 
        WHEN lmr.last_count = 0 THEN 
            CASE 
                WHEN cmr.current_count > 0 THEN 100.0
                ELSE 0.0
            END
        ELSE 
            ROUND(((cmr.current_count - lmr.last_count) * 100.0 / lmr.last_count), 2)
    END as "regionPercentageChange"
FROM current_month_regions cmr
CROSS JOIN last_month_regions lmr;
`,
    organisationPercentageChange: `WITH current_month_organizations AS (
    SELECT COUNT(*) as current_count
    FROM organization
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
),
last_month_organizations AS (
    SELECT COUNT(*) as last_count
    FROM organization
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
)
SELECT 
    CASE 
        WHEN lmo.last_count = 0 THEN 
            CASE 
                WHEN cmo.current_count > 0 THEN 100.0
                ELSE 0.0
            END
        ELSE 
            ROUND(((cmo.current_count - lmo.last_count) * 100.0 / lmo.last_count), 2)
    END as "organisationPercentageChange"
FROM current_month_organizations cmo
CROSS JOIN last_month_organizations lmo;
`,
    cityPercentageChange: `WITH current_month_cities AS (
    SELECT COUNT(*) as current_count
    FROM city
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
),
last_month_cities AS (
    SELECT COUNT(*) as last_count
    FROM city
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
)
SELECT 
    CASE 
        WHEN lmc.last_count = 0 THEN 
            CASE 
                WHEN cmc.current_count > 0 THEN 100.0
                ELSE 0.0
            END
        ELSE 
            ROUND(((cmc.current_count - lmc.last_count) * 100.0 / lmc.last_count), 2)
    END as "cityPercentageChange"
FROM current_month_cities cmc
CROSS JOIN last_month_cities lmc;
`,
    facilityPercentageChange: `WITH current_month_facilities AS (
    SELECT COUNT(*) as current_count
    FROM facilities
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
),
last_month_facilities AS (
    SELECT COUNT(*) as last_count
    FROM facilities
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
)
SELECT 
    CASE 
        WHEN lmf.last_count = 0 THEN 
            CASE 
                WHEN cmf.current_count > 0 THEN 100.0
                ELSE 0.0
            END
        ELSE 
            ROUND(((cmf.current_count - lmf.last_count) * 100.0 / lmf.last_count), 2)
    END as "facilityPercentageChange"
FROM current_month_facilities cmf
CROSS JOIN last_month_facilities lmf;
`,

    //  24 hours Queries
    totalactiveDevicesLast24h: `
        SELECT COUNT(*) AS "activeDevicesLast24h"
        FROM device AS d
        WHERE d.status_id = 1
          AND d.last_updated_at >= NOW() - INTERVAL '24 HOURS'
      `,
    totalinActiveDevicesLast24h: `
        SELECT COUNT(*) AS "inActiveDevicesLast24h"
        FROM device AS d
        WHERE d.status_id = 2
          AND d.last_updated_at >= NOW() - INTERVAL '24 HOURS'
      `,
  };

  const data: Partial<EntityStats> = {};
  for (const key in queries) {
    // @ts-ignore – keyof safeguard above
    const { rows } = await query(queries[key]);
    // @ts-ignore – typed assignment
    data[key] = rows[0][key] || 0;
  }

  return data as EntityStats;
};

export const getDeviceLatestParamValueModel = async ({
  deviceId,
  paramType,
}: {
  deviceId: string;
  paramType: DeviceParams;
}) => {
  const { rows } = await query(
    `SELECT mode_id FROM device WHERE device_id = '${deviceId}'`,
  );
  if (rows.length == 0) {
    return 0;
  }

  let tableName = "";

  if (rows[0].mode_id == 1) {
    // mp_device_raw_data
    tableName = "mp_device_raw_data";
  } else {
    // mp_device_data
    tableName = "mp_device_data";
  }

  const outputData = await query(
    `SELECT ROUND(GREATEST(COALESCE(${paramType}, 0), 0), 2) AS ${paramType} FROM ${tableName} WHERE device_id = '${deviceId}' ORDER BY created_at DESC LIMIT 1`,
  );

  return outputData.rows.length > 0
    ? outputData.rows[0][paramType]
    : [];
};

export const getDeviceParamStatsModel = async ({
  deviceId,
  paramType,
}: {
  deviceId: string;
  paramType: DeviceParams;
}) => {
  const { rows } = await query(
    `SELECT mode_id FROM device WHERE device_id = '${deviceId}'`,
  );
  if (rows.length == 0) {
    return 0;
  }

  let tableName = "";

  if (rows[0].mode_id == 1) {
    // mp_device_raw_data
    tableName = "mp_device_raw_data";
  } else {
    // mp_device_data
    tableName = "mp_device_data";
  }

  const outputData = await query(
    getDeviceParamStatsQuery(tableName, paramType),
    [deviceId],
  );

  return outputData.rows.length > 0
    ? outputData.rows[0]
    : [];
};

export const getLastTenDeviceParamsModel = async ({
  deviceId,
  paramType,
  opType,
  lastInterval,
  rangeFrom,
  rangeTo,
  page,
  limit,
}: {
  deviceId: string;
  paramType: DeviceParams;
  opType: string;
  lastInterval?: string;
  rangeFrom?: string;
  rangeTo?: string;
  page: number;
  limit: number;
}) => {
  const { rows } = await query(
    `SELECT mode_id FROM device WHERE device_id = '${deviceId}'`,
  );

  if (rows.length == 0) {
    if (opType === "list") {
      return {
        data: [],
        pagination: {
          totalItems: 0,
          totalPages: 0,
          currentPage: page,
          limit,
        },
      };
    }
    return 0;
  }

  let tableName = "";

  if (rows[0].mode_id == 1) {
    // mp_device_raw_data
    tableName = "mp_device_raw_data";
  } else {
    // mp_device_data
    tableName = "mp_device_data";
  }

  const params: any[] = [deviceId];
  let paramIndex = 2;

  if (rangeFrom && rangeTo && (!lastInterval || lastInterval === "")) {
    params.push(rangeFrom, rangeTo);
  }

  const rawSql = lastTenDeviceParamsQuery(
    tableName,
    paramType,
    opType,
    lastInterval ?? "",
    rangeFrom ?? "",
    rangeTo ?? "",
  );

  const countQuery = `SELECT COUNT(*) FROM (${rawSql}) AS count_result`;
  const { rows: cnt } = await query<{ count: string }>(countQuery, params);
  const totalItems = Number(cnt[0]?.count || 0);

  const offset = (page - 1) * limit;
  let dataQuery = `SELECT * FROM (${rawSql}) AS final_result`;

  if (opType === "list") {
    dataQuery += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
  }

  const { rows: dataRows } = await query(dataQuery, params);

  if (opType == "list") {
    return {
      data: dataRows,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit) || 1,
        currentPage: page,
        limit,
      },
    };
  } else {
    return dataRows.length > 0 ? dataRows : [];
  }
};

export const getDeviceModesModel = async () => {
  const { rows } = await query(allDeviceModesQuery());

  return rows;
};

export const getDeviceProtocolModel = async () => {
  const { rows } = await query(allDeviceProtocolQuery());

  return rows;
};

export const getDeviceGraphDataModel = async (
  deviceId: string,
  lastInterval: number,
  rangeFrom: any,
  rangeTo: any,
  paramType: string,
  alltype?: string,
) => {
  const { rows } = await query(
    `SELECT mode_id FROM device WHERE device_id = '${deviceId}'`,
  );
  if (rows.length == 0) {
    return [];
  }

  let tableName = "";

  if (rows[0].mode_id == 1) {
    // mp_device_raw_data
    tableName = "mp_device_raw_data";
  } else {
    // mp_device_data
    tableName = "mp_device_data";
  }

  const graphData = await query(
    graphDataQuery(
      lastInterval,
      rangeFrom,
      rangeTo,
      paramType,
      tableName,
      alltype,
    ),
    [deviceId],
  );

  let graphmindata: any = [];
  if (paramType != "all") {
    var sqlQuery = `
     SELECT 
    ROUND(GREATEST(COALESCE(MIN(${paramType}), 0), 0), 2) AS min_param,
    ROUND(GREATEST(COALESCE(MAX(${paramType}), 0), 0), 2) AS max_param,
    ROUND(GREATEST(COALESCE(AVG(${paramType}), 0), 0), 2) AS avg_param
    FROM ${tableName}
    WHERE device_id = $1
    `;

    if (lastInterval) {
      sqlQuery += ` AND created_at >= NOW() - INTERVAL '${lastInterval} minute'`;
    }

    if (rangeFrom && rangeTo) {
      sqlQuery += ` AND DATE(created_at) >= $2 AND DATE(created_at) <= $3`;
    }

    // Params array banaye
    let params: any[] = [deviceId];
    if (rangeFrom && rangeTo) {
      params.push(rangeFrom, rangeTo);
    }

    const gdata = await query(sqlQuery, params);
    graphmindata = gdata.rows[0];
  }
  //return graphData.rows;
  return {
    graphData: graphData.rows,
    graphMinMaxAvg: graphmindata,
  };
};

export const getDeviceCountPerMonthModel = async (
  year: number,
  variantId: string,
) => {
  const deviceCounts = [];
  for (let i = 1; i <= 12; i++) {
    const { rows } = await query(
      getDeviceCountPerMonthQuery(),
      [year, i, variantId],
    );
    deviceCounts.push(rows[0].total_devices);
  }

  return deviceCounts;
};

export const getDevicesModel = async () => {
  const { rows } = await query(exportAllDevices());

  return rows ?? null;
};

/* export const updateDeviceModel = async (
  deviceId: string,
  {
    mode_id,
    comments,
    facility_id,
  }: { mode_id: any; comments: any; facility_id: any },
) => {
  await query(updateDeviceInfoQuery(), [
    mode_id,
    comments,
    facility_id,
    deviceId,
  ]);
}; */

export const deleteOrganizationDeviceByDeviceIDModel =
  async (deviceId: string) => {
    await query(deleteOrganizationDeviceByDeviceIDQuery(), [
      deviceId,
    ]);
  };

export const storeOrganizationDeviceModel = async (
  deviceId: string,
  organizationId: string,
) => {
  await query(storeOrganizationDeviceQuery(), [
    deviceId,
    organizationId,
  ]);
};

export const statusUpdateModel = async (
  entity_id?: string | null,
  entity_name?: string | null,
  entity_status?: string | null,
) => {
  if (
    !entity_id || !entity_name || !entity_status
  ) {
    throw new ApiError(
      400,
      "entity_id,entity_name,entity_status fields must be required",
    );
  }

  const allowedTables = ["device", "organization", "category", "users", "region", "city", "facilities"];

  if (!allowedTables.includes(entity_name)) {
    throw new ApiError(400, "Invalid entity_name provided");
  }

  const idColumn = `${entity_name}_id`;

  const sql = `
    UPDATE ${entity_name}
    SET status_id = $1,
        last_updated_at = NOW()
    WHERE ${idColumn} = $2
    RETURNING *;
  `;

  return await query(sql, [entity_status, entity_id]);

};

export const getdashboardMapsModel = async (
  role_id?: string | null,
  user_id?: string | null,
): Promise<DashboardFullInfo[] | null> => {

 let result: DashboardFullInfo[] = [];

  if (role_id === "1" || role_id === "2") {
    const { rows } = await query<DashboardFullInfo>(
      `SELECT 
      ic.latitude,
      ic.longitude
      FROM users u
      LEFT JOIN device_user du 
        ON u.user_id = du.user_id
      LEFT JOIN device d 
        ON du.device_id = d.device_id
      LEFT JOIN city_device cd 
        ON d.device_id = cd.device_id
      LEFT JOIN city c 
        ON cd.city_id = c.city_id
      LEFT JOIN indian_cities ic 
        ON LOWER(ic.city) = LOWER(c.name)
      WHERE u.user_id = $1;
      `,
      [user_id],
    );
    result = rows;

  } else if (role_id === "3" || role_id === "4") {
    const { rows } = await query<DashboardFullInfo>(
      `SELECT 
      d.latitude,
      d.longitude
      FROM users u
      LEFT JOIN device_user du 
        ON u.user_id = du.user_id
      LEFT JOIN device d 
        ON du.device_id = d.device_id
      WHERE u.user_id = $1;
      `,
      [user_id],
    );
    result = rows;
  } else {
    throw new Error("Invalid role_id");
  }

  return result.length > 0 ? result : null;
};
export const toggleDeviceStatusModel = async (
  deviceIds: any,
  statusId: number,
) => {
  const rawSql = `UPDATE device SET status_id = $1 WHERE device_id IN (ANY($2::uuid[])`;
  console.log(
    `Executing SQL: ${rawSql} with params: [${statusId}, ${JSON.stringify(
      deviceIds,
    )}]`,
  );
  await query(rawSql, [statusId, deviceIds]);
};
