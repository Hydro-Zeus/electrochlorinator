import logger from "../logger";
import * as XLSX from "xlsx";
import {
  endDbPool,
  getDbClient,
  query,
} from "../../db/index.js";
import {
  tagDeviceModel,
  fetchDeviceFormDataModel,
  getAllDevicesModel,
  getDeviceByIdModel, // Added
  getAllUntaggedDeviceIdsModel, // Added
  DeviceFullInfo,
  DashboardFullInfo,
  getDeviceInfoModel,
  getDeviceLatestDataModel,
  DeviceMetricRecord,
  getDeviceLastTenDataModel,
  DevicesListResult,
  DeviceDetails,
  getDeviceMPDetailModel,
  getDeviceDetailsModel,
  getDeviceMPRawDetailModel,
  DeviceMPRawDetails,
  getDeviceLastTenRawDataModel,
  DeviceRawMetricRecord,
  PaginatedResult,
  GetDeviceLastTenRawDataParams,
  getEntityStatsModel,
  getDeviceLatestParamValueModel,
  getDeviceParamStatsModel,
  getLastTenDeviceParamsModel,
  DeviceParams,
  getDeviceModesModel,
  getDeviceProtocolModel,
  getDeviceGraphDataModel,
  getDeviceCountPerMonthModel,
  getDevicesModel,
  statusUpdateModel,
  getdashboardMapsModel,
} from "../../models/device.model"; // Unified import for all device related models
import {
  registerBulkDeviceModel,
  registerDeviceModel,
  RegisterDeviceParams,
} from "../../models/registerdevice.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { PoolClient } from "pg";
import { Parser } from "json2csv";
import { getFacilityByNameModel } from "../../models/facility.model.js";
import {
  addOrgDevice,
  getOrganizationByNameModel,
} from "../../models/organization.model.js";

// Re-using interfaces defined in device.model.ts for consistency
interface CreateDeviceServiceParams {
  deviceId: string;
  organizationId: string;
  facilityId: string;
  regionId: string;
  cityId: string; // Renamed from cityId in model for service-level consistency
  categoryId: string;
  subcategoryId: string;
  variantId: string;
  longitude: string;
  latitude: string;
  comments?: string;
}

interface GetAllDevicesServiceParams {
  page?: number;
  perPage?: number;
  tagged?: boolean; // Changed from string to boolean
  search?: string;
  variant_id?: string | null;
  status?: string | null;
  categroie_id?: string | null;
  role_id?: string | null;
}

interface RegisterDeviceServiceParams {
  device_id: string;
  city_id: string;
  comments?: string;
  protocol?: string;
}

interface GetAllDeviceIdsServiceParams {
  page?: number;
  perPage?: number;
}

export const fetchDeviceFormDataService = async () => {
  return await fetchDeviceFormDataModel();
};

export const createDeviceService = async (
  data: CreateDeviceServiceParams,
  userId: string,
) => {
  const {
    deviceId,
    organizationId,
    facilityId,
    regionId,
    cityId,
    categoryId,
    subcategoryId,
    variantId,
    longitude,
    latitude,
    comments,
  } = data;

  if (
    !deviceId ||
    !organizationId ||
    !facilityId ||
    !regionId ||
    !cityId ||
    !categoryId ||
    !subcategoryId ||
    !variantId
  ) {
    throw new ApiError(
      400,
      "All required fields must be provided",
    );
  }

  // Tag the device in `device` table
  const taggedDevice = await tagDeviceModel({
    deviceId,
    facilityId,
    variantId,
    statusId: 1, // Active
    tagId: 1, // Tagged
    longitude,
    latitude,
    comments,
  });

  await query(
    `DELETE from organization_device  where organization_id = $1 AND device_id = $2`,
    [organizationId, deviceId],
  );

  // Insert into organization_device table
  await query(
    `INSERT INTO organization_device (organization_id, device_id) VALUES ($1, $2)`,
    [organizationId, deviceId],
  );

  // Insert into region_device table
  await query(
    `INSERT INTO region_device (region_id, device_id) VALUES ($1, $2)`,
    [regionId, deviceId],
  );

  // Insert into city_device table
  await query(
    `INSERT INTO city_device (city_id, device_id) VALUES ($1, $2)`,
    [cityId, deviceId],
  );

  // Insert into city_device table
  await query(
    `INSERT INTO device_user (device_id, user_id) VALUES ($1, $2)`,
    [deviceId, userId],
  );
  const deviceDetails = await query(
    `SELECT hardware_id FROM device WHERE device_id = $1`,
    [deviceId],
  );

  // Insert into device_hardware table
  console.log(
    "teasdfasdfasdf-...........",
    deviceDetails.rows[0],
  );
  await query(
    `INSERT INTO device_hardware (hardware_id, created_at) VALUES ($1, NOW())`,
    [deviceDetails.rows[0].hardware_id],
  );

  // insert into facility device
  await query(
    `INSERT INTO facility_device (facility_id, device_id) VALUES ($1, $2)`,
    [facilityId, deviceId],
  );

  return taggedDevice;
};

