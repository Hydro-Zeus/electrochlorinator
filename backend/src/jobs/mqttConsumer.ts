import logger from "../services/logger";
import mqtt from "mqtt";
import { PoolClient } from "pg";
import { getSocketIO } from "../services/socket.service";
// Corrected Imports: Ensure all necessary interfaces are imported
import {
  MqttPayload,
  MpDeviceDataRecord,
  DeviceStatusRecord,
  RawDataRecord,
  MpDeviceRawDataRecord,
  LabTestPayload, // <--- NEW: RawDataRecord is now imported
} from "../types/mqttPayload";
import { ApiError } from "../utils/ApiError";
import { validateMqttPayload } from "../validations/mqttPayload.validation";
import { getDbClient, endDbPool } from "../db";
import config from "../config";

const BATCH_INTERVAL_MS = 1000; // 1 second interval for batching
const BATCH_SIZE = 500; // Max records to batch before inserting

let mqttClient: mqtt.MqttClient | null = null;
let telemetryBuffer: MpDeviceDataRecord[] = []; // Buffer for mp_device_data
let telemetryTestingBuffer: MpDeviceRawDataRecord[] = [];
let rawDataBuffer: RawDataRecord[] = []; // <--- NEW: Buffer for raw_data
let testingBatchTimeout: NodeJS.Timeout | null = null; // Timeout for mp_device_data batch
let batchTimeout: NodeJS.Timeout | null = null; // Timeout for mp_device_data batch
let rawDataBatchTimeout: NodeJS.Timeout | null = null; // <--- NEW: Timeout for raw_data batch
let pgClient: PoolClient | null = null;

const safeParseFloat = (
  str: string | undefined,
): number | null => {
  if (
    str === undefined ||
    str === null ||
    str.trim() === ""
  ) {
    return null;
  }
  const num = parseFloat(str);
  return isNaN(num) ? null : num;
};

const safeParseString = (
  str: string | undefined,
): string | null => {
  if (
    str === undefined ||
    str === null ||
    str.trim() === ""
  ) {
    return "";
  }
  return str.trim();
};

const getDeviceUUID = async (
  deviceId: string,
): Promise<string> => {
  if (!pgClient) {
    logger.warn(
      "PostgreSQL client not available for device existence check. Returning false.",
    );
    return "";
  }
  try {
    const query =
      "SELECT device_id FROM device WHERE hardware_id = $1";
    const res = await pgClient.query(query, [deviceId]);
    if (res.rows.length > 0) {
      return res.rows[0].device_id;
    }
    return "";
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to fetch device uuid for ${deviceId}: ${error.message}`,
        error,
      ),
    );
    return "";
  }
};

/**
 * Checks if a device_id exists in the 'device' table.
 * @param deviceId The device ID to check.
 * @returns True if the device exists, false otherwise.
 */
const checkDeviceExists = async (
  deviceId: string,
): Promise<boolean> => {
  if (!pgClient) {
    logger.warn(
      "PostgreSQL client not available for device existence check. Returning false.",
    );
    return false;
  }
  try {
    const query =
      "SELECT 1 FROM device WHERE hardware_id = $1";
    const res = await pgClient.query(query, [deviceId]);
    return res.rows.length > 0;
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to check device existence for ${deviceId}: ${error.message}`,
        error,
      ),
    );
    return false;
  }
};

