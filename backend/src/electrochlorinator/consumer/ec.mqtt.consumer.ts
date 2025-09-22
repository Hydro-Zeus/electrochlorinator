import { getDbClient } from "../../db";
import { ApiError } from "../../utils/ApiError";
import config from "../../config";
import logger from "../../services/logger";
import mqtt from "mqtt";
import { PoolClient } from "pg";
import { getSocketIO } from "../../services/socket.service";

interface ECPayload extends CommonECPayload {
  upv: string;
  radi: string;
  rx1: string;
  rx2: string;
  h2oflux: string;
  v_cell: string;
  i_cell: string;
  v_pump: string;
  i_pump: string;
  level: string;
  modus: string;
  errorcode: string;
  error: string;
  extra: string;
  operation: string;
  backwash: string;
  nhbp_moving: string;
  program_phase: string;
  p1: string;
  p2: string;
}

interface Position {
  lat: string;
  long: string;
}

interface CommonECPayload {
  position: Position;
  date: string;
  time: string;
}

export interface ECDeviceDataRecord {
  data_id?: string; // Assuming it's auto-generated, or you generate a UUID
  device_id: string; // FK to 'device' table (THIS IS THE ONE FROM THE TOPIC)
  upv: number | null;
  radi: number | null;
  rx1: number | null;
  rx2: number | null;
  h2oflux: number | null;
  v_cell: number | null;
  i_cell: number | null;
  v_pump: number | null;
  i_pump: number | null;
  level: number | null;
  modus: number | null;
  errorcode: number | null;
  error: number | null;
  extra: number | null;
  operation: number | null;
  backwash: number | null;
  nhbp_moving: number | null;
  program_phase: number | null;
  p1: number | null;
  p2: number | null;
  created_at?: Date; // Assuming it's auto-generated in DB
}

let telemetryTestingBuffer: ECDeviceDataRecord[] = [];
const BATCH_SIZE = 500;
const BATCH_INTERVAL_MS = 1000;
let testingBatchTimeout: NodeJS.Timeout | null = null;
let pgClient: PoolClient | null = null;

const validateECPayload = (data: any): ECPayload => {
  try {
    validateCommonPayload(data);
    validateSpecificFields(data);
    return data as ECPayload;
  } catch (error) {
    throw new ApiError(
      400,
      "Invalid electrochlorinator payload. Does not match expected structure",
    );
  }
};

const isNumericString = (
  str: string | undefined,
): boolean => {
  if (
    str === undefined ||
    str === null ||
    typeof str !== "string"
  )
    return false;
  return !isNaN(parseFloat(str)) && isFinite(Number(str));
};

const isValidDate = (dateString: string): boolean => {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(dateString) &&
    !isNaN(new Date(dateString).getTime())
  );
};

const isValidTime = (timeString: string): boolean => {
  return /^\d{2}:\d{2}:\d{2}$/.test(timeString);
};

const validatePosition = (position: any): Position => {
  if (typeof position !== "object" || position === null) {
    throw new ApiError(400, "Invalid position object");
  }
  if (
    typeof position.lat !== "string" ||
    !isNumericString(position.lat)
  ) {
    throw new ApiError(400, "Invalid latitude in position");
  }
  if (
    typeof position.long !== "string" ||
    !isNumericString(position.long)
  ) {
    throw new ApiError(
      400,
      "Invalid longitude in position",
    );
  }
  return { lat: position.lat, long: position.long };
};

const validateCommonPayload = (
  payload: any,
): CommonECPayload => {
  if (typeof payload !== "object" || payload === null) {
    throw new ApiError(
      400,
      "Invalid payload: not an object",
    );
  }
  if (
    !payload.date ||
    typeof payload.date !== "string" ||
    !isValidDate(payload.date)
  ) {
    throw new ApiError(
      400,
      "Valid date (YYYY-MM-DD) is required.",
    );
  }
  if (
    !payload.time ||
    typeof payload.time !== "string" ||
    !isValidTime(payload.time)
  ) {
    throw new ApiError(
      400,
      "Valid time (HH:MM:SS) is required.",
    );
  }

  const position = validatePosition(payload.position);

  return {
    position,
    date: payload.date,
    time: payload.time,
  };
};

