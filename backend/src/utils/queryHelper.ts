import { DeviceParams } from "../models/device.model";

export const allRegionsQuery = () => {
  return `SELECT  
	ROW_NUMBER() OVER (ORDER BY r.created_at) AS s_no,
	r.region_id AS id,
	r.name,
	(SELECT COUNT(*) FROM city AS c WHERE c.region_id = r.region_id) AS total_cities,
	(SELECT COUNT(*) FROM organization_region AS orgr WHERE orgr.region_id = r.region_id) AS total_orgs,
	(SELECT COUNT(*) FROM city_facility AS cf WHERE cf.city_id IN (SELECT c.city_id FROM city AS c WHERE c.region_id=r.region_id)) AS total_facility,
	(SELECT COUNT(*) FROM region_device AS rd WHERE rd.region_id = r.region_id) AS total_device,
	(SELECT COUNT(*) FROM region_device AS rd WHERE rd.region_id = r.region_id AND rd.device_id IN ( SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
	(SELECT COUNT(*) FROM region_device AS rd WHERE rd.region_id = r.region_id AND rd.device_id IN ( SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
(SELECT 
	COUNT(DISTINCT (sc.category_id)) AS total_categories
FROM sub_category AS sc WHERE sc.sub_category_id IN (
SELECT 
	DISTINCT(v.sub_category_id)
FROM variant AS v WHERE v.variant_id IN (
SELECT 
	DISTINCT(d.variant_id)
FROM device AS d 
WHERE d.device_id IN (
	SELECT 
		DISTINCT (rd.device_id )
	FROM region_device AS rd WHERE rd.region_id = r.region_id
)))),
(SELECT 
	COUNT(DISTINCT(v.sub_category_id)) AS total_subcategories
FROM variant AS v WHERE v.variant_id IN (
SELECT 
	DISTINCT(d.variant_id)
FROM device AS d 
WHERE d.device_id IN (
	SELECT 
		DISTINCT (rd.device_id )
	FROM region_device AS rd WHERE rd.region_id = r.region_id
))),
	(SELECT 
	COUNT (DISTINCT(d.variant_id)) AS total_variants
FROM device AS d 
WHERE d.device_id IN (
	SELECT 
		DISTINCT (rd.device_id )
	FROM region_device AS rd WHERE rd.region_id = r.region_id
)),
	r.comments,
	r.created_at,
	r.last_updated_at
FROM region AS r
ORDER BY r.created_at`;
};

export const allRegionOrganizationQuery = () => {
  return `SELECT 
	ROW_NUMBER() OVER (ORDER BY o.created_at) AS s_no,
	o.name AS organization_name,
	o.organization_id,
   ot.name AS type_name,
	st.name AS status_name,
	c.name AS city_name,
	o.email,
	o.phone_number,
	o.website,
	o.address,
	o.comments,
(SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = o.organization_id) AS total_device,
(SELECT COUNT(*) FROM facilities AS f WHERE f.organization_id = o.organization_id) AS total_facilities,
(SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = o.organization_id AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
(SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = o.organization_id AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
(SELECT COUNT(DISTINCT(sc.category_id)) AS total_categories
FROM sub_category AS sc WHERE sc.sub_category_id IN (
SELECT 
	DISTINCT(v.sub_category_id)
FROM variant AS v WHERE v.variant_id IN 
(SELECT 
	DISTINCT(d.variant_id)
FROM device AS d WHERE d.device_id IN (
	SELECT 
	DISTINCT(od.device_id)
	FROM organization_device AS od 
	WHERE od.organization_id = o.organization_id
)))),
(SELECT 
	COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
FROM variant AS v WHERE v.variant_id IN 
(SELECT 
	DISTINCT(d.variant_id)
FROM device AS d WHERE d.device_id IN (
	SELECT 
	DISTINCT(od.device_id)
	FROM organization_device AS od 
	WHERE od.organization_id = o.organization_id
))),
	(SELECT 
	COUNT(DISTINCT(d.variant_id)) AS total_variants
FROM device AS d WHERE d.device_id IN (
	SELECT 
	DISTINCT(od.device_id)
	FROM organization_device AS od 
	WHERE od.organization_id = o.organization_id
)),
	o.created_at,
	o.last_updated_at
FROM organization_region AS orgo
INNER JOIN organization AS o ON o.organization_id  = orgo.organization_id
INNER JOIN organization_type AS ot ON ot.type_id = o.type_id
INNER JOIN organization_city AS oc ON oc.organization_id = o.organization_id
INNER JOIN city AS c ON c.city_id = oc.city_id
INNER JOIN status_type AS st ON st.status_id = o.status_id
WHERE orgo.region_id = $1`;
};

export const allRegionCitiesQuery = () => {
  return `SELECT 
	ROW_NUMBER() OVER (ORDER BY r.created_at) AS s_no,
	c.city_id,
	c.name,
	c.created_at,
	c.last_updated_at,
	c.comments,
	(SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id = c.city_id) AS total_devices,
(SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id = c.city_id AND cd.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
(SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id = c.city_id AND cd.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_in_active_devices,
	(SELECT COUNT(*) FROM organization_region AS orgr WHERE orgr.region_id = r.region_id) AS total_organization,
	(SELECT COUNT(*) FROM facilities AS f WHERE f.organization_id IN (SELECT org.organization_id FROM organization_region AS org WHERE org.region_id = r.region_id))	 AS total_facilities,
	(SELECT 
	COUNT(DISTINCT(d.variant_id)) AS total_variants
FROM device AS d WHERE d.device_id IN (
	(SELECT DISTINCT(cd.device_id) FROM city_device AS cd WHERE cd.city_id = c.city_id)
)),
(SELECT COUNT(DISTINCT(sc.category_id)) AS total_categories
FROM sub_category AS sc
WHERE sc.sub_category_id IN (
SELECT DISTINCT(v.sub_category_id)
FROM variant AS v
WHERE v.variant_id IN 
(SELECT 
	DISTINCT(d.variant_id)
FROM device AS d WHERE d.device_id IN (
	(SELECT DISTINCT(cd.device_id) FROM city_device AS cd WHERE cd.city_id = c.city_id)
)))),
	(SELECT COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
FROM variant AS v
WHERE v.variant_id IN 
(SELECT 
	DISTINCT(d.variant_id)
FROM device AS d WHERE d.device_id IN (
	(SELECT DISTINCT(cd.device_id) FROM city_device AS cd WHERE cd.city_id = c.city_id)
)))
FROM region AS r
INNER JOIN city AS c ON c.region_id = r.region_id
WHERE r.region_id = $1`;
};

export const allRegionFacilityQuery = () => {
  return `SELECT 
	ROW_NUMBER() OVER (ORDER BY f.created_at) AS s_no,
	f.facility_id,
	f.name AS facility_name,
	c.name AS city_name,
	f.email,
	f.website,
	f.phone_number,
	f.point_of_contact,
  f.comments,
	(SELECT st.name FROM status_type AS st WHERE st.status_id = f.status_id ) AS status_name,
	(SELECT o.name FROM organization AS o WHERE o.organization_id = f.organization_id ) AS organization_name,
	(SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = f.organization_id) AS total_device,
	(SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = f.organization_id AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_device,
	(SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = f.organization_id AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_device,	
	(SELECT COUNT(DISTINCT(d.variant_id)) FROM device AS d WHERE d.facility_id = f.facility_id) AS total_variants,
	(SELECT COUNT(DISTINCT(sc.category_id))
FROM sub_category AS sc WHERE sc.sub_category_id IN (
	SELECT 
		DISTINCT(v.sub_category_id)
	FROM variant AS v
	WHERE v.variant_id IN (
		SELECT 
		DISTINCT(d.variant_id)
		FROM device AS d 
		WHERE d.facility_id = f.facility_id
	)
))  AS total_categories,
	(SELECT 
	COUNT(DISTINCT(v.sub_category_id))
FROM variant AS v
WHERE v.variant_id IN (
	SELECT 
	DISTINCT(d.variant_id)
	FROM device AS d 
	WHERE d.facility_id = f.facility_id
)) AS total_sub_categories,
	f.created_at,
	f.last_updated_at
FROM facilities AS f 
INNER JOIN city_facility AS cf ON cf.facility_id = f.facility_id
INNER JOIN city AS c ON c.city_id = cf.city_id
WHERE f.organization_id IN (SELECT 
	orgr.organization_id
	FROM organization_region AS orgr 
	WHERE orgr.region_id = $1)`;
};

export const allRegionDeviceQuery = () => {
  return `SELECT
    ROW_NUMBER() OVER (ORDER BY d.created_at) AS s_no, 
    d.device_id,
    d.hardware_id,
    d.version,
    d.firmware_version,
    d.latitude,
    d.longitude,
    dh.afe_id,
    dh.sensor_id,
    dh.mac_id,
    dt.name AS device_tag_name,
    v.name AS variant_name,
    sc.name AS sub_category_name,
    cat.name AS category_name,
    dm.name AS mode_name,
    dp.name AS protocol_name,
    st.name AS status_name,
    c.name AS city_name,
    f.name AS facility_name,
    o.name AS organization_name,
    d.comments,
    d.tagged_at,
    d.last_pinged_at,
    d.created_at,
    d.last_updated_at
FROM region_device AS rd 
INNER JOIN device AS d ON d.device_id = rd.device_id
INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
INNER JOIN device_mode AS dm ON dm.mode_id = d.mode_id
INNER JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
INNER JOIN device_tag AS dt ON dt.tag_id = d.tag_id
INNER JOIN variant AS v ON v.variant_id = d.variant_id
INNER JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
INNER JOIN category AS cat ON cat.category_id = sc.category_id
INNER JOIN facilities AS f ON f.facility_id = d.facility_id
INNER JOIN organization AS o ON o.organization_id = f.organization_id
INNER JOIN status_type AS st ON st.status_id = d.status_id
INNER JOIN city_device AS cd ON cd.device_id = d.device_id
INNER JOIN city AS c ON c.city_id = cd.city_id
WHERE rd.region_id = $1`;
};