const checkDeviceHardwareExists = async (
  deviceId: string,
): Promise<boolean> => {
  if (!pgClient) {
    logger.warn(
      "PostgreSQL client not available for device existence check. Returning false.",
    );
    return false;
  }
  try {
    const query =
      "SELECT 1 FROM device_hardware WHERE hardware_id = $1";
    const res = await pgClient.query(query, [deviceId]);
    return res.rows.length > 0;
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to check device hardware existence for ${deviceId}: ${error.message}`,
        error,
      ),
    );
    return false;
  }
};

const updateDeviceHardware = async (
  deviceHardware: any[],
): Promise<boolean> => {
  if (!pgClient) {
    logger.warn(
      "PostgreSQL client not available for device existence check. Returning false.",
    );
    return false;
  }
  try {
    for (let i = 0; i < deviceHardware.length; i++) {
      const query =
        "UPDATE device_hardware SET afe_id = $1, sensor_id = $2 WHERE hardware_id = $3";
      await pgClient.query(query, [
        deviceHardware[i].afe_id,
        deviceHardware[i].sensor_id,
        deviceHardware[i].hardware_id,
      ]);

      logger.info(
        `updated data for hardware id ${
          deviceHardware[i].hardware_id
        } with details: ${JSON.stringify(
          deviceHardware[i],
        )}`,
      );
    }

    return true;
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to update device hardware data}: ${error.message}`,
        error,
      ),
    );
    return false;
  }
};

/**
 * Transforms an MQTT payload into an MpDeviceDataRecord format.
 * This function now takes the deviceId extracted from the MQTT topic.
 * @param payload The raw MQTT payload (parsed JSON).
 * @param deviceIdFromTopic The device ID extracted from the MQTT topic.
 * @returns An object conforming to the MpDeviceDataRecord interface.
 */
const transformPayloadToMpDeviceData = (
  payload: MqttPayload,
  deviceIdFromTopic: string,
): MpDeviceDataRecord => {
  return {
    device_id: deviceIdFromTopic, // Use deviceId from topic, as discussed
    ph: safeParseFloat(payload.PH),
    chlorine: safeParseFloat(payload.CL),
    tds: safeParseFloat(payload.TDS),
    temperature: safeParseFloat(payload.TEMP),
    conductivity: safeParseFloat(payload.CND),
    afe_id: safeParseFloat(payload.AFE_id),
    sensor_id: safeParseString(payload.Sensor_ID),
    created_at: new Date(`${payload.date} ${payload.time}`),
    // created_at will be set by the DB default (if configured) or included in the insert query
    // The previous fix where `new Date()` was explicitly added to recordValues is included below
  };
};

const transformPayloadToMpDeviceRawData = (
  payload: LabTestPayload,
  deviceIdFromTopic: string,
): MpDeviceRawDataRecord => {
  return {
    device_id: deviceIdFromTopic, // Use deviceId from topic, as discussed
    r11: safeParseFloat(payload.R11),
    r12: safeParseFloat(payload.R12),
    r13: safeParseFloat(payload.R13),
    r14: safeParseFloat(payload.R14),
    r21: safeParseFloat(payload.R21),
    r22: safeParseFloat(payload.R22),
    r23: safeParseFloat(payload.R23),
    r24: safeParseFloat(payload.R24),
    r31: safeParseFloat(payload.R31),
    r32: safeParseFloat(payload.R32),
    r33: safeParseFloat(payload.R33),
    r34: safeParseFloat(payload.R34),
    t1: safeParseFloat(payload.T1),
    t2: safeParseFloat(payload.T2),
    c1: safeParseFloat(payload.C1),
    c2: safeParseFloat(payload.C2),
    r11_2w: safeParseFloat(payload.R11_2W),
    r12_2w: safeParseFloat(payload.R12_2W),
    r33_2w: safeParseFloat(payload.R33_2W),
    r34_2w: safeParseFloat(payload.R33_2W),
    ph: safeParseFloat(payload.PH),
    chlorine: safeParseFloat(payload.CL),
    tds: safeParseFloat(payload.TDS),
    temperature: safeParseFloat(payload.TEMP),
    conductivity: safeParseFloat(payload.CND),
    afe_id: safeParseFloat(payload.AFE_id),
    sensor_id: safeParseString(payload.Sensor_ID),
    created_at: new Date(`${payload.date} ${payload.time}`),
    // created_at will be set by the DB default (if configured) or included in the insert query
    // The previous fix where `new Date()` was explicitly added to recordValues is included below
  };
};
/**
 * Inserts buffered telemetry data into the 'mp_device_data' table in batches.
 * It also checks if the device exists before insertion.
 */