export const getAllDevicesService = async ({
  page,
  perPage,
  tagged,
  search,
  variant_id,
  status,
  categroie_id,
  role_id,
}: GetAllDevicesServiceParams): Promise<DevicesListResult> => {
  return await getAllDevicesModel({
    page,
    perPage,
    tagged,
    search,
    variant_id,
    status,
    categroie_id,
    role_id,
  });
};

export const getDeviceByIdService = async (
  deviceId: string,
) => {
  if (!deviceId) {
    throw new ApiError(400, "Device ID is required");
  }
  const device = await getDeviceByIdModel(deviceId);
  if (!device) {
    throw new ApiError(404, "Device not found");
  }
  return device;
};

export const registerDeviceService = async (
  data: RegisterDeviceServiceParams,
) => {
  const { device_id, city_id, comments, protocol } = data;

  if (!device_id || !city_id || !protocol) {
    throw new ApiError(
      400,
      "Device ID, City ID, Protocol are required",
    );
  }

  const facilityDetails = await getFacilityByNameModel(
    "hydroscope",
  );

  const orgDetails = await getOrganizationByNameModel(
    "hydroscope",
  );

  const devicecheck = await query(
    `SELECT hardware_id FROM device WHERE hardware_id = $1`,
    [device_id],
  );

  if (devicecheck.rows.length > 0) {
    throw new ApiError(
      400,
      "Device already exists with this hardware_id",
    );
  }

  if (facilityDetails == "" || orgDetails == "") {
    throw new ApiError(
      400,
      "no default details found for facility or organization",
    );
  } else {
    const device = await registerDeviceModel({
      device_id,
      tag_id: "2",
      protocol,
      comments,
      facilityDetails,
    });

    // add code to insert data to organization_device
    await addOrgDevice(orgDetails, device.device_id);

    return device;
  }
};

interface BulkResultRow {
  row: number; // Original row number from Excel
  device_id?: string;
  status: "success" | "error" | "skipped"; // Added "skipped" status
  message: string;
  originalRowData?: Record<string, any>; // <-- NEW: To store the full data of the row
}

// Ensure BulkRegistrationServiceResult is also updated if needed, but it seems fine.
interface BulkRegistrationServiceResult {
  summary: string;
  rows: BulkResultRow[]; // This will now contain originalRowData for errors/skipped
  overallSuccess: boolean;
  overallMessage: string;
}

interface BulkRegistrationServiceResult {
  summary: string;
  rows: BulkResultRow[];
  overallSuccess: boolean;
  overallMessage: string;
  errorFileBase64?: string; // <-- NEW: Base64 encoded CSV string
}