export const allOrganizationDeviceQuery = () => {
  return `SELECT 
	ROW_NUMBER() OVER (ORDER BY d.created_at) AS s_no,
	d.hardware_id,
	d.device_id,
	d.tagged_at,
   dh.afe_id,
   dh.sensor_id,
   dh.mac_id,
   d.version,
   d.firmware_version,
   d.latitude,
   d.longitude,
   dm.name AS mode_name,
   dp.name AS protocol_name,
	r.name AS region_name,
	c.name AS city_name,
	f.name AS facility_name,
	s.name AS status_name,
	v.name AS variant_name,
	sc.name AS sub_category_name,
	cat.name AS category_name,
   dt.name AS device_tag_name,
   d.last_pinged_at,
   d.comments,
   d.created_at,
   d.last_updated_at
FROM organization_device AS ad
INNER JOIN organization o ON o.organization_id = ad.organization_id
LEFT JOIN device AS d ON d.device_id = ad.device_id
INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
INNER JOIN device_mode AS dm ON dm.mode_id = d.mode_id
INNER JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
INNER JOIN variant AS v ON v.variant_id = d.variant_id
INNER JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
INNER JOIN category AS cat ON cat.category_id = sc.category_id
LEFT JOIN organization_region AS orgr ON orgr.organization_id = o.organization_id
LEFT JOIN organization_city as oc ON oc.organization_id = o.organization_id
LEFT JOIN facilities as f ON f.facility_id = d.facility_id
LEFT JOIN region AS r ON r.region_id = orgr.region_id
LEFT JOIN city AS c ON c.city_id = oc.city_id
LEFT JOIN status_type AS s ON s.status_id = o.status_id
INNER JOIN device_tag AS dt ON dt.tag_id = d.tag_id
WHERE ad.organization_id = $1`;
};

export const allOrganizationFacilityQuery = () => {
  return `SELECT 
	ROW_NUMBER() OVER (ORDER BY f.created_at) AS s_no,
	f.name AS facility_name,
	f.facility_id,
	c.name AS city_name,
	r.name AS region_name,
   s.name              AS status_name,
   f.email,
   f.website,
   f.phone_number,
   f.point_of_contact,
   f.comments,
	(SELECT COUNT(*) FROM device AS d WHERE d.facility_id = f.facility_id) AS total_device,
  (SELECT COUNT(*) FROM device AS d WHERE d.status_id = 1 AND d.facility_id = f.facility_id) AS total_active_devices,
  (SELECT COUNT(*) FROM device AS d WHERE d.status_id = 2 AND d.facility_id = f.facility_id) AS total_inactive_devices,
	(SELECT
 COUNT(DISTINCT(sc.category_id)) AS total_categories
FROM sub_category AS sc WHERE sc.sub_category_id IN (
SELECT DISTINCT(v.sub_category_id)
FROM variant AS v WHERE v.variant_id IN (
SELECT DISTINCT(d.variant_id) 
FROM device AS d 
WHERE d.facility_id = f.facility_id))),
  (SELECT COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
  FROM variant AS v WHERE v.variant_id IN (
  SELECT DISTINCT(d.variant_id) 
  FROM device AS d 
  WHERE d.facility_id = f.facility_id)),
	(SELECT COUNT(DISTINCT(d.variant_id)) FROM device AS d WHERE d.facility_id = f.facility_id) AS total_variants,
	f.created_at,
	f.last_updated_at
FROM facilities AS f 
INNER JOIN city_facility AS cf ON cf.facility_id=f.facility_id
INNER JOIN city AS c ON c.city_id=cf.city_id
INNER JOIN organization_region AS orgr ON orgr.organization_id = f.organization_id
INNER JOIN region AS r ON r.region_id = orgr.region_id
INNER JOIN status_type AS s ON s.status_id = f.status_id
WHERE f.organization_id = $1`;
};

export const allCityOrganizationQuery = () => {
  return `
    SELECT 
  	 ROW_NUMBER() OVER (ORDER BY o.created_at) AS s_no,
      o.organization_id,
      o.name AS organization_name,
      st.name AS status_name,
      ot.name AS type_name,
      o.email,
      o.phone_number,
      o.website,
      o.address,
      o.created_at,
      o.last_updated_at,
      o.comments,
      (SELECT COUNT(*) FROM facilities AS f WHERE f.organization_id = o.organization_id) AS total_facilities,
      (SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = o.organization_id) AS total_devices,
      (SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = o.organization_id AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
      (SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = o.organization_id AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
     (SELECT 
	COUNT(DISTINCT(sc.sub_category_id)) AS total_categories
FROM sub_category AS sc WHERE sc.sub_category_id IN (
SELECT 
	DISTINCT(v.sub_category_id)
FROM variant AS v WHERE v.variant_id IN 
(SELECT
DISTINCT(d.variant_id)
FROM device AS d 
WHERE d.device_id IN (
	SELECT 
	DISTINCT (od.device_id)
	FROM organization_device AS od WHERE od.organization_id = o.organization_id
)))),
 (SELECT 
	COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
FROM variant AS v WHERE v.variant_id IN 
(SELECT
DISTINCT(d.variant_id)
FROM device AS d 
WHERE d.device_id IN (
	SELECT 
	DISTINCT (od.device_id)
	FROM organization_device AS od WHERE od.organization_id = o.organization_id
))),
      (SELECT
COUNT(DISTINCT(d.variant_id)) AS total_variants
FROM device AS d 
WHERE d.device_id IN (
	SELECT 
	DISTINCT (od.device_id)
	FROM organization_device AS od WHERE od.organization_id = o.organization_id
))
    FROM organization_city AS oc
    INNER JOIN city AS c ON c.city_id = oc.city_id
    INNER JOIN organization AS o ON o.organization_id = oc.organization_id
    INNER JOIN status_type AS st ON st.status_id = o.status_id
    INNER JOIN organization_type AS ot ON ot.type_id = o.type_id
    WHERE oc.city_id = $1`;
};

export const allCityFacilityQuery = () => {
  return `
    SELECT 
      ROW_NUMBER() OVER (ORDER BY f.created_at) AS s_no,
      f.facility_id,
      f.name AS facility_name,
      f.email,
      f.website,
      f.phone_number,
      f.point_of_contact,
      st.name AS status_name,
      (SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id=cf.city_id) AS total_device,
      (SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id=cf.city_id AND cd.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
      (SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id=cf.city_id AND cd.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
(SELECT COUNT(DISTINCT (sc.category_id)) 
FROM sub_category AS sc WHERE sc.sub_category_id IN (
SELECT 
	DISTINCT (v.sub_category_id)
FROM variant AS v WHERE v.variant_id IN (
SELECT DISTINCT(d.variant_id) FROM device AS d WHERE d.facility_id = cf.facility_id))) AS total_categories,
(SELECT 
	COUNT(DISTINCT (v.sub_category_id))
FROM variant AS v WHERE v.variant_id IN (
SELECT DISTINCT(d.variant_id) FROM device AS d WHERE d.facility_id = cf.facility_id)) AS total_sub_categories,
	(SELECT COUNT(DISTINCT(d.variant_id)) FROM device AS d WHERE d.facility_id = cf.facility_id) AS total_variants,
      o.name AS organization_name,
      f.created_at,
      f.last_updated_at,
      f.comments
    FROM city_facility AS cf
    INNER JOIN facilities AS f ON f.facility_id = cf.facility_id
    INNER JOIN organization AS o ON o.organization_id = f.organization_id
    INNER JOIN status_type AS st ON st.status_id = f.status_id
    WHERE cf.city_id = $1`;
};

export const allCityDeviceQuery = () => {
  return `
    SELECT 
      ROW_NUMBER() OVER (ORDER BY d.created_at) AS s_no,
      d.device_id,
      d.hardware_id,
      d.version,
      d.firmware_version,
      v.name AS variant_name,
      dh.afe_id,
      dh.sensor_id,
      dh.mac_id,
      dm.name AS mode_name,
      dp.name AS protocol_name,
      st.name AS status_name,
      r.name AS region_name,
      o.name AS organization_name,
      f.name AS facility_name,
      sc.name AS sub_category_name,
      cat.name AS category_name,
      dt.name AS device_tag_name,
      d.latitude,
      d.longitude,
      d.tagged_at,
      d.comments,
      d.created_At,
      d.last_updated_at,
      d.last_pinged_at
    FROM city_device AS cd
    INNER JOIN device AS d ON d.device_id = cd.device_id
    INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
    INNER JOIN device_mode AS dm ON dm.mode_id = d.mode_id
    INNER JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
    INNER JOIN device_tag AS dt ON dt.tag_id = d.tag_id
    INNER JOIN variant AS v ON v.variant_id = d.variant_id
    INNER JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
    INNER JOIN category AS cat ON cat.category_id = sc.category_id
    INNER JOIN status_type AS st ON st.status_id = d.status_id
    INNER JOIN facilities AS f ON f.facility_id = d.facility_id
    INNER JOIN organization AS o ON o.organization_id = f.organization_id
    INNER JOIN region_device AS rd ON rd.device_id = d.device_id
    INNER JOIN region AS r ON r.region_id = rd.region_id
    WHERE cd.city_id = $1`;
};

export const allFacilityDeviceQuery = () => {
  return `
  SELECT
    ROW_NUMBER() OVER (ORDER BY f.created_at) AS s_no,
    d.device_id,
    d.hardware_id,
    d.hardware_id AS device_name,
    d.version,
    d.firmware_version,
    d.latitude,
    d.longitude,
    d.comments,
    o.name AS organization_name,
    r.name AS region_name,
    s.name AS status_name,
    o.name AS organization_name,
    r.name AS region_name,
    c.name AS city_name,
    dh.afe_id,
    dh.sensor_id,
    dh.mac_id,
    dm.name AS mode_name,
    dp.name AS protocol_name,
    v.name AS variant_name,
    sc.name AS sub_category_name, 
    cat.name AS category_name,
    dt.name AS tag_name,
    d.tagged_at,
    d.created_at,
    d.last_updated_at,
    d.last_pinged_at
  FROM facilities AS f
  LEFT JOIN organization AS o ON o.organization_id = f.organization_id
  LEFT JOIN organization_region AS orgr ON orgr.organization_id = o.organization_id
  LEFT JOIN organization_city AS oc ON oc.organization_id = o.organization_id
  LEFT JOIN city AS c ON c.city_id = oc.city_id
  LEFT JOIN region AS r ON r.region_id = orgr.region_id
  INNER JOIN region_device AS rd ON rd.region_id = r.region_id
  LEFT JOIN device AS d ON d.device_id = rd.device_id
  INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
  INNER JOIN device_mode AS dm ON dm.mode_id = d.mode_id
  INNER JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
  INNER JOIN device_tag AS dt ON dt.tag_id = d.tag_id
  INNER JOIN variant AS v ON v.variant_id = d.variant_id
  INNER JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
  INNER JOIN category AS cat ON cat.category_id = sc.category_id
  LEFT JOIN status_type AS s ON s.status_id = d.status_id
  WHERE f.facility_id = $1`;
};