const insertTelemetryBatch = async (): Promise<void> => {
  const deviceUUIDs: string[] = [];
  if (telemetryBuffer.length === 0) {
    logger.info("No telemetry data in buffer to insert.");
    return;
  }

  const batchToInsert = [...telemetryBuffer];
  telemetryBuffer = [];
  const deviceHardware = [];

  if (batchTimeout) {
    clearTimeout(batchTimeout);
    batchTimeout = null;
  }

  if (batchToInsert.length === 0) {
    logger.info(
      "No telemetry data in copied batch to insert. Skipping query.",
    );
    return;
  }

  logger.info(
    `Attempting to insert ${batchToInsert.length} records into mp_device_data.`,
  );

  // Add 'created_at' to the columns list and values
  const columns = [
    "device_id",
    "ph",
    "chlorine",
    "tds",
    "temperature",
    "conductivity",
    "created_at", // <--- Updated columns
  ];
  const placeholders: string[] = [];
  const values: (string | number | Date | null)[] = []; // Updated values type to include Date
  let valueIndex = 1;

  for (const record of batchToInsert) {
    const deviceExists = await checkDeviceExists(
      record.device_id,
    );
    if (!deviceExists) {
      logger.warn(
        `Device ID ${record.device_id} does not exist in 'device' table. Skipping insertion for this record.`,
      );
      continue;
    }

    const deviceUUID = await getDeviceUUID(
      record.device_id,
    );

    if (deviceUUID == "") {
      logger.warn(
        `Device ID ${record.device_id} not found in 'device' table. Skipping insertion for this record.`,
      );
      continue;
    }

    deviceUUIDs.push(deviceUUID);

    const deviceHardwareExists =
      await checkDeviceHardwareExists(record.device_id);

    if (deviceHardwareExists) {
      deviceHardware.push({
        hardware_id: record.device_id,
        afe_id: record.afe_id,
        sensor_id: record.sensor_id,
      });
    }

    const recordValues = [
      deviceUUID,
      record.ph,
      record.chlorine,
      record.tds,
      record.temperature,
      record.conductivity,
      record.created_at ?? new Date(),
    ];
    placeholders.push(
      `(${recordValues
        .map(() => `$${valueIndex++}`)
        .join(", ")})`,
    );
    values.push(...recordValues);
  }

  if (placeholders.length === 0) {
    logger.info(
      "All records in batch skipped due to non-existent devices or other issues.",
    );
    return;
  }

  logger.info(
    "preparing insert query for mp_device_data insert",
  );

  const query = `
    INSERT INTO mp_device_data (${columns.join(", ")})
    VALUES ${placeholders.join(", ")};
  `;

  logger.info(
    "insert query prepared for mp_device_data insert",
  );

  try {
    if (pgClient) {
      logger.info(
        "performing operation for mp_device_data",
      );

      await pgClient.query(query, values);

      logger.info(
        "insert operation done for mp_device_data",
      );

      const deviceUUIDsStr = `'${deviceUUIDs.join("','")}'`;

      // update mode_id for devices in devices table
      const updateQuery = `UPDATE device SET mode_id = 2 WHERE device_id IN (${deviceUUIDsStr})`;

      await pgClient.query(updateQuery);

      logger.info(
        "update operation done for device mode_id",
      );

      // emit data for device
      chunkAndEmitArray(values, 7, columns);

      // update device_hardware data
      updateDeviceHardware(deviceHardware);

      logger.info(
        `Successfully inserted ${placeholders.length} telemetry records into mp_device_data.`,
      );
    } else {
      logger.warn(
        "PostgreSQL client is not initialized. Cannot insert telemetry batch.",
      );
    }
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to insert telemetry batch into mp_device_data: ${error.message}`,
        error,
      ),
    );
  }
};

const insertTelemetryTestingBatch =
  async (): Promise<void> => {
    const deviceUUIDs: string[] = [];
    const deviceHardware = [];

    if (telemetryTestingBuffer.length === 0) {
      logger.info("No telemetry data in buffer to insert.");
      return;
    }
    const batchToInsert = [...telemetryTestingBuffer];
    telemetryTestingBuffer = [];

    if (testingBatchTimeout) {
      clearTimeout(testingBatchTimeout);
      testingBatchTimeout = null;
    }

    if (batchToInsert.length === 0) {
      logger.info(
        "No telemetry data in copied batch to insert. Skipping query.",
      );
      return;
    }

    logger.info(
      `Attempting to insert ${batchToInsert.length} records into mp_device_raw_data.`,
    );

    // Add 'created_at' to the columns list and values
    const columns = [
      "device_id",
      "r11",
      "r12",
      "r13",
      "r14",
      "r21",
      "r22",
      "r23",
      "r24",
      "r31",
      "r32",
      "r33",
      "r34",
      "t1",
      "t2",
      "c1",
      "c2",
      "r11_2w",
      "r12_2w",
      "r33_2w",
      "r34_2w",
      "ph",
      "chlorine",
      "tds",
      "temperature",
      "conductivity",
      "created_at", // <--- Updated columns
    ];
    const placeholders: string[] = [];
    const values: (string | number | Date | null)[] = []; // Updated values type to include Date
    let valueIndex = 1;

    for (const record of batchToInsert) {
      const deviceExists = await checkDeviceExists(
        record.device_id,
      );
      if (!deviceExists) {
        logger.warn(
          `Device ID ${record.device_id} does not exist in 'device' table. Skipping insertion for this record.`,
        );
        continue;
      }

      const deviceUUID = await getDeviceUUID(
        record.device_id,
      );

      deviceUUIDs.push(deviceUUID);

      const deviceHardwareExists =
        await checkDeviceHardwareExists(record.device_id);

      if (deviceHardwareExists) {
        deviceHardware.push({
          hardware_id: record.device_id,
          afe_id: record.afe_id,
          sensor_id: record.sensor_id,
        });
      }

      const recordValues = [
        deviceUUID,
        record.r11,
        record.r12,
        record.r13,
        record.r14,
        record.r21,
        record.r22,
        record.r23,
        record.r24,
        record.r31,
        record.r32,
        record.r33,
        record.r34,
        record.t1,
        record.t2,
        record.c1,
        record.c2,
        record.r11_2w,
        record.r12_2w,
        record.r33_2w,
        record.r34_2w,
        record.ph,
        record.chlorine,
        record.tds,
        record.temperature,
        record.conductivity,
        record.created_at ?? new Date(),
      ];

      placeholders.push(
        `(${recordValues
          .map(() => `$${valueIndex++}`)
          .join(", ")})`,
      );
      values.push(...recordValues);
    }

    if (placeholders.length === 0) {
      logger.info(
        "All records in batch skipped due to non-existent devices or other issues.",
      );
      return;
    }

    logger.info(
      "preparing insert query for mp_device_raw_data insert",
    );

    const query = `
    INSERT INTO mp_device_raw_data (${columns.join(", ")})
    VALUES ${placeholders.join(", ")};
  `;

    logger.info(
      "insert query prepared for mp_device_raw_data insert",
    );

    try {
      if (pgClient) {
        logger.info(
          "performing operation  for mp_device_raw_data",
        );

        await pgClient.query(query, values);

        logger.info(
          "insert operation done for mp_device_raw_data",
        );

        const deviceUUIDsStr = `'${deviceUUIDs.join(
          "','",
        )}'`;

        // update mode_id for devices in devices table
        const updateQuery = `UPDATE device SET mode_id = 1 WHERE device_id IN (${deviceUUIDsStr})`;

        await pgClient.query(updateQuery);

        logger.info(
          "update operation done for device mode_id",
        );

        // emit data for device
        chunkAndEmitArray(values, 27, columns);

        // update device_hardware data
        updateDeviceHardware(deviceHardware);

        logger.info(
          `Successfully inserted ${placeholders.length} telemetry records into mp_device_raw_data.`,
        );
      } else {
        logger.warn(
          "PostgreSQL client is not initialized. Cannot insert telemetry batch.",
        );
      }
    } catch (error: any) {
      logger.error(
        new ApiError(
          500,
          `Failed to insert telemetry batch into mp_device_raw_data: ${error.message}`,
          error,
        ),
      );
    }
  };
