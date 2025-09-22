// Get all electrochlorinator device information
export const ECdeviceInfoQuery = () => {
  return `
      SELECT
        d.hardware_id       AS device_id,
        d.longitude,
        d.latitude,
        d.comments,
        d.created_at,
        d.tagged_at,
        d.mode_id,
        d.last_updated_at,
        -- d.mode excluded due to conflict
        -- d.protocol excluded (uncomment if needed and doesn't conflict)
  
        dt.name             AS tag_name,
        st.name             AS status_name,
        org.name            AS organization_name,
        fac.name            AS facility_name,
        r.name              AS region_name,
        cty.name            AS city_name,
        cat.name            AS category_name,
        sc.name             AS subcategory_name,
        v.name              AS variant_name,
        dm.name             AS device_mode_name,
        dp.name             AS protocol_name
  
      FROM ecdevice AS d
      LEFT JOIN device_tag         AS dt  ON dt.tag_id        = d.tag_id
      LEFT JOIN status_type        AS st  ON st.status_id     = d.status_id
      LEFT JOIN facilities         AS fac ON fac.facility_id  = d.facility_id
      LEFT JOIN variant            AS v   ON v.variant_id     = d.variant_id
      LEFT JOIN sub_category       AS sc  ON sc.sub_category_id = v.sub_category_id
      LEFT JOIN category           AS cat ON cat.category_id  = sc.category_id
  
      LEFT JOIN organization_device AS od  ON od.device_id     = d.device_id::uuid
      LEFT JOIN organization        AS org ON org.organization_id = od.organization_id
  
      LEFT JOIN region_device       AS rd  ON rd.device_id     = d.device_id::uuid
      LEFT JOIN region              AS r   ON r.region_id      = rd.region_id
  
      LEFT JOIN city_device         AS cd  ON cd.device_id     = d.device_id::uuid
      LEFT JOIN city                AS cty ON cty.city_id      = cd.city_id
      LEFT JOIN device_mode         AS dm ON d.mode_id      = dm.mode_id
      LEFT JOIN device_protocol     AS dp ON dp.protocol_id  = d.protocol_id
  
      WHERE d.device_id = $1
      LIMIT 1
      `;
};

// Get all the latest data
export const ECdeviceLatestDataQuery = (
  selectedColumns: any,
  tableName: string,
) => {
  return `SELECT
    ${selectedColumns.join(",")},
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN v_cell END) OVER (), 0), 0), 2) AS avg_v_cell_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN i_cell END) OVER (), 0), 0), 2) AS avg_i_cell_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN v_pump END) OVER (), 0), 0), 2) AS avg_v_pump_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN i_pump END) OVER (), 0), 0), 2) AS avg_i_pump_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN upv END) OVER (), 0), 0), 2) AS avg_upv_today
    FROM ${tableName}
    WHERE device_id = (
      SELECT device_id
      FROM ecdevice
      WHERE device_id = $1
      LIMIT 1
    )
    ORDER BY data_id DESC
    LIMIT 1;
    `;
};

// Get the graph data
export const graphECDataQuery = (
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
  tableName: string,
  alltype?:
    | "all"
    | "v_cell"
    | "i_cell"
    | "v_pump"
    | "i_pump"
    | "upv"
    | null,
): { sql: string; params: any[] } => {
  const allowedMetrics = [
    "v_cell",
    "i_cell",
    "v_pump",
    "i_pump",
    "upv",
  ] as const;
  const isMetric = (
    m: any,
  ): m is (typeof allowedMetrics)[number] =>
    allowedMetrics.includes(m);

  const intervalValues: Record<number, string> = {
    // Minutes intervals
    15: `date_trunc('minute', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS date_time_bucket`,
    30: `date_trunc('minute', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS date_time_bucket`,
    60: `date_trunc('hour', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS date_time_bucket`,

    // Multi-hour intervals
    180: `date_trunc('hour', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) 
        + floor(date_part('minute', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) / 10) * interval '10 minutes' AS date_time_bucket`,
    360: `date_trunc('hour', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) 
        + floor(date_part('minute', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) / 20) * interval '20 minutes' AS date_time_bucket`,
    720: `date_trunc('hour', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) 
        + floor(date_part('minute', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) / 30) * interval '30 minutes' AS date_time_bucket`,

    // Day-level intervals
    1440: `date_trunc('day', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS date_time_bucket`,
    4320: `date_trunc('day', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS date_time_bucket`,
    10080: `date_trunc('day', (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS date_time_bucket`,
  };

  const avgColumns: Record<string, string> = {
    v_cell:
      "ROUND(GREATEST(COALESCE(AVG(mdrd.v_cell), 0), 0), 2) AS v_cell",
    i_cell:
      "ROUND(GREATEST(COALESCE(AVG(mdrd.i_cell), 0), 0), 2) AS i_cell",
    v_pump:
      "ROUND(GREATEST(COALESCE(AVG(mdrd.v_pump), 0), 0), 2) AS v_pump",
    i_pump:
      "ROUND(GREATEST(COALESCE(AVG(mdrd.i_pump), 0), 0), 2) AS i_pump",
    upv: "ROUND(GREATEST(COALESCE(AVG(mdrd.upv), 0), 0), 2) AS upv",
  };

  let selectCols = "";
  if (lastInterval && intervalValues[lastInterval]) {
    (avgColumns as any).dateTimeColumn =
      intervalValues[lastInterval];
    if (paramType === "all") {
      if (alltype === "all") {
        selectCols = Object.values(avgColumns).join(",");
      } else if (alltype && isMetric(alltype)) {
        selectCols = `${avgColumns[alltype]}, ${avgColumns["dateTimeColumn"]}`;
      } else {
        selectCols = Object.values(avgColumns).join(",");
      }
    } else {
      selectCols = `${avgColumns[paramType]}, ${avgColumns["dateTimeColumn"]}`;
    }
  } else {
    if (paramType === "all") {
      if (
        alltype &&
        alltype !== "all" &&
        isMetric(alltype)
      ) {
        selectCols = `mdrd.${alltype}, (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS date_time_bucket`;
      } else {
        selectCols = `
          mdrd.v_cell, mdrd.i_cell, mdrd.v_pump, mdrd.i_pump, mdrd.upv,
          (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS date_time_bucket`;
      }
    } else {
      selectCols = `mdrd.${paramType}, (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS date_time_bucket`;
    }
  }

  let whereClause = `WHERE mdrd.device_id = $1`;
  const params: any[] = [];
  let next = 2;

  if (lastInterval && intervalValues[lastInterval]) {
    whereClause += `
  AND (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') >= NOW() AT TIME ZONE 'Asia/Kolkata' - INTERVAL '${lastInterval} minute'
AND (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') >= NOW() AT TIME ZONE 'Asia/Kolkata' - INTERVAL '${lastInterval} minute'
`;
  }

  if (rangeFrom && rangeTo) {
    whereClause += ` AND (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') >= $${next} AND (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') < $${
      next + 1
    }`;
    params.push(rangeFrom, rangeTo);
    next += 2;
  }

  let sql = `
    WITH ranked AS (
      SELECT
        mdrd.*,
        NTILE(200) OVER (ORDER BY (mdrd.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')) AS bucket
      FROM ${tableName} AS mdrd
      ${whereClause}
    )
    SELECT ${selectCols}
    FROM ranked AS mdrd
  `;

  if (lastInterval && intervalValues[lastInterval]) {
    sql += ` GROUP BY date_time_bucket`;
  }

  sql += ` ORDER BY date_time_bucket DESC`;

  if (!sql || !selectCols.trim()) {
    throw new Error(
      "Invalid query construction: empty SELECT list or SQL.",
    );
  }

  return { sql, params };
};