export const lastTenDeviceParamsQuery = (
  tblName: string,
  paramType: DeviceParams,
  opType = "list",
  lastInterval?: string,
  rangeFrom?: string,
  rangeTo?: string,
) => {
  const fields = [
    "TO_CHAR(tbl.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at",
    "ROUND(GREATEST(COALESCE(tbl.temperature, 0), 0), 2) AS temperature",
    "d.hardware_id AS device_id",
    "st.name AS status_name",
    "0 AS change",
    "dh.sensor_id",
    "dh.afe_id",
  ];
  if (paramType !== DeviceParams.temperature) {
    fields.push(`ROUND(GREATEST(COALESCE(tbl.${paramType}, 0), 0), 2) AS ${paramType}`);
  }
  let sqlQuery = `SELECT ${fields.join(",")} 
    FROM ${tblName} AS tbl 
    INNER JOIN device AS d ON d.device_id = tbl.device_id
    INNER JOIN status_type AS st ON st.status_id = d.status_id
    LEFT JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
    WHERE tbl.device_id = $1`;
    
  if (lastInterval && lastInterval !== "") {
    sqlQuery += ` AND tbl.created_at >= NOW() - INTERVAL '${lastInterval} minute'`;
  } else if (rangeFrom && rangeTo) {
    sqlQuery += ` AND DATE(tbl.created_at) > $2
                  AND DATE(tbl.created_at) < $3`;
  } else {
    sqlQuery += ` AND DATE(tbl.created_at) = CURRENT_DATE`;
  }

  sqlQuery += ` ORDER BY tbl.created_at DESC`;

  return sqlQuery;
};

export const getDeviceParamStatsQuery = (
  tblName: string,
  paramType: DeviceParams,
) => {
  return `SELECT 
      ROUND(GREATEST(COALESCE(MIN(tbl.${paramType}), 0), 0), 2) AS min_param,
      ROUND(GREATEST(COALESCE(MAX(tbl.${paramType}), 0), 0), 2) AS max_param,
      ROUND(GREATEST(COALESCE(AVG(tbl.${paramType}), 0), 0), 2) AS avg_param
    FROM ${tblName} AS tbl 
    WHERE 
      DATE(tbl.created_at) = CURRENT_DATE
    AND tbl.device_id = $1`;
};

export const getUserRolesQuery = () => {
  return `SELECT * FROM roles`;
};

export const allUsersQuery = (role_id: number) => {
  let query = `SELECT 
  ROW_NUMBER() OVER (ORDER BY u.created_at) AS s_no,
	u.user_id,
	CONCAT(u.first_name , ' ', u.last_name) AS NAME,
	u.first_name,
	u.last_name,
	u.email,
	u.profile_picture_url,
	o.name AS org_name,
	c.name AS city_name,
	f.name AS facility_name,
	r.name AS role_name,
	ua.username,
	reg.name AS region_name,
	st.name AS status_name,
	(SELECT COUNT(DISTINCT(du.device_id)) FROM device_user AS du WHERE du.user_id = u.user_id) AS total_devices,
	(SELECT COUNT(DISTINCT(du.device_id)) FROM device_user AS du WHERE du.user_id = u.user_id AND du.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
	(SELECT COUNT(DISTINCT(du.device_id)) FROM device_user AS du WHERE du.user_id = u.user_id AND du.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
	u.created_at,
	u.last_updated_at,
	ua.last_login_at
FROM users AS u
INNER JOIN status_type AS st ON st.status_id = u.status_id
LEFT JOIN organization AS o ON o.organization_id = u.organization_id
LEFT JOIN facilities AS f ON f.facility_id = u.facility_id
LEFT JOIN organization_city AS oc ON oc.organization_id = o.organization_id
LEFT JOIN city AS c ON c.city_id = oc.city_id
LEFT JOIN region AS reg ON reg.region_id = c.region_id
INNER JOIN user_authentication AS ua ON ua.user_id = u.user_id
INNER JOIN roles AS r ON r.role_id = u.role_id`;

  if (role_id != 0) {
    query += ` WHERE r.role_id = '${role_id}'`;
  }
  return query;
};

export const allUserDevicesQuery = () => {
  let query = `SELECT 
    ROW_NUMBER() OVER (ORDER BY d.created_at) AS s_no,
    d.device_id,
    d.hardware_id,
    d.version,
    d.firmware_version,
    d.latitude,
    d.longitude,
    d.tag_id,
    d.created_at,
    d.last_updated_at,
    d.last_pinged_at,
    dh.afe_id,
    dh.sensor_id,
    dh.mac_id,
    st.name AS status_name,
    dm.name AS mode_name,
    dp.name AS protocol_name,
    f.name AS facility_name,
    c.name AS city_name,
    cat.name AS category_name,
    sc.name AS sub_cat_name,
    r.name AS region_name,
    v.name AS variant_name,
    dt.name AS tag_status,
    o.name AS org_name
  FROM device_user AS du 
  INNER JOIN device AS d ON d.device_id = du.device_id
  INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
  INNER JOIN variant AS v ON v.variant_id = d.variant_id
  INNER JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
  INNER JOIN category AS cat ON cat.category_id = sc.category_id
  INNER JOIN status_type AS st ON st.status_id = d.status_id
  LEFT JOIN device_mode AS dm ON dm.mode_id = d.mode_id
  LEFT JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
  LEFT JOIN device_tag AS dt ON dt.tag_id = d.tag_id
  INNER JOIN facilities AS f ON f.facility_id = d.facility_id
  INNER JOIN organization AS o ON o.organization_id = f.organization_id
  INNER JOIN city_device AS cd ON cd.device_id = du.device_id
  INNER JOIN city AS c ON c.city_id = cd.city_id
  INNER JOIN region_device AS rd ON rd.device_id = du.device_id
  INNER JOIN region AS r ON r.region_id = rd.region_id
  WHERE du.user_id = $1`;

  return query;
};

export const allDeviceModesQuery = () => {
  return `SELECT * FROM device_mode`;
};

export const allDeviceProtocolQuery = () => {
  return `SELECT * FROM device_protocol`;
};

export const userDetailsQuery = () => {
  return `SELECT 
	CONCAT(u.first_name , ' ', u.last_name) AS name,
  u.first_name,
  u.last_name,
  u.permissions,
  r.role_id,
	r.name AS role_name,
  u.status_id,
	st.name AS status_name,
  u.last_updated_at,
	u.email,
  u.profile_picture_url,
  ua.username,
	ua.last_login_at,
  f.facility_id,
  o.organization_id,
  o.name as organization_name,
  f.name as facility_name,
	c.name AS city_name,
	r.name AS region_name,
  (SELECT COUNT(DISTINCT(sc.category_id)) FROM sub_category AS sc WHERE sc.sub_category_id IN (SELECT DISTINCT(v.sub_category_id) FROM variant AS v WHERE v.variant_id IN (SELECT DISTINCT(d.variant_id) FROM device AS d WHERE d.device_id IN (SELECT DISTINCT(du.device_id) FROM device_user AS du where du.user_id = u.user_id)))) AS total_categories,
 (SELECT COUNT(DISTINCT(v.sub_category_id)) FROM variant AS v WHERE v.variant_id IN (SELECT DISTINCT(d.variant_id) FROM device AS d WHERE d.device_id IN (SELECT DISTINCT(du.device_id) FROM device_user AS du where du.user_id = u.user_id))) AS total_sub_categories,
  (SELECT COUNT(DISTINCT(d.variant_id)) FROM device AS d WHERE d.device_id IN (SELECT DISTINCT(du.device_id) FROM device_user AS du where du.user_id = u.user_id)) AS total_variants,
	(SELECT COUNT(*) FROM device_user AS du where du.user_id = u.user_id) AS total_device,
	(SELECT COUNT(*) FROM device AS d WHERE d.status_id =1) AS total_active_device,
	(SELECT COUNT(*) FROM device AS d WHERE d.status_id !=1) AS total_inactive_device
FROM users AS u 
INNER JOIN status_type AS st ON st.status_id = u.status_id
INNER JOIN roles AS r ON r.role_id = u.role_id
INNER JOIN facilities AS f ON f.facility_id = u.facility_id
INNER JOIN user_authentication AS ua ON ua.user_id = u.user_id
INNER JOIN organization AS o ON o.organization_id = u.organization_id
LEFT JOIN organization_city AS oc ON oc.organization_id = o.organization_id
LEFT JOIN city AS c ON c.city_id = oc.city_id
LEFT JOIN region AS reg ON reg.region_id = c.region_id
WHERE u.user_id = $1`;
};

export const getCategoriesQuery = () => {
  return `SELECT
    ROW_NUMBER() OVER (ORDER BY c.created_at) AS s_no,
	c.category_id AS id,
	c.name,
	c.comments,
	(SELECT COUNT(DISTINCT(sc.sub_category_id)) FROM sub_category AS sc WHERE sc.category_id = c.category_id) AS total_sub_category,
	(SELECT COUNT(DISTINCT(d.device_id)) FROM device AS d WHERE d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id))) AS total_device,
	(SELECT COUNT(DISTINCT(d.device_id)) FROM device AS d WHERE d.status_id = 1 AND d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id))) AS total_active_device,
	(SELECT COUNT(DISTINCT(d.device_id)) FROM device AS d WHERE d.status_id = 2 AND d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id))) AS total_inactive_device,
	(SELECT COUNT(DISTINCT(v.variant_id)) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id)) AS total_variants,
   (SELECT COUNT(DISTINCT(cd.city_id)) FROM city_device AS cd WHERE cd.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id)))) AS total_cities,
   (SELECT COUNT(DISTINCT(rd.region_id)) FROM region_device AS rd WHERE rd.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id)))) AS total_regions,
   (SELECT COUNT(DISTINCT(d.facility_id)) FROM device AS d WHERE d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id))) AS total_facility,
(SELECT COUNT(DISTINCT(od.organization_id)) FROM organization_device AS od WHERE od.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT(sc.sub_category_id) FROM sub_category AS sc WHERE sc.category_id = c.category_id)))) AS total_orgs,
  c.created_at,
  c.last_updated_at,
  c.comments
FROM category AS c
ORDER BY c.created_at ASC`;
};