function chunkAndEmitArray<T>(
  arr: T[],
  size: number,
  keys: string[],
): void {
  const chunkCount = Math.ceil(arr.length / size);

  for (let i = 0; i < chunkCount; i++) {
    const chunk = arr.slice(i * size, i * size + size);
    const data = Object.fromEntries(
      chunk.map((value, index) => [keys[index], value]),
    ) as Record<string, T>;

    // Emit to Socket.IO using device_id as dynamic event name
    if (data.device_id) {
      logger.info(
        `Emiting data for deviceId: ${
          data.device_id
        } with data ${JSON.stringify(data)}`,
      );
      getSocketIO().emit(
        `new_data_${data.device_id}`,
        data,
      );
    }
  }
}

/**
 * Schedules a batch insertion if there's data in the buffer.
 */
const scheduleBatchInsert = () => {
  if (batchTimeout) {
    clearTimeout(batchTimeout);
    batchTimeout = null;
  }
  if (telemetryBuffer.length > 0) {
    batchTimeout = setTimeout(
      insertTelemetryBatch,
      BATCH_INTERVAL_MS,
    );
    logger.info(
      `Scheduled batch insert in ${BATCH_INTERVAL_MS}ms. Current telemetry buffer size: ${telemetryBuffer.length}`,
    );
  }
};