export const registerBulkDevicesService = async (
  fileBuffer: Buffer,
  comments?: string, // NEW: Add comments parameter
): Promise<BulkRegistrationServiceResult> => {
  const wb = XLSX.read(fileBuffer, { type: "buffer" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json<
    Record<string, any>
  >(sheet, {
    defval: "",
  });

  logger.info("Data to process: %o", data);

  const rowsReport: BulkResultRow[] = [];
  let client: PoolClient | null = null;
  let successCount = 0;
  let validationFailedCount = 0;
  let dbErrorFailedCount = 0;
  let skippedCount = 0;

  let overallSuccess = true;
  let overallMessage =
    "Bulk device upload completed successfully.";
  let errorFileBase64: string | undefined = undefined; // Initialize for CSV

  try {
    client = await getDbClient();
    if (!client) {
      throw new ApiError(
        500,
        "Failed to acquire database client.",
      );
    }

    await client.query("BEGIN");

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 2;

      // Use the provided 'comments' if available, otherwise fall back to row.comments or null
      const deviceComments =
        comments !== undefined
          ? comments
          : row.comments ?? null;

      const params: RegisterDeviceParams = {
        device_id: String(
          row.device_id || row.deviceId,
        ).trim(),
        facility_id: String(
          row.facility_id || row.facilityId,
        ).trim(),
        tag_id: "2",
        comments: deviceComments, // Use the resolved comments
      };

      if (!params.device_id || !params.facility_id) {
        rowsReport.push({
          row: rowNum,
          status: "error",
          message:
            "Device ID and Facility ID are required (validation failed)",
          originalRowData: row,
        });
        validationFailedCount++;
        overallSuccess = false;
        continue;
      }

      try {
        const result = await registerBulkDeviceModel(
          params,
          client,
        );

        if (result === null) {
          rowsReport.push({
            row: rowNum,
            device_id: params.device_id,
            status: "skipped",
            message:
              "Device already exists and was skipped.",
            originalRowData: row,
          });
          skippedCount++;
          overallSuccess = false;
        } else {
          rowsReport.push({
            row: rowNum,
            device_id: params.device_id,
            status: "success",
            message: "Inserted successfully",
          });
          successCount++;
        }
      } catch (err: any) {
        logger.error(
          `Database error processing row ${rowNum} (${params.device_id}):`,
          err.message,
        );
        rowsReport.push({
          row: rowNum,
          device_id: params.device_id,
          status: "error",
          message:
            err.detail ||
            err.message ||
            "Insertion failed due to unexpected database error.",
          originalRowData: row,
        });
        dbErrorFailedCount++;
        overallSuccess = false;
      }
    }

    await client.query("COMMIT");
    logger.info(
      `Bulk device registration completed. Inserted: ${successCount}, Skipped: ${skippedCount}, Validation Failed: ${validationFailedCount}, DB Errors: ${dbErrorFailedCount}.`,
    );

    // Determine overall message based on counts
    if (
      dbErrorFailedCount > 0 ||
      validationFailedCount > 0
    ) {
      overallMessage = `Bulk device upload completed with errors. ${successCount} inserted, ${skippedCount} skipped, ${
        validationFailedCount + dbErrorFailedCount
      } truly failed.`;
      overallSuccess = false;
    } else if (successCount > 0 && skippedCount > 0) {
      overallMessage = `Bulk device upload completed. ${successCount} inserted, ${skippedCount} skipped (duplicates).`;
      overallSuccess = true;
    } else if (
      successCount === 0 &&
      skippedCount > 0 &&
      validationFailedCount === 0 &&
      dbErrorFailedCount === 0
    ) {
      overallMessage =
        "All provided devices already existed and were skipped.";
      overallSuccess = true;
    } else if (successCount > 0 && skippedCount === 0) {
      overallMessage = "All devices uploaded successfully.";
      overallSuccess = true;
    } else if (data.length === 0) {
      overallMessage =
        "No device data found in the provided file.";
      overallSuccess = true;
    }

    // --- Generate CSV for errors/skipped rows if any ---
    const errorsAndSkipped = rowsReport.filter(
      (row) =>
        (row.status === "error" ||
          row.status === "skipped") &&
        row.originalRowData,
    );

    if (errorsAndSkipped.length > 0) {
      const dataForCsv = errorsAndSkipped.map((row) => ({
        ...row.originalRowData,
        "Error/Skipped Message": row.message, // New column for the message
        "Row Number (from Excel)": row.row, // New column for original row number
        Status: row.status, // New column for status
      }));

      // Dynamically get all unique field names (headers)
      const fields = Array.from(
        new Set(
          dataForCsv.flatMap((obj) => Object.keys(obj)),
        ),
      );

      try {
        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(dataForCsv);
        errorFileBase64 =
          Buffer.from(csv).toString("base64"); // Encode CSV to base64
      } catch (csvErr: any) {
        logger.error(
          "Error generating CSV in service:",
          csvErr,
        );
        // Don't crash, just don't provide the CSV if generation fails
      }
    }
    if (client) {
      client.release();
    }
  } catch (outerError: any) {
    if (client) {
      try {
        await client.query("ROLLBACK");
        logger.error(
          "Transaction rolled back due to FATAL error:",
          outerError.message,
        );
      } catch (rollbackError: any) {
        logger.error(
          "Error during transaction rollback:",
          rollbackError.message,
        );
      }
    }
    overallSuccess = false;
    overallMessage = `Fatal error during bulk registration: ${
      outerError.message || "Unknown error"
    }. All changes rolled back.`;
    rowsReport.unshift({
      row: 0,
      status: "error",
      message: overallMessage,
      originalRowData: undefined, // Use undefined as per type
    });
    successCount = 0;
    skippedCount = 0;
    validationFailedCount = data.length;
    dbErrorFailedCount = 0;
    logger.error(
      new ApiError(500, overallMessage, outerError),
    );
  } finally {
    if (client) {
      client.release();
    }
  }

  const totalFailed =
    validationFailedCount + dbErrorFailedCount;
  return {
    summary: `${successCount} inserted, ${skippedCount} skipped, ${totalFailed} failed.`,
    rows: rowsReport,
    overallSuccess: overallSuccess,
    overallMessage: overallMessage,
    errorFileBase64: errorFileBase64, // <-- Return the base64 CSV here
  };
};

export const getAllDeviceIdsService = async ({
  page,
  perPage,
}: GetAllDeviceIdsServiceParams) => {
  return await getAllUntaggedDeviceIdsModel({
    page,
    perPage,
  });
};

export const getDeviceInfoService = async (
  deviceId: string,
): Promise<DeviceFullInfo | null> => {
  return await getDeviceInfoModel(deviceId);
};

export const getDeviceDetails = async (
  deviceId: string,
): Promise<DeviceDetails[] | null> => {
  return await getDeviceDetailsModel(deviceId);
};

export const getDeviceMPRawDetailService = async (
  deviceId: string,
): Promise<DeviceMPRawDetails[] | null> => {
  return await getDeviceMPRawDetailModel(deviceId);
};

export const getDeviceMPDetailService = async (
  deviceId: string,
): Promise<DeviceDetails[] | null> => {
  return await getDeviceMPDetailModel(deviceId);
};

export const getLatestDeviceDataService = async (
  deviceId: string,
): Promise<DeviceMetricRecord | null> => {
  return await getDeviceLatestDataModel(deviceId);
};

export const getDeviceLastTenRawDataService = async (
  params: GetDeviceLastTenRawDataParams,
): Promise<PaginatedResult<DeviceRawMetricRecord>> => {
  const result = await getDeviceLastTenRawDataModel(params);
  return result;
};

export const getDeviceLastTenDataService = async (
  params: GetDeviceLastTenRawDataParams,
): Promise<PaginatedResult<DeviceMetricRecord>> => {
  const result = await getDeviceLastTenDataModel(params);
  return result;
};

export const getDeviceLatestParamValueService = async (
  deviceId: string,
  paramType: DeviceParams,
) => {
  return await getDeviceLatestParamValueModel({
    deviceId,
    paramType,
  });
};

export const getDeviceParamStatsService = async (
  deviceId: string,
  paramType: DeviceParams,
) => {
  return await getDeviceParamStatsModel({
    deviceId,
    paramType,
  });
};

export const getLastTenDeviceParamStatsService = async (
  deviceId: string,
  paramType: DeviceParams,
  opType: string,
  lastInterval?: string,
  rangeFrom?: string,
  rangeTo?: string,
  page: number = 1,
  limit: number = 10,
) => {
  return await getLastTenDeviceParamsModel({
    deviceId,
    paramType,
    opType,
    lastInterval:
      lastInterval && lastInterval !== ""
        ? lastInterval
        : undefined,
    rangeFrom:
      rangeFrom && rangeFrom !== "" ? rangeFrom : undefined,
    rangeTo:
      rangeTo && rangeTo !== "" ? rangeTo : undefined,
    page,
    limit,
  });
};

export const getEntityStatsService = async () => {
  return await getEntityStatsModel();
};

export const getDeviceModesService = async () => {
  return await getDeviceModesModel();
};

export const getDeviceProtocolsService = async () => {
  return await getDeviceProtocolModel();
};

export const getDeviceGraphDataService = async ({
  deviceId,
  lastInterval,
  rangeFrom,
  rangeTo,
  paramType,
  alltype,
}: {
  deviceId: string;
  lastInterval: number;
  rangeFrom: any;
  rangeTo: any;
  paramType: string;
  alltype?: string;
}) => {
  return await getDeviceGraphDataModel(
    deviceId,
    lastInterval,
    rangeFrom,
    rangeTo,
    paramType,
    alltype,
  );
};

export const getDeviceCountPerMonthService = async (
  year: number,
  variantId: string,
) => {
  return await getDeviceCountPerMonthModel(year, variantId);
};

export const getAllExportDevicesService = async () => {
  return await getDevicesModel();
};

export const statusUpdateService = async ({
  entity_id,
  entity_name,
  entity_status,
}: {
  entity_id?: string | null;
  entity_name?: string | null;
  entity_status?: string | null;
}) => {
  return await statusUpdateModel(
    entity_id,
    entity_name,
    entity_status,
  );
};

export const getdashboardmapsService = async (
  role_id?: string | null,
  user_id?: string | null,
): Promise<DashboardFullInfo[] | null> => {
  return await getdashboardMapsModel(role_id, user_id);
};