// export const graphDataQuery = (
//   lastInterval: number,
//   rangeFrom: any,
//   rangeTo: any,
//   paramType: string,
//   tableName: string,
// ) => {
//   const intervalValues: any = {
//     15: `date_trunc('minute', mdrd.created_at) AS date_time_bucket`,
//     30: `date_trunc('minute', mdrd.created_at) AS date_time_bucket`,
//     60: `date_trunc('minute', mdrd.created_at) AS date_time_bucket`,
//     180: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 10) * interval '10 minutes' AS date_time_bucket`,
//     360: `date_trunc('hour', mdrd.created_at)
//       + floor(date_part('minute', mdrd.created_at) / 20) * interval '20 minutes' AS date_time_bucket`,
//     720: `date_trunc('hour', mdrd.created_at)
//       + floor(date_part('minute', mdrd.created_at) / 30) * interval '30 minutes' AS date_time_bucket`,
//     1440: `date_trunc('hour', mdrd.created_at)
//       + floor(date_part('minute', mdrd.created_at) / 60) * interval '60 minutes' AS date_time_bucket`,
//     4320: `date_trunc('hour', mdrd.created_at)
//       + floor(date_part('minute', mdrd.created_at) / 180) * interval '180 minutes' AS date_time_bucket`,
//     10080: `date_trunc('hour', mdrd.created_at)
//       + floor(date_part('minute', mdrd.created_at) / 360) * interval '360 minutes' AS date_time_bucket`,
//   };

//   const columns = [
//     "ph",
//     "chlorine",
//     "tds",
//     "conductivity",
//     "temperature",
//     "created_at AS date_time_bucket",
//   ];

//   const avgColumns: any = {
//     ph: "AVG(mdrd.ph) AS ph",
//     chlorine: "AVG(mdrd.chlorine) AS chlorine",
//     tds: "AVG(mdrd.tds) AS tds",
//     conductivity: "AVG(mdrd.conductivity) AS conductivity",
//     temperature: "AVG(mdrd.temperature) AS temperature",
//   };

//   let sqlQuery = `SELECT `;

//   if (lastInterval) {
//     avgColumns["dateTimeColumn"] =
//       intervalValues[lastInterval];

//     if (paramType == "all") {
//       sqlQuery += Object.values(avgColumns).join(",");
//     } else {
//       sqlQuery += avgColumns[paramType];
//       sqlQuery += `, ${avgColumns["dateTimeColumn"]}`;
//     }
//   } else {
//     if (paramType == "all") {
//       sqlQuery += columns.join(",");
//     } else {
//       sqlQuery += `mdrd.${paramType}, mdrd.created_at AS date_time_bucket`;
//     }
//   }

//   sqlQuery += `
//   FROM ${tableName} AS mdrd
//   WHERE
//     mdrd.device_id = $1`;

//   if (lastInterval) {
//     sqlQuery += `  AND mdrd.created_at >= NOW() - INTERVAL '${lastInterval} minute'`;
//   }

//   if (rangeFrom & rangeTo) {
//     sqlQuery += ` AND DATE(mdrd.created_at) > '${rangeFrom}'
//       AND DATE(mdrd.created_at) < '${rangeTo}'`;
//   }

//   if (lastInterval) {
//     sqlQuery += `  GROUP BY date_time_bucket`;
//   }
//   sqlQuery += ` ORDER BY date_time_bucket DESC`;
//   return sqlQuery;
// };

export const graphDataQuery = (
  lastInterval: number,
  rangeFrom: any,
  rangeTo: any,
  paramType: string,
  tableName: string,
  alltype?: string,
) => {
  const intervalValues: any = {
    15: `date_trunc('minute', mdrd.created_at) AS date_time_bucket`,
    30: `date_trunc('minute', mdrd.created_at) AS date_time_bucket`,
    60: `date_trunc('minute', mdrd.created_at) AS date_time_bucket`,
    180: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 10) * interval '10 minutes' AS date_time_bucket`,
    360: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 20) * interval '20 minutes' AS date_time_bucket`,
    720: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 30) * interval '30 minutes' AS date_time_bucket`,
    1440: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 60) * interval '60 minutes' AS date_time_bucket`,
    4320: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 180) * interval '180 minutes' AS date_time_bucket`,
    10080: `date_trunc('hour', mdrd.created_at) + floor(date_part('minute', mdrd.created_at) / 360) * interval '360 minutes' AS date_time_bucket`,
  };

  const avgColumns: any = {
  ph: "ROUND(GREATEST(COALESCE(AVG(mdrd.ph), 0), 0), 2) AS ph",
  chlorine: "ROUND(GREATEST(COALESCE(AVG(mdrd.chlorine), 0), 0), 2) AS chlorine",
  tds: "ROUND(GREATEST(COALESCE(AVG(mdrd.tds), 0), 0), 2) AS tds",
  conductivity: "ROUND(GREATEST(COALESCE(AVG(mdrd.conductivity), 0), 0), 2) AS conductivity",
  temperature: "ROUND(GREATEST(COALESCE(AVG(mdrd.temperature), 0), 0), 2) AS temperature",
};

  // Build SELECT list
  let selectCols = "";
  if (lastInterval) {
    avgColumns["dateTimeColumn"] =
      intervalValues[lastInterval];
    if (paramType === "all") {
      //selectCols = Object.values(avgColumns).join(",");
      if (alltype === "all") {
        selectCols = Object.values(avgColumns).join(",");
      } else if (alltype && avgColumns[alltype]) {
        selectCols = `${avgColumns[alltype]}, ${avgColumns["dateTimeColumn"]}`;
      } else {
        selectCols = Object.values(avgColumns).join(",");
      }
    } else {
      selectCols = `${avgColumns[paramType]}, ${avgColumns["dateTimeColumn"]}`;
    }
  } else {
    if (paramType === "all") {
      if (alltype != "all") {
        selectCols = `mdrd.${alltype}, mdrd.created_at AS date_time_bucket`;
      } else {
        selectCols = `
        ph, chlorine, tds, conductivity, temperature,
        created_at AS date_time_bucket`;
      }
    } else {
      selectCols = `mdrd.${paramType}, mdrd.created_at AS date_time_bucket`;
    }
  }

  // Build WHERE conditions
  let whereClause = `WHERE mdrd.device_id = $1`;
  if (lastInterval) {
    whereClause += ` AND mdrd.created_at >= NOW() - INTERVAL '${lastInterval} minute'`;
  }
  if (rangeFrom && rangeTo) {
    whereClause += ` AND DATE(mdrd.created_at) > '${rangeFrom}' AND DATE(mdrd.created_at) < '${rangeTo}'`;
  }

  // Final SQL
  let sqlQuery = `
    WITH ranked AS (
      SELECT
        mdrd.*,
        NTILE(200) OVER (ORDER BY mdrd.created_at) AS bucket
      FROM ${tableName} AS mdrd
      ${whereClause}
    )
    SELECT ${selectCols}
    FROM ranked AS mdrd
  `;

  if (lastInterval) {
    sqlQuery += ` GROUP BY date_time_bucket`;
  }

  sqlQuery += ` ORDER BY date_time_bucket DESC`;

  return sqlQuery;
};

export const getDeviceCountPerMonthQuery = () => {
  return `SELECT 
      COUNT(*) AS total_devices
    FROM device AS d
    WHERE EXTRACT(YEAR FROM created_at) = $1
    AND EXTRACT(MONTH FROM created_at) = $2
    AND d.variant_id = $3
    `;
};

export const getUserPermissions = () => {
  return `SELECT u.permissions FROM users as u WHERE u.user_id = $1`;
};

export const getPermissions = () => {
  return `SELECT p.permission_id, p.name AS permission_name FROM permission AS p`;
};

export const exportAllDevices = () => {
  return `SELECT
      ROW_NUMBER() OVER (ORDER BY d.created_at) AS s_no,
      d.device_id,
      d.hardware_id,
      d.version,
      d.firmware_version,
      d.latitude,
      d.longitude,
      dh.afe_id,
      dh.sensor_id,
      dh.mac_id,
      st.name AS status_name,
      dm.name AS mode_name,
      dp.name AS protocol_name,
      dt.name AS device_tag_name,
      v.name AS variant_name,
      sc.name AS sub_category_name,
      cat.name AS category_name,
      c.name AS city_name,
      r.name AS region_name,
      f.name AS facility_name,
      o.name AS organization_name,
      d.tagged_at,
      d.last_pinged_at,
      d.created_at,
      d.last_updated_at
    FROM device AS d
    INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
    INNER JOIN status_type AS st ON st.status_id = d.status_id
    INNER JOIN device_mode AS dm ON dm.mode_id = d.mode_id
    INNER JOIN device_protocol AS dp ON dp.protocol_id = d.protocol_id
    INNER JOIN device_tag AS dt ON dt.tag_id = d.tag_id
    INNER JOIN variant AS v ON v.variant_id = d.variant_id
    INNER JOIN sub_category AS sc ON sc.sub_category_id = v.sub_category_id
    INNER JOIN category AS cat ON cat.category_id = sc.category_id
    INNER JOIN city_device AS cd ON cd.device_id = d.device_id
    INNER JOIN city AS c ON c.city_id = cd.city_id
    INNER JOIN region_device AS rd ON rd.device_id = d.device_id
    INNER JOIN region AS r ON r.region_id = rd.region_id
    INNER JOIN facilities AS f ON f.facility_id = d.facility_id
    INNER JOIN organization AS o ON o.organization_id = f.organization_id`;
};

export const getFacilityDetails = () => {
  return `SELECT
	f.name,
	f.facility_id,
	f.address,
	f.email,
	f.point_of_contact,
	f.phone_number,
	f.created_at,
	f.last_updated_at,
	c.name AS city_name,
	s.name AS status_name,
	o.name AS organization_name,
	r.name AS region_name,
	(SELECT COUNT(*) AS total_devices FROM facility_device AS rd WHERE facility_id = f.facility_id),
	(SELECT COUNT(DISTINCT (d.device_id)) AS total_active_devices FROM device AS d WHERE d.status_id = 1 AND d.device_id IN (SELECT rd.device_id FROM region_device AS rd WHERE rd.region_id = r.region_id)),
	(SELECT COUNT(DISTINCT (d.device_id)) AS total_inactive_devices FROM device AS d WHERE d.status_id = 1 AND d.device_id IN (SELECT rd.device_id FROM region_device AS rd WHERE rd.region_id = r.region_id)),
	(SELECT COUNT(DISTINCT (d.variant_id)) AS total_variants FROM device AS d WHERE d.device_id IN (SELECT rd.device_id FROM region_device AS rd WHERE rd.region_id = r.region_id)),
	(SELECT COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT (d.variant_id) FROM device AS d WHERE d.device_id IN (SELECT rd.device_id FROM region_device AS rd WHERE rd.region_id = r.region_id))),
	(SELECT COUNT(DISTINCT(sc.category_id)) AS total_category FROM sub_category AS sc WHERE sc.sub_category_id IN (SELECT DISTINCT(v.sub_category_id) FROM variant AS v WHERE v.sub_category_id IN (SELECT DISTINCT (d.variant_id) FROM device AS d WHERE d.device_id IN (SELECT rd.device_id FROM region_device AS rd WHERE rd.region_id = r.region_id))))