const scheduleTestingBatchInsert = () => {
  if (testingBatchTimeout) {
    clearTimeout(testingBatchTimeout);
    testingBatchTimeout = null;
  }
  if (telemetryTestingBuffer.length > 0) {
    testingBatchTimeout = setTimeout(
      insertTelemetryTestingBatch,
      BATCH_INTERVAL_MS,
    );
    logger.info(
      `Scheduled batch insert in ${BATCH_INTERVAL_MS}ms. Current testing telemetry buffer size: ${telemetryTestingBuffer.length}`,
    );
  }
};

/**
 * <--- NEW FUNCTION: Inserts buffered raw data into the 'raw_data' table in batches.
 */
// src/jobs/mqttConsumer.ts

// ... (existing code above)

/**
 * Inserts buffered raw data into the 'raw_data' table in batches.
 */
const insertRawDataBatch = async (): Promise<void> => {
  if (rawDataBuffer.length === 0) {
    logger.info("No raw data in buffer to insert.");
    return;
  }

  const batchToInsert = [...rawDataBuffer];
  rawDataBuffer = [];

  if (rawDataBatchTimeout) {
    clearTimeout(rawDataBatchTimeout);
    rawDataBatchTimeout = null;
  }

  if (batchToInsert.length === 0) {
    logger.info(
      "No raw data in copied batch to insert. Skipping query.",
    );
    return;
  }

  logger.info(
    `Attempting to insert ${batchToInsert.length} records into raw_data.`,
  );

  const columns = ["hardware_id", "raw_data"];
  const placeholders: string[] = [];
  const values: (string | any)[] = [];
  let valueIndex = 1;

  for (const record of batchToInsert) {
    let dataToStore: string;
    // Check if raw_data is already an object (like a parsed JSON payload)
    // or if it's a plain string (like status messages)
    if (
      typeof record.raw_data === "object" &&
      record.raw_data !== null
    ) {
      dataToStore = JSON.stringify(record.raw_data);
    } else {
      // If it's a string (like "Connected (GSM)"), stringify it to make it valid JSON "string"
      dataToStore = JSON.stringify(record.raw_data);
    }

    const recordValues = [
      record.hardware_id,
      dataToStore, // <--- YAHAN CHANGE KIYA HAI
    ];
    placeholders.push(
      `(${recordValues
        .map(() => `$${valueIndex++}`)
        .join(", ")})`,
    );
    values.push(...recordValues);
  }

  if (placeholders.length === 0) {
    logger.info(
      "No records to insert into raw_data after processing.",
    );
    return;
  }

  const query = `
    INSERT INTO raw_data (${columns.join(", ")})
    VALUES ${placeholders.join(", ")};
  `;

  try {
    if (pgClient) {
      await pgClient.query(query, values);
      logger.info(
        `Successfully inserted ${placeholders.length} raw data records into raw_data.`,
      );
    } else {
      logger.warn(
        "PostgreSQL client is not initialized. Cannot insert raw data batch.",
      );
    }
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to insert raw data batch into raw_data: ${error.message}`,
        error,
      ),
    );
  }
};

// ... (rest of your mqttConsumer.ts code)

/**
 * <--- NEW FUNCTION: Schedules a batch insertion for raw data if there's data in the buffer.
 */
const scheduleRawDataBatchInsert = () => {
  if (rawDataBatchTimeout) {
    clearTimeout(rawDataBatchTimeout);
    rawDataBatchTimeout = null;
  }
  if (rawDataBuffer.length > 0) {
    rawDataBatchTimeout = setTimeout(
      insertRawDataBatch,
      BATCH_INTERVAL_MS,
    );
    logger.info(
      `Scheduled raw data batch insert in ${BATCH_INTERVAL_MS}ms. Current raw data buffer size: ${rawDataBuffer.length}`,
    );
  }
};

/**
 * Inserts device status messages into a dedicated table (or logs them).
 * TODO: You might need to create a 'device_status' table in your DB if you want to persist these.
 * @param record The status record to insert.
 */
const insertStatusMessage = async (
  record: DeviceStatusRecord,
): Promise<void> => {
  if (!pgClient) {
    logger.warn(
      "PostgreSQL client not available for status insertion.",
    );
    return;
  }
  try {
    // Example:
    // const query = `INSERT INTO device_status (device_id, status_message, timestamp) VALUES ($1, $2, $3);`;
    // await pgClient.query(query, [record.device_id, record.status, record.timestamp]);
    logger.info(
      `[STATUS] Device: ${record.device_id}, Status: ${
        record.status
      }, Timestamp: ${record.timestamp.toISOString()}`,
    );
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to insert status for ${record.device_id}: ${error.message}`,
        error,
      ),
    );
  }
};

