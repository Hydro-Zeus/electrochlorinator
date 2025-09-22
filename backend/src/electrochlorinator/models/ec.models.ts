import { query } from "../../db";
import {
  DeviceDisplayWithNames,
  DeviceFullInfo,
  DevicesListResult,
  Region,
} from "../../models/device.model";
import {
  deviceDetailsQuery,
  deviceInfoQuery,
  deviceLatestDataQuery,
  graphDataQuery,
  mpDeviceRawDataQuery,
} from "../../utils/queryHelper";
import {
  ECDeviceDataQuery,
  ECdeviceDetailsQuery,
  ECdeviceInfoQuery,
  ECdeviceLatestDataQuery,
  graphECDataQuery,
} from "../queries/ec.queries";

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

export interface ECDeviceMetricRecord {
  data_id: number;
  device_id: string; // Maps to hardware_id
  upv: number;
  radi: number;
  rx1: number;
  rx2: number;
  h2oflux: number;
  v_cell: number;
  i_cell: number;
  v_pump: number;
  i_pump: number;
  level: number;
  modus: number;
  errorcode: number;
  error: number;
  extra: number;
  operation: number;
  backwash: number;
  nhbp_moving: number;
  program_phase: number;
  p1: number;
  p2: number;
  created_at: Date;
}

export enum ECDeviceParams {
  v_cell = "v_cell",
  i_cell = "i_cell",
  v_pump = "v_pump",
  i_pump = "i_pump",
  upv = "upv",
}

export type ECGraphPoints = {
  x: string;
  y: string;
};

export type ECGraphResponse = {
  name: string;
  data: ECGraphPoints;
};

interface GetAllDevicesModelParams
  extends PaginationOptions {
  // `tagged` and `search` are already in PaginationOptions
}