const validateSpecificFields = (payload: any) => {
  if (
    !payload.upv ||
    typeof payload.upv !== "string" ||
    !isNumericString(payload.upv)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid upv in electrochlorinator payload.",
    );
  }
  if (
    !payload.radi ||
    typeof payload.radi !== "string" ||
    !isNumericString(payload.radi)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid radi in electrochlorinator payload.",
    );
  }
  if (
    !payload.rx1 ||
    typeof payload.rx1 !== "string" ||
    !isNumericString(payload.rx1)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid rx1 in electrochlorinator payload.",
    );
  }
  if (
    !payload.rx2 ||
    typeof payload.rx2 !== "string" ||
    !isNumericString(payload.rx2)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid rx2 in electrochlorinator payload.",
    );
  }
  if (
    !payload.h2oflux ||
    typeof payload.h2oflux !== "string" ||
    !isNumericString(payload.h2oflux)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid h2oflux in electrochlorinator payload.",
    );
  }
  if (
    !payload.v_cell ||
    typeof payload.v_cell !== "string" ||
    !isNumericString(payload.v_cell)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid v_cell in electrochlorinator payload.",
    );
  }
  if (
    !payload.i_cell ||
    typeof payload.i_cell !== "string" ||
    !isNumericString(payload.i_cell)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid i_cell in electrochlorinator payload.",
    );
  }
  if (
    !payload.v_pump ||
    typeof payload.v_pump !== "string" ||
    !isNumericString(payload.v_pump)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid v_pump in electrochlorinator payload.",
    );
  }
  if (
    !payload.i_pump ||
    typeof payload.i_pump !== "string" ||
    !isNumericString(payload.i_pump)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid i_pump in electrochlorinator payload.",
    );
  }
  if (
    !payload.level ||
    typeof payload.level !== "string" ||
    !isNumericString(payload.level)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid level in electrochlorinator payload.",
    );
  }
  if (
    !payload.modus ||
    typeof payload.modus !== "string" ||
    !isNumericString(payload.modus)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid modus in electrochlorinator payload.",
    );
  }
  if (
    !payload.errorcode ||
    typeof payload.errorcode !== "string" ||
    !isNumericString(payload.errorcode)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid errorcode in electrochlorinator payload.",
    );
  }
  if (
    !payload.error ||
    typeof payload.error !== "string" ||
    !isNumericString(payload.error)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid error in electrochlorinator payload.",
    );
  }
  if (
    !payload.extra ||
    typeof payload.extra !== "string" ||
    !isNumericString(payload.extra)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid extra in electrochlorinator payload.",
    );
  }
  if (
    !payload.operation ||
    typeof payload.operation !== "string" ||
    !isNumericString(payload.operation)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid operation in electrochlorinator payload.",
    );
  }
  if (
    !payload.backwash ||
    typeof payload.backwash !== "string" ||
    !isNumericString(payload.backwash)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid backwash in electrochlorinator payload.",
    );
  }
  if (
    !payload.nhbp_moving ||
    typeof payload.nhbp_moving !== "string" ||
    !isNumericString(payload.nhbp_moving)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid nhbp_moving in electrochlorinator payload.",
    );
  }
  if (
    !payload.program_phase ||
    typeof payload.program_phase !== "string" ||
    !isNumericString(payload.program_phase)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid program_phase in electrochlorinator payload.",
    );
  }
  if (
    !payload.p1 ||
    typeof payload.p1 !== "string" ||
    !isNumericString(payload.p1)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid p1 in electrochlorinator payload.",
    );
  }
  if (
    !payload.p2 ||
    typeof payload.p2 !== "string" ||
    !isNumericString(payload.p2)
  ) {
    throw new ApiError(
      400,
      "Missing or invalid p2 in electrochlorinator payload.",
    );
  }
};

const transformPayloadToECDeviceDataRecord = (
  payload: ECPayload,
  deviceIdFromTopic: string,
): ECDeviceDataRecord => {
  return {
    device_id: deviceIdFromTopic,
    upv: safeParseFloat(payload.upv),
    radi: safeParseFloat(payload.radi),
    rx1: safeParseFloat(payload.rx1),
    rx2: safeParseFloat(payload.rx2),
    v_cell: safeParseFloat(payload.v_cell),
    i_cell: safeParseFloat(payload.i_cell),
    h2oflux: safeParseFloat(payload.h2oflux),
    v_pump: safeParseFloat(payload.v_pump),
    i_pump: safeParseFloat(payload.i_pump),
    level: safeParseFloat(payload.level),
    modus: safeParseFloat(payload.modus),
    errorcode: safeParseFloat(payload.errorcode),
    error: safeParseFloat(payload.error),
    extra: safeParseFloat(payload.extra),
    operation: safeParseFloat(payload.operation),
    backwash: safeParseFloat(payload.backwash),
    nhbp_moving: safeParseFloat(payload.nhbp_moving),
    program_phase: safeParseFloat(payload.program_phase),
    p1: safeParseFloat(payload.p1),
    p2: safeParseFloat(payload.p2),
    created_at: new Date(`${payload.date} ${payload.time}`),
  };
};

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
      "SELECT device_id FROM ecdevice WHERE hardware_id = $1";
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
      "SELECT 1 FROM ecdevice WHERE hardware_id = $1";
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