/**
 * Handles incoming MQTT messages, parsing them and buffering for insertion into both tables.
 * @param topic The MQTT topic the message was received on.
 * @param message The message payload as a Buffer.
 */
const handleMqttMessage = async (
  topic: string,
  message: Buffer,
): Promise<void> => {
  try {
    const payloadString = message.toString();

    const topicParts = topic.split("/");
    // Assuming topic format is "hydrosensor/DEVICE_ID/TYPE"
    const deviceIdFromTopic = topicParts[1];

    if (!deviceIdFromTopic) {
      throw new ApiError(
        400,
        `Device ID not found in topic: ${topic}`,
      );
    }

    // Handle status messages separately (Existing logic - no change here, just moved after raw data capture)
    if (topic.includes("/status")) {
      const statusRecord: DeviceStatusRecord = {
        device_id: deviceIdFromTopic,
        status: payloadString,
        timestamp: new Date(),
      };
      await insertStatusMessage(statusRecord);
      return; // Stop further processing for status messages as they are not telemetry
    }

    // --- NEW: Raw Data Processing (Always capture raw data first) ---
    let rawPayload: any;
    try {
      rawPayload = JSON.parse(payloadString);
    } catch (parseError: any) {
      logger.warn(
        `Could not parse MQTT payload as JSON for topic ${topic}. Storing raw string in raw_data. Error: ${parseError.message}`,
      );
      rawPayload = payloadString; // Store as string if not valid JSON
    }

    const rawDataRecord: RawDataRecord = {
      hardware_id: deviceIdFromTopic,
      raw_data: rawPayload, // Store the entire parsed object or raw string
    };
    rawDataBuffer.push(rawDataRecord);

    // Schedule raw data batch insert
    if (rawDataBuffer.length >= BATCH_SIZE) {
      logger.info(
        `Raw data batch size reached (${BATCH_SIZE}). Inserting immediately.`,
      );
      if (rawDataBatchTimeout) {
        clearTimeout(rawDataBatchTimeout);
        rawDataBatchTimeout = null;
      }
      await insertRawDataBatch();
    } else {
      scheduleRawDataBatchInsert();
    }
    // --- END NEW: Raw Data Processing ---

    // Process JSON telemetry payloads (Existing logic - relies on rawPayload parsed above)
    // If rawPayload parsing failed (and it was a non-JSON status message),
    // the validateMqttPayload below will likely throw, which is expected.
    //console.log("telemetry rawPayload===>", rawPayload);

    const validatedPayload: MqttPayload =
      validateMqttPayload(rawPayload);

    // Optional warning if AFE_id from payload doesn't match topic ID
    if (
      validatedPayload.AFE_id &&
      validatedPayload.AFE_id !== deviceIdFromTopic
    ) {
      logger.warn(
        `Payload AFE_id (${validatedPayload.AFE_id}) does not match topic Device ID (${deviceIdFromTopic}). Using device ID from topic for DB insertion.`,
      );
    }

    if ("R11" in validatedPayload) {
      const telemetryData: MpDeviceRawDataRecord =
        transformPayloadToMpDeviceRawData(
          validatedPayload,
          deviceIdFromTopic,
        );
      telemetryTestingBuffer.push(telemetryData);

      if (telemetryTestingBuffer.length >= BATCH_SIZE) {
        logger.info(
          `Batch size reached (${BATCH_SIZE}). Inserting immediately.`,
        );
        if (testingBatchTimeout) {
          clearTimeout(testingBatchTimeout);
          testingBatchTimeout = null;
        }
        await insertTelemetryTestingBatch();
      } else {
        scheduleTestingBatchInsert();
      }
    } else {
      const telemetryData: MpDeviceDataRecord =
        transformPayloadToMpDeviceData(
          validatedPayload,
          deviceIdFromTopic,
        );
      telemetryBuffer.push(telemetryData);

      if (telemetryBuffer.length >= BATCH_SIZE) {
        logger.info(
          `Batch size reached (${BATCH_SIZE}). Inserting immediately.`,
        );
        if (batchTimeout) {
          clearTimeout(batchTimeout);
          batchTimeout = null;
        }
        await insertTelemetryBatch();
      } else {
        scheduleBatchInsert();
      }
    }
  } catch (error: any) {
    logger.error(
      new ApiError(
        400,
        `Failed to process MQTT message for topic ${topic}: ${error.message}`,
        error,
      ),
    );
  }
};