// get electrochlorinator device details
export const ECdeviceDetailsQuery = () => {
  return `
      SELECT
        d.device_id,
        d.hardware_id,
        d.version,
        d.longitude,
        d.latitude,
        d.comments,
        d.created_at,
        d.tagged_at,
        d.is_verified,
        d.last_updated_at,
        d.last_pinged_at,
        d.mode_id,
        dh.sensor_id,
        dh.afe_id,
        dh.mac_id,
        d.firmware_version,
        dm.name AS mode_name,
        dp.name AS protocol_name,
        v.name AS variant_name,
        sc.name AS sub_category_name,
        cat.name AS category_name,
        c.name AS city_name,
        st.name AS status_name,
        f.name AS facility_name,
        dt.name AS tag_name,
        o.name AS organization_name,
        r.name AS region_name
      FROM ecdevice AS d
      LEFT JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
      LEFT JOIN device_mode AS dm ON dm.mode_id = d.mode_id
      LEFT JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
      LEFT JOIN facilities AS f ON f.facility_id  = d.facility_id
      LEFT JOIN variant AS v ON v.variant_id = d.variant_id
      LEFT JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
      LEFT JOIN category AS cat ON cat.category_id = sc.category_id
      LEFT JOIN city_device AS cd ON cd.device_id = d.device_id
      LEFT JOIN city AS c ON c.city_id = cd.city_id
      LEFT JOIN status_type AS st ON st.status_id = d.status_id
      LEFT JOIN device_tag AS dt ON dt.tag_id = d.tag_id
      LEFT JOIN organization_device AS od ON od.device_id = d.device_id
      LEFT JOIN organization AS o ON o.organization_id = od.organization_id
      LEFT JOIN region_device AS rd ON rd.device_id = d.device_id::uuid
      LEFT JOIN region AS r ON r.region_id = rd.region_id
      WHERE d.device_id = $1
      `;
};

// get last 10 reading of electrochlorinator device
export const ECDeviceDataQuery = (
  lastInterval: number,
  rangeFrom: any,
  rangeTo: any,
  paramType: string,
  deviceId: string[],
) => {
  let sqlQuery = `
    SELECT
      data_id,
      device_id,
      ROUND(upv::numeric, 2) AS upv,
      radi,
      rx1,
      rx2,
      h2oflux,
      v_cell,
      i_cell,
      ROUND(v_pump::numeric, 2) AS v_pump,
      ROUND(i_pump::numeric, 2) AS i_pump,
      level,
      modus,
      errorcode,
      error,
      extra,
      operation,
      backwash,
      nhbp_moving,
      program_phase,
      p1,
      p2,
      TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at 
    FROM ecdevice_data
    WHERE device_id = (
      SELECT device_id
      FROM ecdevice
      WHERE device_id = ANY($1)
      LIMIT 1
    )`;

  if (lastInterval) {
    sqlQuery += ` AND created_at >= NOW() - INTERVAL '${lastInterval} minute'`;
  }

  if (rangeFrom && rangeTo) {
    sqlQuery += ` AND DATE(created_at) > $2
                  AND DATE(created_at) < $3`;
  }

  sqlQuery += ` ORDER BY created_at DESC`;

  return sqlQuery;
};