export interface ECPaginatedResult<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ECDeviceDetails {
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

export interface GetECDeviceLastTenDataParams {
  deviceId: string[];
  lastInterval?: number;
  rangeFrom?: any;
  rangeTo?: any;
  paramType?: string;
  page: number;
  limit: number;
}

// GET ALL THE LIST OF ELECTROCHLORINATOR DEVICES
export const getAllECDevicesModel = async ({
  page = 1,
  perPage = 10,
  tagged, // boolean: true for 'tagged', false for 'untagged'
  search, // string: search query
  variant_id,
  status,
  categroie_id,
  role_id,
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
  if (variant_id) {
    conditions.push(`d.variant_id = $${whereParamCount}`);
    queryParamsForWhere.push(variant_id);
    whereParamCount++;
  }

  if (status) {
    conditions.push(`d.status_id  = ${status}`);
  }

  if (categroie_id) {
    conditions.push(
      `cat.category_id = $${whereParamCount}`,
    );
    queryParamsForWhere.push(categroie_id);
    whereParamCount++;
  }

  if (role_id) {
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
    FROM ecdevice d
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
     FROM ecdevice d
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
    FROM ecdevice d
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

// GET ELECTROCHLORINATOR DEVICE BY ID
export const getECDeviceInfoModel = async (
  deviceId: string, // Refers to hardware_id (stored as VARCHAR or TEXT)
): Promise<DeviceFullInfo | null> => {
  const { rows } = await query<DeviceFullInfo>(
    ECdeviceInfoQuery(),
    [deviceId],
  );

  return rows[0] ?? null;
};

// GET ELECTROCHLORINATOR DEVICE DATA BY ID
export const getECDeviceLatestDataModel = async (
  deviceId: string,
): Promise<ECDeviceMetricRecord | null> => {
  const device_details = await query(
    `select mode_id from ecdevice where device_id = $1`,
    [deviceId],
  );

  const selectedColumns = [
    "data_id",
    "device_id",
    "ROUND(upv::numeric, 2) AS upv",
    "radi",
    "rx1",
    "rx2",
    "h2oflux",
    "v_cell",
    "i_cell",
    "ROUND(v_pump::numeric, 2) AS v_pump",
    "ROUND(i_pump::numeric, 2) AS i_pump",
    "level",
    "modus",
    "errorcode",
    "error",
    "extra",
    "operation",
    "backwash",
    "nhbp_moving",
    "program_phase",
    "p1",
    "p2",
    "created_at",
  ];
  const table_name = "ecdevice_data";

  const { rows } = await query<ECDeviceMetricRecord>(
    ECdeviceLatestDataQuery(selectedColumns, table_name),
    [deviceId],
  );
  console.log("rowsrowsrowsrows", rows);

  return rows[0] ?? null;
};

// GET ELECTROCHLORINATOR DEVICE GRAPH DATA BY ID
export const getECDeviceGraphDataModel = async (
  deviceId: string,
  lastInterval: number | null,
  rangeFrom: string | null,
  rangeTo: string | null,
  paramType:
    | "all"
    | "v_cell"
    | "i_cell"
    | "v_pump"
    | "i_pump"
    | "upv",
  alltype?:
    | "all"
    | "v_cell"
    | "i_cell"
    | "v_pump"
    | "i_pump"
    | "upv",
) => {
  const tableName = "ecdevice_data";

  // 2) Build main graph SQL (handle both return shapes)
  const built = graphECDataQuery(
    lastInterval ?? null,
    rangeFrom ?? null,
    rangeTo ?? null,
    paramType,
    tableName,
    alltype ?? "all",
  );

  let graphRows;
  if (typeof built === "string") {
    // legacy: builder returns SQL string; assume only $1=deviceId param
    const res = await query(built, [deviceId]);
    graphRows = res.rows;
  } else {
    // preferred: { sql, params } -> use query config with text+values
    const values = [deviceId, ...(built.params ?? [])];
    const res = await query(built.sql, values);
    graphRows = res.rows;
  }

  // 3) Optional min/max/avg when a single metric is requested
  let graphmindata: any = [];
  if (paramType !== "all") {
    const allowed = [
      "v_cell",
      "i_cell",
      "v_pump",
      "i_pump",
      "upv",
    ] as const;
    if (!allowed.includes(paramType as any)) {
      throw new Error("Invalid paramType");
    }

    let text = `
      SELECT 
        ROUND(GREATEST(COALESCE(MIN(${paramType}), 0), 0), 2) AS min_param,
        ROUND(GREATEST(COALESCE(MAX(${paramType}), 0), 0), 2) AS max_param,
        ROUND(GREATEST(COALESCE(AVG(${paramType}), 0), 0), 2) AS avg_param
      FROM ${tableName}
      WHERE device_id = $1
    `;
    const values: any[] = [deviceId];

    if (lastInterval) {
      text += ` AND created_at >= NOW() - INTERVAL '${lastInterval} minute' AND created_at <= NOW()`;
    }

    if (rangeFrom && rangeTo) {
      text += ` AND created_at >= $2 AND created_at < $3`;
      values.push(rangeFrom, rangeTo);
    }

    const gdata = await query(text, values);
    graphmindata = gdata.rows[0] ?? {};
  }

  return {
    graphData: graphRows,
    graphMinMaxAvg: graphmindata,
  };
};

// GET ELECTROCHLORINATOR DEVICE DETAILS
export const getECDeviceDetailsModel = async (
  deviceId: string, // Refers to device_id (stored as uuid)
): Promise<ECDeviceDetails[] | null> => {
  const { rows } = await query<ECDeviceDetails>(
    ECdeviceDetailsQuery(),
    [deviceId],
  );

  return rows ?? null;
};

// GET LAST 10 READING OF ELECTROCHLORINATOR DEVICE DATA
export const getECDeviceLastTenDataModel = async (
  params: GetECDeviceLastTenDataParams, // Refers to hardware_id
): Promise<ECPaginatedResult<ECDeviceMetricRecord>> => {
  //let rawSql = mpDeviceRawDataQuery();
  let rawSql = ECDeviceDataQuery(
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

  const rowsResult = await query<ECDeviceMetricRecord>(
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