/**
 * Connects to the MQTT broker and sets up event listeners.
 */
const connectMqttClient = async () => {
  const options: mqtt.IClientOptions = {
    host: config.mqtt.host,
    port: parseInt(config.mqtt.port, 10),
    username: config.mqtt.username,
    password: config.mqtt.password,
    protocol: config.mqtt.mqttProtocol as mqtt.MqttProtocol,
    reconnectPeriod: 1000, // Attempt to reconnect every 1 second
    clean: true, // Clean session true
    // If you're still facing ECONNREFUSED for TLS (port 8883), uncomment this FOR TESTING ONLY:
    // rejectUnauthorized: false,
  };

  try {
    logger.info(
      `Connecting to MQTT broker at ${options.host}:${options.port}...`,
    );
    mqttClient = mqtt.connect(options);

    mqttClient.on("connect", () => {
      logger.info("Connected to MQTT broker.");
      const topic = "hydrosensor/#"; // Subscribe to all subtopics under hydrosensor
      mqttClient?.subscribe(topic, (err) => {
        if (!err) {
          logger.info(`Subscribed to topic: ${topic}`);
        } else {
          logger.error(
            new ApiError(
              500,
              `Failed to subscribe to MQTT topic ${topic}: ${err.message}`,
            ),
          );
        }
      });
    });

    mqttClient.on("message", handleMqttMessage);

    mqttClient.on("error", (error) => {
      logger.error(
        new ApiError(
          500,
          `MQTT Client Error: ${error.message}`,
          error,
        ),
      );
      // Do not call mqttClient?.end() here if you want automatic reconnection to work
      // The reconnectPeriod option will handle reconnection attempts
    });

    mqttClient.on("close", () => {
      logger.warn("MQTT connection closed.");
    });

    mqttClient.on("offline", () => {
      logger.warn(
        "MQTT client is offline. Attempting to reconnect...",
      );
    });
  } catch (error: any) {
    logger.error(
      new ApiError(
        500,
        `Failed to connect to MQTT broker: ${error.message}`,
        error,
      ),
    );
    process.exit(1); // Exit if initial connection fails
  }
};