FROM facilities AS f
LEFT JOIN status_type AS s ON s.status_id = f.status_id
LEFT JOIN organization AS o ON o.organization_id = f.organization_id
LEFT JOIN organization_region AS orgr ON orgr.organization_id = o.organization_id
LEFT JOIN region AS r ON r.region_id = orgr.region_id
LEFT JOIN city_facility AS cf ON cf.facility_id = f.facility_id
LEFT JOIN city AS c ON c.city_id = cf.city_id
WHERE f.facility_id = $1`;
};

export const orgDetailsQuery = () => {
  return `
    SELECT
      o.organization_id      AS id,
      o.name,
      o.address,
      o.email,
      o.phone_number,
      o.website,
      o.type_id,
      o.status_id,
      o.comments,
      o.created_at,
      o.last_updated_at,
      c.name AS city_name,
      r.name AS region_name,
      t.name                 AS type_name,
      s.name                 AS status_name,
      o.last_updated_at,
(SELECT COUNT(*) AS total_devices FROM organization_device WHERE organization_id= o.organization_id),
(SELECT COUNT(DISTINCT(d.device_id)) as total_active_devices FROM device AS d WHERE d.status_id = 1 AND d.device_id IN (
	(SELECT DISTINCT(od.device_id) FROM organization_device AS od WHERE od.organization_id= o.organization_id)
)),
(SELECT COUNT(DISTINCT(d.device_id)) as total_inactive_devices FROM device AS d WHERE d.status_id = 2 AND d.device_id IN (
	(SELECT DISTINCT(od.device_id) FROM organization_device AS od WHERE od.organization_id= o.organization_id)
)),
 (SELECT COUNT(DISTINCT (sc.category_id)) AS total_categories
        FROM sub_category AS sc
        WHERE sc.sub_category_id IN (
          SELECT 
            DISTINCT(v.sub_category_id)
          FROM variant AS v 
          WHERE v.variant_id IN (
            SELECT 
              DISTINCT (d.variant_id) 
              FROM device AS d 
            WHERE d.device_id IN (
              SELECT 
                DISTINCT(od.device_id) 
              FROM organization_device AS od 
              WHERE od.organization_id= o.organization_id
            )
          )
        )
      ),
		(SELECT 
            COUNT(DISTINCT(v.sub_category_id)) as total_sub_categories
          FROM variant AS v 
          WHERE v.variant_id IN (
            SELECT 
              DISTINCT (d.variant_id) 
              FROM device AS d 
            WHERE d.device_id IN (
              SELECT 
                DISTINCT(od.device_id) 
              FROM organization_device AS od 
              WHERE od.organization_id= o.organization_id
            )
          )
        ),
		  (SELECT 
              COUNT(DISTINCT (d.variant_id)) AS total_variants
              FROM device AS d 
            WHERE d.device_id IN (
              SELECT 
                DISTINCT(od.device_id) 
              FROM organization_device AS od 
              WHERE od.organization_id= o.organization_id
            )
          ),
	  (SELECT COUNT(*) AS total_facilities FROM facilities WHERE organization_id= o.organization_id)
    FROM organization AS o
    LEFT JOIN organization_type   AS t ON t.type_id   = o.type_id
    LEFT JOIN organization_city as oc ON oc.organization_id = o.organization_id
    LEFT JOIN organization_region as orgr ON orgr.organization_id = o.organization_id
    LEFT JOIN region AS r ON r.region_id = orgr.region_id
    LEFT JOIN city AS c ON c.city_id = oc.city_id
    LEFT JOIN status_type AS s ON s.status_id = o.status_id
    WHERE o.organization_id = $1
    ORDER BY o.created_at DESC;
  `;
};

export const getFacilityDetailsByName = () => {
  return `SELECT * FROM facilities AS f WHERE LOWER(f.name) = $1`;
};

export const orgDetailsByNameQuery = () => {
  return `SELECT * FROM organization as o WHERE LOWER(o.name) = $1`;
};

export const getVariants = (subCategoryId?: string) => {
  let rawSql = `SELECT
        ROW_NUMBER() OVER (ORDER BY v.created_at) AS s_no,
        v.variant_id AS id,
        v.name,
        v.comments,
        v.sub_category_id,
        v.created_at,
        v.last_updated_at,
        sc.name AS subcategory_name,
        c.name AS category_name,
        (SELECT COUNT(*) FROM device AS d WHERE d.variant_id = v.variant_id) AS total_devices,
        (SELECT COUNT(*) FROM device AS d WHERE d.status_id = 1 AND d.variant_id = v.variant_id) AS total_active_devices,
        (SELECT COUNT(*) FROM device AS d WHERE d.status_id = 0 AND d.variant_id = v.variant_id) AS total_inactive_devices,
        (SELECT COUNT(DISTINCT(d.facility_id)) FROM device AS d WHERE d.variant_id = v.variant_id) AS total_facilities,
        (SELECT COUNT(DISTINCT(od.organization_id)) FROM organization_device AS od WHERE od.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id = v.variant_id)) AS total_orgs,
        (SELECT COUNT(DISTINCT(cd.city_id)) FROM city_device AS cd WHERE cd.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id = v.variant_id)) AS total_cities,
        (SELECT COUNT(DISTINCT(rd.region_id)) FROM region_device AS rd WHERE rd.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id = v.variant_id)) AS total_regions
     FROM variant v
     LEFT JOIN sub_category sc ON v.sub_category_id = sc.sub_category_id
     LEFT JOIN category c ON sc.category_id = c.category_id`;

  if (subCategoryId) {
    rawSql += ` WHERE v.sub_category_id = $1`;
  }

  rawSql += ` ORDER BY v.created_at ASC`;
  return rawSql;
};

export const getSubcategories = (categoryId?: string) => {
  let rawSql = `SELECT
    ROW_NUMBER() OVER (ORDER BY s.created_at) AS s_no,
    s.sub_category_id AS id,
    s.name,
    s.comments,
    s.category_id,
    s.created_at,
    s.last_updated_at,
    c.name AS category_name,
    (SELECT COUNT(DISTINCT(od.organization_id)) AS total_orgs FROM organization_device AS od WHERE od.device_id IN (
    SELECT DISTINCT(d.device_id)
    FROM device AS d 
    WHERE 
      d.variant_id IN (
          SELECT v.variant_id 
          FROM variant AS v 
          WHERE v.sub_category_id =  s.sub_category_id
    ))),
    (SELECT COUNT(DISTINCT(cf.city_id)) AS total_cities FROM city_facility AS cf WHERE cf.facility_id IN (
      SELECT DISTINCT(d.facility_id)
      FROM device AS d 
      WHERE 
        d.variant_id IN (
            SELECT v.variant_id 
            FROM variant AS v 
            WHERE v.sub_category_id = s.sub_category_id
    ))),
    (SELECT COUNT(DISTINCT (d.facility_id)) AS total_facilities
    FROM device AS d 
    WHERE 
      d.variant_id IN (
          SELECT v.variant_id 
          FROM variant AS v 
          WHERE v.sub_category_id = s.sub_category_id
    )),
    (SELECT COUNT(*) FROM device AS d WHERE d.variant_id IN (SELECT v.variant_id FROM variant AS v WHERE v.sub_category_id = s.sub_category_id)) AS total_devices,
    (SELECT COUNT(DISTINCT(d.device_id)) FROM device AS d WHERE d.status_id = 1 AND d.variant_id IN (SELECT v.variant_id FROM variant AS v WHERE v.sub_category_id = s.sub_category_id)) AS total_active_devices,
    (SELECT COUNT(DISTINCT(d.device_id)) FROM device AS d WHERE d.status_id = 2 AND d.variant_id IN (SELECT v.variant_id FROM variant AS v WHERE v.sub_category_id = s.sub_category_id)) AS total_inactive_devices,
    (SELECT COUNT(*) FROM variant AS v WHERE v.sub_category_id = s.sub_category_id) AS total_variant,
    (SELECT COUNT(DISTINCT(rd.region_id)) FROM region_device AS rd WHERE rd.device_id IN (SELECT DISTINCT(d.device_id) FROM device AS d WHERE d.variant_id IN (SELECT DISTINCT(v.variant_id) FROM variant AS v WHERE v.sub_category_id = s.sub_category_id))) AS total_regions
    FROM sub_category s
    LEFT JOIN category c ON s.category_id = c.category_id`;

  if (categoryId) {
    rawSql += ` WHERE s.category_id = $1`;
  }

  rawSql += ` ORDER BY s.created_at ASC`;

  return rawSql;
};

export const updateRegionQuery = () => {
  let rawSql = `UPDATE region SET
    name = $1,
    comments = $2,
    last_updated_at = NOW()
  WHERE region_id = $3`;
  return rawSql;
};

export const updateCategoryQuery = () => {
  let rawSql = `UPDATE category SET
    name = $1,
    comments = $2,
    last_updated_at = NOW()
  WHERE category_id = $3`;
  return rawSql;
};

export const updateSubCategoryQuery = () => {
  let rawSql = `UPDATE sub_category SET
    name = $1,
    comments = $2,
    last_updated_at = NOW()
  WHERE sub_category_id = $3`;
  return rawSql;
};

export const updateVariantQuery = () => {
  let rawSql = `UPDATE variant SET
    name = $1,
    comments = $2,
    last_updated_at = NOW()
  WHERE variant_id = $3`;
  return rawSql;
};

export const updateCityQuery = () => {
  let rawSql = `UPDATE city SET
    name = $1,
    comments = $2,
    region_id = $3,
    last_updated_at = NOW()
  WHERE city_id = $4`;
  return rawSql;
};

export const exportFacilitiesQuery = () => {
  return `SELECT
    ROW_NUMBER() OVER (ORDER BY f.created_at DESC) AS s_no,
    f.facility_id       AS id,
    f.name,
    f.address,
    f.email,
    f.phone_number,
    f.point_of_contact,
    f.website,
    f.status_id,
    f.comments,
    f.created_at,
    f.last_updated_at,
    f.organization_id,
    s.name              AS status_name,
    o.name              AS organization_name,
    r.name              AS region_name,
    c.name              AS city_name,
    (SELECT COUNT(*) FROM device d WHERE d.facility_id = f.facility_id) AS device_count,
    (SELECT COUNT(*) FROM device d WHERE d.status_id = 1 AND d.facility_id = f.facility_id) AS total_active_devices,
    (SELECT COUNT(*) FROM device d WHERE d.status_id = 2 AND d.facility_id = f.facility_id) AS total_inactive_devices,
    (SELECT COUNT(DISTINCT sc.category_id)
     FROM sub_category sc
     WHERE sc.sub_category_id IN (
        SELECT DISTINCT v.sub_category_id
        FROM variant v
        WHERE v.variant_id IN (
            SELECT DISTINCT d.variant_id
            FROM device d
            WHERE d.facility_id = f.facility_id
        )
     )
    ) AS total_categories,
    (SELECT COUNT(DISTINCT v.sub_category_id)
     FROM variant v
     WHERE v.variant_id IN (
         SELECT DISTINCT d.variant_id
         FROM device d
         WHERE d.facility_id = f.facility_id
     )
    ) AS total_sub_categories,
    (SELECT COUNT(DISTINCT d.variant_id)
     FROM device d
     WHERE d.facility_id = f.facility_id
    ) AS total_variants