const insertTelemetryTestingBatch =
  async (): Promise<void> => {
    const deviceUUIDs: string[] = [];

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
      `Attempting to insert ${batchToInsert.length} records into ecdevice_data.`,
    );
    const columns = [
      "device_id",
      "upv",
      "radi",
      "rx1",
      "rx2",
      "h2oflux",
      "v_cell",
      "i_cell",
      "v_pump",
      "i_pump",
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
    const placeholders: string[] = [];
    const values: (string | number | Date | null)[] = [];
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

      const recordValues = [
        deviceUUID,
        record.upv,
        record.radi,
        record.rx1,
        record.rx2,
        record.h2oflux,
        record.v_cell,
        record.i_cell,
        record.v_pump,
        record.i_pump,
        record.level,
        record.modus,
        record.errorcode,
        record.error,
        record.extra,
        record.operation,
        record.backwash,
        record.nhbp_moving,
        record.program_phase,
        record.p1,
        record.p2,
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
      "preparing insert query for ecdevice_data insert",
    );

    const query = `
    INSERT INTO ecdevice_data (${columns.join(", ")})
    VALUES ${placeholders.join(", ")};
  `;

    logger.info(
      "insert query prepared for ecdevice_data insert",
    );

    try {
      if (pgClient) {
        logger.info(
          "performing operation  for ecdevice_data",
        );

        await pgClient.query(query, values);

        logger.info(
          "insert operation done for ecdevice_data",
        );

        const deviceUUIDsStr = `'${deviceUUIDs.join(
          "','",
        )}'`;

        // update mode_id for devices in devices table
        const updateQuery = `UPDATE ecdevice SET mode_id = 2 WHERE device_id IN (${deviceUUIDsStr})`;

        await pgClient.query(updateQuery);

        logger.info(
          "update operation done for ecdevice mode_id",
        );

        // emit data for device
        chunkAndEmitArray(values, 27, columns);

        logger.info(
          `Successfully inserted ${placeholders.length} telemetry records into ecdevice_data.`,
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
          `Failed to insert telemetry batch into ecdevice_data: ${error.message}`,
          error,
        ),
      );
    }
  };

const handleECMqttMessage = async (
  topic: string,
  message: Buffer,
) => {
  try {
    const payload = message.toString();

    const topicPart = topic.split("/");
    const deviceIdFromTopic = topicPart[2];

    if (!deviceIdFromTopic) {
      throw new ApiError(
        500,
        `Device id not found in topic: ${topic}`,
      );
    }

    let jsonPayload: any;
    try {
      jsonPayload = JSON.parse(payload);
    } catch (error) {
      throw new ApiError(
        500,
        "Failed to parse payload to json object. Rejecting the payload",
      );
    }

    const validatedPayload: ECPayload =
      validateECPayload(jsonPayload);

    const telemetryData: ECDeviceDataRecord =
      transformPayloadToECDeviceDataRecord(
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
  } catch (error) {
    throw new ApiError(
      500,
      `Failed to process mqtt message from topic: ${topic}. Error: ${error}`,
    );
  }
};

const connectToMqttBroker = async () => {
  const protocol = config.mqtt.mqttProtocol;
  const host = config.mqtt.host;
  const port = Number(config.mqtt.port);

  const mqttUrl = `${protocol}://${host}:${port}`;

  try {
    const mqttClient = mqtt.connect(mqttUrl, {
      username: config.mqtt.username,
      password: config.mqtt.password,
      clean: true,
      reconnectPeriod: 1000,
    });

    mqttClient.on("connect", () => {
      logger.info(
        "Connected to Electrochlorinator MQTT Broker",
      );

      const topic = "hydrosensor/electrochlorinator/#";

      mqttClient?.subscribe(topic, (error: any) => {
        if (error) {
          throw new ApiError(
            500,
            `Failed to subscribe to electrochlorinator mqtt topic: ${topic}`,
          );
        }
        logger.info(
          `Successfully subscribed to electrochlorinator mqtt topic: ${topic}`,
        );
      });
    });
    mqttClient.on("message", handleECMqttMessage);
    mqttClient.on("error", (error) => {
      logger.error(
        new ApiError(
          500,
          `MQTT Client Error: ${error.message}`,
          error,
        ),
      );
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
    throw new ApiError(
      500,
      `Faild to connect to electrochlorinator mqtt broker: ${error.message}`,
    );
  }
};

export const startECMqttConsumer = async () => {
  pgClient = await getDbClient();

  if (!pgClient) {
    throw new ApiError(
      500,
      "Failed to get postgres client. Existing",
    );
  }

  await connectToMqttBroker();
};