/**
 * Handles graceful shutdown of the MQTT client and database connection.
 */
const gracefulShutdown = async () => {
  logger.info("Initiating graceful shutdown...");
  // Flush any remaining telemetry data before shutting down
  if (telemetryBuffer.length > 0) {
    logger.info(
      "Flushing remaining telemetry data before shutdown...",
    );
    await insertTelemetryBatch();
  }
  // <--- NEW: Flush any remaining raw data before shutting down
  if (rawDataBuffer.length > 0) {
    logger.info(
      "Flushing remaining raw data before shutdown...",
    );
    await insertRawDataBatch();
  }
  if (batchTimeout) {
    clearTimeout(batchTimeout);
  }
  // <--- NEW: Clear rawDataBatchTimeout
  if (rawDataBatchTimeout) {
    clearTimeout(rawDataBatchTimeout);
  }
  mqttClient?.end(true, () => {
    // true means force close if not connected
    logger.info("MQTT client disconnected.");
  });
  if (pgClient) {
    pgClient.release();
    logger.info("PostgreSQL client released.");
  }
  await endDbPool();
  logger.info("Database pool ended.");
  process.exit(0);
};

/**
 * Starts the MQTT consumer service.
 * Initializes DB client and connects to MQTT broker.
 */
export const startMqttConsumer = async () => {
  pgClient = await getDbClient();
  if (!pgClient) {
    throw new ApiError(
      500,
      "Failed to get PostgreSQL client for MQTT consumer. Exiting.",
    );
  }
  logger.info(
    "PostgreSQL client initialized for MQTT consumer.",
  );

  await connectMqttClient();

  // Register for graceful shutdown signals
  process.on("SIGINT", gracefulShutdown);
  process.on("SIGTERM", gracefulShutdown);

  process.on("uncaughtException", (error: Error) => {
    logger.error("UNCAUGHT EXCEPTION!", {
      message: error.message,
    });
  });

  process.on(
    "unhandledRejection",
    (reason: any, promise: Promise<any>) => {
      logger.error("UNHANDLED REJECTION!", {
        reason,
        promise,
      });
    },
  );
};