FROM facilities f
LEFT JOIN status_type s ON s.status_id = f.status_id
LEFT JOIN organization o ON o.organization_id = f.organization_id
LEFT JOIN organization_region or_j ON or_j.organization_id = o.organization_id
LEFT JOIN region r ON r.region_id = or_j.region_id
LEFT JOIN organization_city oc_j ON oc_j.organization_id = o.organization_id
LEFT JOIN city c ON c.city_id = oc_j.city_id
ORDER BY f.created_at DESC`;
};

export const createFacilityQuery = () => {
  return `INSERT INTO facilities
        (name, address, email, phone_number, point_of_contact,
         website, status_id, comments, organization_id, manager_name)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING
        facility_id,
        name,
        address,
        email,
        phone_number,
        point_of_contact,
        website,
        status_id,
        comments,
        organization_id,
        created_at,
        last_updated_at`;
};

export const updateFacilityQuery = () => {
  return `UPDATE facilities
      SET
        name = $1,
        address = $2,
        email = $3,
        phone_number = $4,
        point_of_contact = $5,
        website = $6,
        comments = $7,
        organization_id = $8,
        manager_name = $9,
        last_updated_at = NOW()
      WHERE facility_id = $10
      RETURNING
        facility_id AS id,
        name,
        address,
        email,
        phone_number,
        point_of_contact,
        website,
        status_id,
        comments,
        organization_id,
        created_at,
        last_updated_at`;
};

export const createCityFacility = () => {
  return `INSERT INTO city_facility (facility_id, city_id)
      VALUES ($1, $2)
      RETURNING *`;
};

export const insertVariantQuery = () => {
  return `INSERT INTO variant (name, sub_category_id, comments)
     VALUES ($1, $2, $3)
     RETURNING
       variant_id AS id,
       name,
       sub_category_id,
       comments,
       created_at,
       last_updated_at`;
};

export const insertSubCategoryQuery = () => {
  return `INSERT INTO sub_category (name, comments, category_id)
     VALUES ($1, $2, $3)
     RETURNING
       sub_category_id AS id,
       name,
       comments,
       category_id,
       created_at,
       last_updated_at`;
};

export const insertCategoryQuery = () => {
  return `INSERT INTO category (name, comments)
     VALUES ($1, $2)
     RETURNING
       category_id AS id,
       name,
       comments,
       created_at,
       last_updated_at`;
};

export const insertOrgQuery = () => {
  return ` INSERT INTO organization
      (name, address, email, phone_number, website,
       type_id, status_id, comments)
    VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING
      organization_id AS id, -- <--- ADD THIS ALIAS HERE
      name,
      address,
      email,
      phone_number,
      website,
      type_id,
      status_id,
      comments,
      created_at,
      last_updated_at`;
};

export const updateOrgQuery = () => {
  return `UPDATE organization
      SET
        name = $1,
        address = $2,
        email = $3,
        phone_number = $4,
        website = $5,
        type_id = $6,
        comments = $7,
        last_updated_at = NOW()
    WHERE organization_id = $8
    RETURNING
      organization_id AS id,
      name,
      address,
      email,
      phone_number,
      website,
      type_id,
      comments,
      created_at,
      last_updated_at`;
};

export const getAllOrgsQuery = () => {
  return `SELECT
      o.organization_id      AS id,
      o.name,
      o.address,
      o.email,
      o.phone_number,
      o.website,
      o.type_id,
      o.status_id,
      o.comments,
      o.created_at,
      o.last_updated_at,
      c.name AS city_name,
      r.name AS region_name,
      t.name                 AS type_name,
      s.name                 AS status_name,
	  (SELECT COUNT(*) AS "total_devices" FROM organization_device WHERE organization_id= o.organization_id),
	  (SELECT COUNT(*) AS "total_facilities" FROM facilities WHERE organization_id= o.organization_id)
    FROM organization AS o
    LEFT JOIN organization_type   AS t ON t.type_id   = o.type_id
    LEFT JOIN organization_city as oc ON oc.organization_id = o.organization_id
    LEFT JOIN organization_region as orgr ON orgr.organization_id = o.organization_id
    LEFT JOIN region AS r ON r.region_id = orgr.region_id
    LEFT JOIN city AS c ON c.city_id = oc.city_id
    LEFT JOIN status_type AS s ON s.status_id = o.status_id
    ORDER BY o.created_at DESC `;
};

export const exportAllOrgQuery = () => {
  return `SELECT
      ROW_NUMBER() OVER (ORDER BY o.created_at DESC) AS s_no,
      o.organization_id      AS id,
      o.name,
      o.address,
      o.email,
      o.phone_number,
      o.website,
      o.type_id,
      o.status_id,
      o.comments,
      o.created_at,
      o.last_updated_at,
      c.name                 AS city_name,
      r.name                 AS region_name,
      t.name                 AS type_name,
      s.name                 AS status_name,
      (SELECT COUNT(*) FROM organization_device WHERE organization_id = o.organization_id) AS total_devices,
      (SELECT COUNT(*) FROM facilities WHERE organization_id = o.organization_id) AS total_facilities,
      (SELECT COUNT(*) FROM organization_device AS od 
       WHERE od.organization_id = o.organization_id 
         AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
      (SELECT COUNT(*) FROM organization_device AS od 
       WHERE od.organization_id = o.organization_id 
         AND od.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
  (SELECT COUNT(DISTINCT(sc.category_id)) AS total_categories FROM sub_category AS sc WHERE sc.sub_category_id IN (
  SELECT DISTINCT(v.sub_category_id)
  FROM variant AS v WHERE v.variant_id IN 
  (SELECT DISTINCT(d.variant_id) FROM device AS d WHERE d.device_id IN (
  SELECT 
    DISTINCT(od.device_id )
  FROM organization_device AS od WHERE od.organization_id = o.organization_id)))),
  (SELECT COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
  FROM variant AS v WHERE v.variant_id IN 
  (SELECT DISTINCT(d.variant_id) FROM device AS d WHERE d.device_id IN (
  SELECT 
    DISTINCT(od.device_id )
  FROM organization_device AS od WHERE od.organization_id = o.organization_id))),
     (SELECT COUNT(DISTINCT(d.variant_id)) AS total_variants FROM device AS d WHERE d.device_id IN (
  SELECT 
    DISTINCT(od.device_id )
  FROM organization_device AS od WHERE od.organization_id = o.organization_id))
  FROM organization AS o
  LEFT JOIN organization_type AS t ON t.type_id = o.type_id
  LEFT JOIN organization_city AS oc ON oc.organization_id = o.organization_id
  LEFT JOIN organization_region AS orgr ON orgr.organization_id = o.organization_id
  LEFT JOIN region AS r ON r.region_id = orgr.region_id
  LEFT JOIN city AS c ON c.city_id = oc.city_id
  LEFT JOIN status_type AS s ON s.status_id = o.status_id
  ORDER BY o.created_at DESC`;
};

export const registerBulkOrganizationsQuery = () => {
  return ` INSERT INTO organization
      (type_id, status_id, name, email, phone_number, address, website, comments, created_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
    ON CONFLICT (email) DO NOTHING
    RETURNING *`;
};

export const insertOrgDeviceQuery = () => {
  return `INSERT INTO organization_device (organization_id, device_id) VALUES($1, $2)`;
};

export const getOrgRegionCityQuery = () => {
  return `SELECT
        o.organization_id,
        r.region_id,
        r.name AS region_name,
        c.city_id,
        c.name AS city_name
      FROM organization AS o
      LEFT JOIN organization_region AS or_junction ON o.organization_id = or_junction.organization_id
      LEFT JOIN region              AS r           ON or_junction.region_id = r.region_id
      LEFT JOIN organization_city   AS oc_junction ON o.organization_id = oc_junction.organization_id
      LEFT JOIN city                AS c           ON oc_junction.city_id = c.city_id
      WHERE o.organization_id = $1`;
};

export const exportAllCityQuery = () => {
  return `
    SELECT 
      ROW_NUMBER() OVER (ORDER BY c.created_at) AS s_no,
      c.city_id,
      c.name AS city_name ,
      r.name AS region_name,
      c.created_at,
      c.last_updated_at,
      (SELECT COUNT(*) FROM organization_region AS orgr WHERE orgr.region_id = r.region_id) AS total_organization,
      (SELECT COUNT(*) FROM city_facility AS cf WHERE cf.city_id = c.city_id) AS total_facility,
      (SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id = c.city_id) AS total_devices,
      (SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id = c.city_id AND cd.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 1)) AS total_active_devices,
      (SELECT COUNT(*) FROM city_device AS cd WHERE cd.city_id = c.city_id AND cd.device_id IN (SELECT d.device_id FROM device AS d WHERE d.status_id = 2)) AS total_inactive_devices,
      (SELECT (SELECT COUNT(*) FROM variant AS v WHERE v.variant_id IN (SELECT d.variant_id FROM device AS d WHERE d.device_id IN (SELECT cd.device_id FROM city_device AS cd WHERE cd.city_id = c.city_id))) AS total_variants),
      (SELECT COUNT(*) AS total_orgs FROM organization_city AS oc WHERE oc.city_id = c.city_id),
      (SELECT COUNT(DISTINCT (sc.category_id)) AS total_categories
        FROM sub_category AS sc
        WHERE sc.sub_category_id IN (
          SELECT DISTINCT(v.sub_category_id)
          FROM variant AS v WHERE v.variant_id IN (
            SELECT DISTINCT (d.variant_id )
            FROM device AS d 
            WHERE d.device_id IN (
                SELECT DISTINCT(cd.device_id) 
                FROM city_device AS cd 
                WHERE cd.city_id = c.city_id
              )
          )
)),
      (SELECT COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
          FROM variant AS v WHERE v.variant_id IN (
            SELECT DISTINCT (d.variant_id )
            FROM device AS d 
            WHERE d.device_id IN (
                SELECT DISTINCT(cd.device_id) 
                FROM city_device AS cd 
                WHERE cd.city_id = c.city_id
              )
      )),
      c.comments
    FROM city AS c
    INNER JOIN region AS r ON r.region_id = c.region_id
  `;
};

export const getCityIdByNameQuery = () => {
  return `SELECT
      city_id AS id,
      name,
      region_id,
      comments,
      created_at,
      last_updated_at
    FROM city
    WHERE name = $1;
  `;
};

export const cityDetailsQuery = () => {
  return `
  SELECT 
    c.city_id, 
    c.name  AS city_name,
    r.name AS region_name,
    (SELECT COUNT(*) FROM city_facility AS cf WHERE cf.city_id = c.city_id) AS total_facilities,
    (SELECT COUNT(*) FROM city_device AS cf WHERE cf.city_id = c.city_id) AS total_device,
  (SELECT COUNT(DISTINCT(d.device_id)) as total_active_devices
  FROM device AS d 
  WHERE d.status_id = 1 
  AND d.device_id IN (
    SELECT 
      DISTINCT(cf.device_id) 
    FROM city_device AS cf 
    WHERE cf.city_id = c.city_id
  )),
  (SELECT COUNT(DISTINCT(d.device_id)) as total_inactive_devices
  FROM device AS d 
  WHERE d.status_id = 2 
  AND d.device_id IN (
    SELECT 
      DISTINCT(cf.device_id) 
    FROM city_device AS cf 
    WHERE cf.city_id = c.city_id
  )),
  (SELECT COUNT(DISTINCT(d.variant_id)) AS total_variants
  FROM device AS d 
  WHERE d.status_id = 1 
  AND d.device_id IN (
    SELECT 
      DISTINCT(cf.device_id) 
    FROM city_device AS cf 
    WHERE cf.city_id = c.city_id
  )),
  (SELECT 
    COUNT(DISTINCT(v.sub_category_id )) as total_sub_categories
  FROM variant AS v 
  WHERE v.variant_id IN
  (SELECT DISTINCT(d.variant_id)
  FROM device AS d 
  WHERE d.status_id = 1 
  AND d.device_id IN (
    SELECT 
      DISTINCT(cf.device_id) 
    FROM city_device AS cf 
    WHERE cf.city_id = c.city_id
  ))),
  (SELECT COUNT(DISTINCT(sc.category_id)) AS total_categories 
  FROM sub_category AS sc 
  WHERE sc.sub_category_id IN
  (SELECT 
    DISTINCT(v.sub_category_id)
  FROM variant AS v 
  WHERE v.variant_id IN
  (SELECT DISTINCT(d.variant_id)
  FROM device AS d 
  WHERE d.status_id = 1 
  AND d.device_id IN (
    SELECT 
      DISTINCT(cf.device_id) 
    FROM city_device AS cf 
    WHERE cf.city_id = c.city_id
  )))),
    (SELECT COUNT(*) FROM organization_region AS orgo WHERE orgo.region_id = c.region_id) AS total_organizations,
    c.created_at,
    c.last_updated_at
  FROM city AS C
  INNER JOIN region AS r ON r.region_id = c.region_id
  WHERE c.city_id = $1
      `;
};

// export const mpDeviceDataQuery = () => {
//   return `
//     SELECT
//   data_id,
//   device_id,
//   ph,
//   chlorine,
//   tds,
//   temperature,
//   conductivity,
//   TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at
// FROM mp_device_data
// WHERE device_id = (
//   SELECT device_id
//   FROM device
//   WHERE device_id = $1
//   LIMIT 1
// )
// ORDER BY created_at DESC`;
// };

export const mpDeviceDataQuery = (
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
      ROUND(GREATEST(COALESCE(ph, 0), 0), 2) AS ph,
      ROUND(GREATEST(COALESCE(chlorine, 0), 0), 2) AS chlorine,
      ROUND(GREATEST(COALESCE(tds, 0), 0), 2) AS tds,
      ROUND(GREATEST(COALESCE(temperature, 0), 0), 2) AS temperature,
      ROUND(GREATEST(COALESCE(conductivity, 0), 0), 2) AS conductivity,
      TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at 
    FROM mp_device_data
    WHERE device_id = (
      SELECT device_id
      FROM device
      WHERE device_id = $1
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

// export const mpDeviceRawDataQuery = () => {
//   return `
//     SELECT
//   data_id,
//   device_id,
//       r11,
//       r12,
//       r13,
//       r14,
//       r21,
//       r22,
//       r23,
//       r24,
//       r31,
//       r32,
//       r33,
//       r34,
//       t1,
//       t2,
//       c1,
//       c2,
//       r11_2w,
//       r12_2w,
//       r33_2w,
//       r34_2w,
//       ph,
//       chlorine,
//       tds,
//       temperature,
//       conductivity,
//       TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at
// FROM mp_device_raw_data
// WHERE device_id = (
//   SELECT device_id
//   FROM device
//   WHERE device_id = $1
//   LIMIT 1
// )
// ORDER BY created_at DESC
// `;
// };

export const mpDeviceRawDataQuery = (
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
      ROUND(r11::numeric, 2) AS r11,
      ROUND(r12::numeric, 2) AS r12,
      ROUND(r13::numeric, 2) AS r13,
      ROUND(r14::numeric, 2) AS r14,
      ROUND(r21::numeric, 2) AS r21,
      ROUND(r22::numeric, 2) AS r22,
      ROUND(r23::numeric, 2) AS r23,
      ROUND(r24::numeric, 2) AS r24,
      ROUND(r31::numeric, 2) AS r31,
      ROUND(r32::numeric, 2) AS r32,
      ROUND(r33::numeric, 2) AS r33,
      ROUND(r34::numeric, 2) AS r34,
      ROUND(t1::numeric, 2) AS t1,
      ROUND(t2::numeric, 2) AS t2,
      ROUND(c1::numeric, 2) AS c1,
      ROUND(c2::numeric, 2) AS c2,
      ROUND(r11_2w::numeric, 2) AS r11_2w,
      ROUND(r12_2w::numeric, 2) AS r12_2w,
      ROUND(r33_2w::numeric, 2) AS r33_2w,
      ROUND(r34_2w::numeric, 2) AS r34_2w,
      ROUND(ph::numeric, 2) AS ph,
      ROUND(chlorine::numeric, 2) AS chlorine,
      ROUND(tds::numeric, 2) AS tds,
      ROUND(temperature::numeric, 2) AS temperature,
      ROUND(conductivity::numeric, 2) AS conductivity,
      TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at 
    FROM mp_device_raw_data
    WHERE device_id = (
      SELECT device_id
      FROM device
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

export const deviceLatestDataQuery = (
  selectedColumns: any,
  tableName: string,
) => {
 
  return `SELECT
    ${selectedColumns.join(",")},
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN ph END) OVER (), 0), 0), 2) AS avg_ph_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN chlorine END) OVER (), 0), 0), 2) AS avg_chlorine_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN tds END) OVER (), 0), 0), 2) AS avg_tds_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN temperature END) OVER (), 0), 0), 2) AS avg_temperature_today,
    ROUND(GREATEST(COALESCE(AVG(CASE WHEN DATE(created_at) = CURRENT_DATE THEN conductivity END) OVER (), 0), 0), 2) AS avg_conductivity_today
    FROM ${tableName}
    WHERE device_id = (
      SELECT device_id
      FROM device
      WHERE device_id = $1
      LIMIT 1
    )
    ORDER BY data_id DESC
    LIMIT 1;
    `;
};

export const deviceMPRawDataQuery = () => {
  return `
    SELECT
    	ROW_NUMBER() OVER (ORDER BY mdrd.data_id DESC) AS s_no,
      d.device_id,
      d.hardware_id,
      d.longitude,
      d.latitude,
      d.comments,
      d.tagged_at,
      d.last_updated_at,
      d.mode_id,
      mdrd.r11,
      mdrd.r12,
      mdrd.r13,
      mdrd.r14,
      mdrd.r21,
      mdrd.r22,
      mdrd.r23,
      mdrd.r24,
      mdrd.r31,
      mdrd.r32,
      mdrd.r33,
      mdrd.r34,
      mdrd.t1,
      mdrd.t2,
      mdrd.c1,
      mdrd.c2,
      mdrd.r11_2w,
      mdrd.r12_2w,
      mdrd.r33_2w,
      mdrd.r34_2w,
	    mdrd.ph,
		  mdrd.chlorine,      
		  mdrd.tds,           
		  mdrd.temperature,         
		  mdrd.conductivity,
      dh.sensor_id,
      dh.afe_id,
      dh.mac_id,
      TO_CHAR(mdrd.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at,
      mdrd.created_at::date AS entry_date,
      mdrd.created_at::time AS entry_time
    FROM device AS d
    LEFT JOIN mp_device_raw_data AS mdrd ON mdrd.device_id     = d.device_id::uuid
    LEFT JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id 
    WHERE d.device_id = $1
    ORDER BY mdrd.data_id DESC
    `;
};

export const deviceMPDataQuery = () => {
  return `SELECT
        ROW_NUMBER() OVER (ORDER BY mdd.data_id DESC) AS s_no,
        d.device_id,
        d.hardware_id,
        d.longitude,
        d.latitude,
        d.comments,
        d.tagged_at,
        d.last_updated_at,
        d.mode_id,
        mdd.ph,
        mdd.chlorine,      
        mdd.tds,           
        mdd.temperature,         
        mdd.conductivity,
        dh.sensor_id,
        dh.afe_id,
        dh.mac_id,
        TO_CHAR(mdd.created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at,
        mdd.created_at::date AS entry_date,
        mdd.created_at::time AS entry_time
      FROM device AS d
      LEFT JOIN mp_device_data AS mdd  ON mdd.device_id     = d.device_id::uuid
      INNER JOIN device_hardware AS dh ON dh.hardware_id = d.hardware_id
      WHERE d.device_id = $1
      ORDER BY mdd.data_id DESC
      `;
};

export const deviceDetailsQuery = () => {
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
      FROM device AS d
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

export const deviceInfoQuery = () => {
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
  
      FROM device AS d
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

export const deviceByIdQuery = () => {
  return `
    SELECT
      d.hardware_id       AS device_id,
      d.comments,
      d.created_at,
      d.tagged_at,
      d.last_updated_at,
      d.tag_id, -- Include tag_id

      st.name       AS status_name,
      org.name      AS organization_name,
      fac.name      AS facility_name,
      r.name        AS region_name,
      cty.name      AS city_name,
      cat.name      AS category_name,
      sc.name       AS subcategory_name,
      v.name        AS variant_name

    FROM device AS d
    LEFT JOIN status_type       AS st  ON st.status_id       = d.status_id
    LEFT JOIN facilities        AS fac ON fac.facility_id    = d.facility_id
    LEFT JOIN variant           AS v   ON v.variant_id       = d.variant_id
    LEFT JOIN sub_category      AS sc  ON sc.sub_category_id = v.sub_category_id
    LEFT JOIN category          AS cat ON cat.category_id    = sc.category_id
    LEFT JOIN organization_device AS od  ON od.device_id = d.hardware_id
    LEFT JOIN organization        AS org ON org.organization_id = od.organization_id
    LEFT JOIN region_device       AS rd  ON rd.device_id = d.hardware_id
    LEFT JOIN region              AS r   ON r.region_id  = rd.region_id
    LEFT JOIN city_device         AS cd  ON cd.device_id = d.hardware_id
    LEFT JOIN city                AS cty ON cty.city_id  = cd.city_id
    WHERE d.hardware_id = $1
    LIMIT 1`;
};

export const updateDeviceQuery = () => {
  return `
      UPDATE device
      SET facility_id     = $1,
          variant_id      = $2,
          status_id       = $3,
          tag_id          = $4,
          longitude       = $5,
          latitude        = $6,
          comments        = $7,
          tagged_at       = NOW(),
          last_updated_at = NOW()
      WHERE device_id     = $8 -- IMPORTANT: Update by hardware_id (device_id from frontend)
        AND tag_id        = 2  -- ⬅️ only “untagged” rows can be tagged
      RETURNING *;
    `;
};

export const regionFacilitiesByRegionId = () => {
  return `
   SELECT 
    f.facility_id,
    f.name AS facility_name,
    (SELECT st.name FROM status_type AS st WHERE st.status_id = f.status_id ) AS status_name,
    (SELECT o.name FROM organization AS o WHERE o.organization_id = f.organization_id ) AS organization_name,
    (SELECT COUNT(*) FROM organization_device AS od WHERE od.organization_id = f.organization_id) AS total_device,
    f.created_at,
    f.last_updated_at
  FROM facilities f 
  WHERE f.organization_id IN (SELECT 
    orgr.organization_id
    FROM organization_region AS orgr 
    WHERE orgr.region_id = $1)
    `;
};

export const regionDetailsQuery = () => {
  return `
  SELECT 
    r.name AS region_name,
    r.region_id,
    r.created_at,
    r.last_updated_at,
  (SELECT COUNT(*) FROM region_device rd WHERE rd.region_id = r.region_id ) AS total_devices,
  (SELECT 
  COUNT(DISTINCT(d.device_id)) as total_active_devices
  FROM device AS d 
  WHERE d.status_id = 1 
  AND d.device_id IN (
    SELECT DISTINCT (rd.device_id) 
    FROM region_device rd 
    WHERE rd.region_id = r.region_id
  )),
  (SELECT 
  COUNT(DISTINCT(d.device_id)) as total_inactive_devices
  FROM device AS d 
  WHERE d.status_id = 2 
  AND d.device_id IN (
    SELECT DISTINCT (rd.device_id) 
    FROM region_device rd 
    WHERE rd.region_id = r.region_id
  )),
  (SELECT 
    COUNT (DISTINCT(d.variant_id)) AS total_variants
  FROM device AS d 
  WHERE d.device_id IN (
    SELECT DISTINCT (rd.device_id) 
    FROM region_device rd 
    WHERE rd.region_id = r.region_id
  )),
  (SELECT 
    COUNT(DISTINCT(v.sub_category_id)) AS total_sub_categories
  FROM variant AS v WHERE v.variant_id IN (
  SELECT 
    DISTINCT(d.variant_id)
  FROM device AS d 
  WHERE d.device_id IN (
    SELECT DISTINCT (rd.device_id) 
    FROM region_device rd 
    WHERE rd.region_id = r.region_id
    ))
  ),
  (SELECT 
    COUNT(DISTINCT (sc.category_id)) AS total_categories
  FROM sub_category AS sc WHERE sc.sub_category_id IN (
  SELECT 
    DISTINCT(v.sub_category_id)
  FROM variant AS v WHERE v.variant_id IN (
  SELECT 
    DISTINCT(d.variant_id)
  FROM device AS d 
  WHERE d.device_id IN (
    SELECT DISTINCT (rd.device_id) 
    FROM region_device rd 
    WHERE rd.region_id = r.region_id
  )))),
  (SELECT COUNT(*) FROM organization_region orgr WHERE orgr.region_id = r.region_id ) AS total_organization,
  (SELECT COUNT(*) FROM city c WHERE c.region_id = r.region_id ) AS total_cities,
  (SELECT COUNT(*) FROM city_facility WHERE city_id IN (SELECT city_id FROM city WHERE region_id = r.region_id))  AS total_facility
  FROM region r 
  WHERE r.region_id = $1`;
};

export const updateDeviceInfoQuery = () => {
  return `UPDATE device SET
      mode_id = $1,
      comments = $2,
      facility_id = $3
    WHERE device_id = $4`;
};

export const deleteOrganizationDeviceByDeviceIDQuery =
  () => {
    return `DELETE FROM organization_device
    WHERE device_id = $1`;
  };

export const storeOrganizationDeviceQuery = () => {
  return `INSERT INTO organization_device (device_id, organization_id)
    VALUES ($1, $2)`;
};

export const deleteCityDeviceByDeviceIDQuery = () => {
  return `DELETE FROM city_device
    WHERE device_id = $1`;
};

export const storeCityDeviceQuery = () => {
  return `INSERT INTO city_device (device_id, city_id)
    VALUES ($1, $2)`;
};

export const deleteRegionDeviceByDeviceIDQuery = () => {
  return `DELETE FROM region_device
    WHERE device_id = $1`;
};

export const storeRegionDeviceQuery = () => {
  return `INSERT INTO region_device (device_id, region_id)
    VALUES ($1, $2)`;
};

/* export const updateFacilityQuery = () => {
  return `UPDATE facilities
    SET 
      name = $1,
      address = $2,
      email  = $3,
      phone_number  = $4,
      website = $5,
      point_of_contact = $6,
      comments = $7,
      status_id = $8,
      organization_id = $9,
      last_updated_at = NOW()
    WHERE facility_id = $10
  `;
}; */

export const deleteCityFacilityQuery = () => {
  return `DELETE FROM city_facility
    WHERE facility_id = $1
  `;
};

export const storeCityFacilityQuery = () => {
  return `INSERT INTO city_facility (city_id, facility_id) VALUES ($1, $2)`;
};

export const updateOrganizationQuery = () => {
  let rawSql = `UPDATE organization SET
    name = $1,
    address = $2,
    email = $3,
    phone_number = $4,
    website = $5,
    comments = $6,
    type_id = $7,
    status_id = $8,
    last_updated_at = NOW()
  WHERE organization_id = $9`;
  return rawSql;
};

export const insertOrganizationRegionQuery = () => {
  let rawSql = `INSERT INTO organization_region (organization_id, region_id)
  VALUES ($1, $2)`;
  return rawSql;
};

export const insertOrganizationCityQuery = () => {
  let rawSql = `INSERT INTO organization_city (organization_id, city_id)
  VALUES ($1, $2)`;
  return rawSql;
};

export const deleteOrganizationCityByOrgIdQuery = () => {
  let rawSql = `DELETE FROM organization_city
  WHERE organization_id = $1`;
  return rawSql;
};

export const deleteOrganizationRegionByOrgIdQuery = () => {
  let rawSql = `DELETE FROM organization_region
  WHERE organization_id = $1`;
  return rawSql;
};

export const updateFacilityStatusQuery = () => {
  let rawSql = `UPDATE facility SET
    status_id = $1,
    last_updated_at = NOW()
  WHERE facility_id = $2`;
  return rawSql;
};

export const updateOrgStatusQuery = () => {
  let rawSql = `UPDATE organization SET
    status_id = $1,
    last_updated_at = NOW()
  WHERE organization_id = $2`;
  return rawSql;
};

export const totalActiveDevicesQuery = () => {
  return `SELECT COUNT(*) as total_count from device as d where d.status_id = 1`;
};

export const totalInactiveDevicesQuery = () => {
  return `SELECT COUNT(*) as total_count from device as d where d.status_id = 2`;
};

export const countRolesQuery = () => {
  return `SELECT COUNT(*) as total_count from roles as r where role_id = $1`;
};

export const countRoleDevicesQuery = () => {
  return `SELECT COUNT(DISTINCT(du.user_id)) AS total_devices FROM device_user AS du WHERE du.user_id IN (SELECT u.user_id FROM users AS u WHERE u.role_id = $1)`;
};
