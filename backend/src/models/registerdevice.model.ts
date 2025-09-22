import { PoolClient } from "pg";
import { query } from "../db/index.js";
import { query as globalQuery } from "../db";
export interface RegisterDeviceParams {
  device_id: string;
  city_id?: string;
  facility_id: string;
  organization_id?: string | number;
  region_id?: string | null;
  tag_id: string;
  comments?: string | null;
  mode?: string | null;
  protocol?: string | null;
}

interface RegisteredDeviceResult {
  id: string;
  device_id: string;
  city_id: string;
  facility_id: string;
  organization_id: string;
  region_id: string | null;
  comments: string | null;
  created_at: Date;
  updated_at: Date;
  registered_at: Date; // Assuming this column gets set on registration
  tagged: boolean;
  tagged_at: Date | null;
}

export const registerDeviceModel = async ({
  device_id,
  tag_id,
  protocol,
  comments,
  facilityDetails,
}: any): Promise<RegisteredDeviceResult> => {
  // mode_id = 3

  const facilityId = facilityDetails.facility_id;

  const sql = `
    INSERT INTO device
      (hardware_id, facility_id, tag_id, comments, mode_id, protocol_id, created_at,last_updated_at,status_id)
    VALUES ($1,$2,$3,$4,'3',$5,NOW(),NOW(), '2')
    RETURNING *;
  `;

  const vals = [
    device_id,
    facilityId,
    tag_id,
    comments,
    protocol,
  ];

  const { rows } = await query(sql, vals);

  return rows[0] as RegisteredDeviceResult;
};

export const registerBulkDeviceModel = async (
  // Make sure this function name matches what your service calls
  {
    device_id,
    facility_id,
    tag_id,
    comments,
  }: RegisterDeviceParams,
  client?: PoolClient,
): Promise<RegisteredDeviceResult | null> => {
  // Returns result on insert, null on conflict
  const sql = `
    INSERT INTO device
      (hardware_id, facility_id, tag_id, comments, created_at)
    VALUES ($1, $2, $3, $4, NOW())
    ON CONFLICT (device_id) DO NOTHING
    RETURNING *;
  `;
  const vals = [device_id, facility_id, tag_id, comments];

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
  return rows[0] as RegisteredDeviceResult;
};
