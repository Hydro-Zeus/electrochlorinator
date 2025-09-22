import logger from "../services/logger";
import config from "../config";
import { query } from "../db";
import { toggleDeviceStatusModel } from "../models/device.model";

const extractConnectedDeviceIds = (
  recentDeviceIds: any[],
  deviceIds: any[],
) => {
  const connectedDeviceIds = recentDeviceIds.filter(
    (recentDeviceId: any) =>
      !deviceIds.includes(recentDeviceId),
  );

  logger.info(
    `Found ${connectedDeviceIds.length} connected devices.`,
  );

  logger.info(
    `Connected devices: ${JSON.stringify(
      connectedDeviceIds,
    )}`,
  );

  return connectedDeviceIds;
};

const extractDisconnectedDeviceIds = (
  recentDeviceIds: any[],
  deviceIds: any[],
) => {
  const disconnectedDeviceIds = deviceIds.filter(
    (deviceId: any) => !recentDeviceIds.includes(deviceId),
  );

  logger.info(
    `Found ${disconnectedDeviceIds.length} disconnected devices.`,
  );

  logger.info(
    `Disconnected devices: ${JSON.stringify(
      disconnectedDeviceIds,
    )}`,
  );

  return disconnectedDeviceIds;
};

export const toggleDeviceStatus = async () => {
  logger.info("Toggling device statuses...");

  let deviceIds: any = [];
  let recentDeviceIds: any = [];

  // fetch all active devices
  const { rows: devices, rowCount } = await query(
    "SELECT d.device_id FROM device AS d WHERE d.status_id = 1",
  );

  if (rowCount !== null && rowCount > 0) {
    logger.info(`Found ${rowCount} active devices.`);

    deviceIds = devices.map((item) => item.device_id);

    logger.info(
      `Active devices: ${JSON.stringify(deviceIds)}`,
    );
  }

  const { rows: recentDevices, rowCount: recentCount } =
    await query(
      "SELECT mdrd.device_id FROM mp_device_raw_data AS mdrd WHERE created_at > NOW() - INTERVAL '30 minutes' GROUP BY mdrd.device_id ORDER BY mdrd.device_id",
    );

  if (recentCount !== null && recentCount > 0) {
    logger.info(`Found ${recentCount} recent devices.`);

    recentDeviceIds = recentDevices.map(
      (item) => item.device_id,
    );

    logger.info(
      `Recent devices: ${JSON.stringify(recentDeviceIds)}`,
    );

    // devices which were disconnected within last 30 minutes
    const disconnectedDeviceIds =
      extractDisconnectedDeviceIds(
        recentDeviceIds,
        deviceIds,
      );

    // devices which were activated within last 30 minutes
    const connectedDeviceIds = extractConnectedDeviceIds(
      recentDeviceIds,
      deviceIds,
    );

    connectedDeviceIds.length > 0
      ? toggleDeviceStatusModel(connectedDeviceIds, 1)
      : "";

    disconnectedDeviceIds.length > 0
      ? toggleDeviceStatusModel(disconnectedDeviceIds, 2)
      : "";
  }
};
