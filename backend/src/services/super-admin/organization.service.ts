import logger from "../logger";
// src/services/super-admin/organization.service.ts
import * as XLSX from "xlsx";
import {
  createOrganizationModel,
  updateOrganizationModel,
  getAllOrganizationsModel,
  Organization,
  getOrganizationByNameuniqeModel,
  OrganizationsListResult,
  OrganizationModelInput,
  OrganizationupdateModelInput,
  OrganizationRegionCityDetails,
  getOrganizationRegionCityModel,
  getOrganizationByIdModel,
  getOrganizationDeviceModel,
  getAllExportOrganizationsModel,
  registerBulkOrganizationsModel,
  getAllOrganizationFacilityModel,
  getAllExportOrganizationDevicesModel,
  getAllExportOrganizationFacilityModel,
} from "../../models/organization.model.js";
import { ApiError } from "../../utils/ApiError.js";
// New imports for type/status services
import { getOrganizationTypeByNameService } from "./organization_type.service.js";
import { getStatusTypeByNameService } from "./status_type.service.js";
import { PoolClient } from "pg";
import { endDbPool, getDbClient } from "../../db/index.js";
import { Parser } from "json2csv";
import { getOrganizationTypeByNameModel } from "../../models/organization_type.model.js";
import { getRegionIdByNameModel } from "../../models/region.model.js";
import { getCityIdByNameModel } from "../../models/city.model.js";

// This interface reflects the actual data coming from the frontend's `CreateOrganizationPayload`.
interface FrontendCreateOrganizationPayload {
  name: string;
  address: string;
  email: string;
  phone: string; // Frontend sends 'phone'
  website?: string;
  type: string; // Frontend sends 'type' string
  status: string; // Frontend sends 'status' string
  comments?: string;
  region_id: string;
  city_id: string;
  comment?: string; // Not used in backend payload
}

interface GetAllOrganizationsServiceParams {
  page?: number;
  perPage?: number;
}

interface GetAllOrganizationFacilityServiceParams {
  page: number;
  limit: number;
  orgId?: string;
}

interface GetAllOrganizationDeviceServiceParams {
  page: number;
  limit: number;
  organizationId?: string;
}

// The service function now takes the frontend payload directly
export const createOrganizationService = async (
  data: FrontendCreateOrganizationPayload, // Use the frontend payload type here
): Promise<Organization> => {
  const {
    name,
    address,
    email,
    phone,
    website,
    type,
    status,
    comments,
    region_id,
    city_id,
  } = data;

  // --- BEGIN: Lookup for type_id and status_id ---
  const resolved_type =
    await getOrganizationTypeByNameService(type);
  const resolved_status = await getStatusTypeByNameService(
    status,
  );

  if (!resolved_type) {
    throw new ApiError(
      400,
      `Invalid organization type: "${type}".`,
    );
  }
  if (!resolved_status) {
    throw new ApiError(
      400,
      `Invalid organization status: "${status}".`,
    );
  }

  const type_id = resolved_type.type_id;
  const status_id = resolved_status.status_id;
  // --- END: Lookup for type_id and status_id ---

  if (
    !name ||
    !address ||
    !email ||
    !phone ||
    !region_id ||
    !city_id ||
    type_id === undefined || // Check after resolution
    status_id === undefined // Check after resolution
  ) {
    throw new ApiError(
      400,
      "Name, address, email, phone, region, city, type, and status are all required.",
    );
  }

  // Construct the object that matches `OrganizationModelInput`
  const modelInput: OrganizationModelInput = {
    name,
    address,
    email,
    phone_number: phone,
    website: website ?? null,
    type_id: type_id,
    status_id: status_id,
    comments: comments ?? null,
    region_id,
    city_id,
  };

  return await createOrganizationModel(modelInput);
};

export const updateOrganizationService = async (
  id: string,
  data: FrontendCreateOrganizationPayload,
): Promise<Organization> => {
  const {
    name,
    address,
    email,
    phone,
    website,
    type,
    comments,
    region_id,
    city_id,
  } = data;

  //already name check
  const existing = await getOrganizationByNameuniqeModel(
    name,
    id,
  );
  if (existing) {
    throw new ApiError(
      400,
      `Organization name "${name}" already exists.`,
    );
  }

  // --- BEGIN: Lookup for type_id and status_id ---
  const resolved_type =
    await getOrganizationTypeByNameService(type);

  if (resolved_type == null) {
    throw new ApiError(
      400,
      `Invalid organizationad type: "${type}".`,
    );
  }

  const type_id = resolved_type.type_id;
  // --- END: Lookup for type_id and status_id ---

  if (!name || !address || !email || !phone || !type_id) {
    throw new ApiError(
      400,
      "Name, address, email, phone, type, are required.",
    );
  }

  // Construct the object that matches `OrganizationModelInput`
  const modelInput: OrganizationupdateModelInput & {
    id: string;
  } = {
    id,
    name,
    address,
    email,
    phone_number: phone,
    website: website ?? null,
    type_id,
    comments: comments ?? null,
    region_id,
    city_id,
  };

  return await updateOrganizationModel(modelInput);
};

export const getAllOrganizationsService = async ({
  page,
  perPage,
}: GetAllOrganizationsServiceParams): Promise<OrganizationsListResult> => {
  return await getAllOrganizationsModel({
    page,
    perPage,
  });
};

export const getAllExportOrganizationsService =
  async () => {
    return await getAllExportOrganizationsModel();
  };

export const getOrganizationByIdService = async (
  organizationId: string,
) => {
  return await getOrganizationByIdModel(organizationId);
};

export const getOrganizationDeviceService = async ({
  page,
  limit,
  organizationId,
}: GetAllOrganizationDeviceServiceParams) => {
  return await getOrganizationDeviceModel({
    page,
    perPage: limit,
    organizationId,
  });
};

export const getOrganizationRegionCityService = async (
  organizationId: string,
): Promise<OrganizationRegionCityDetails | undefined> => {
  return await getOrganizationRegionCityModel(
    organizationId,
  );
};

export const registerBulkOrgsService = async (
  fileBuffer: Buffer,
) => {
  const wb = XLSX.read(fileBuffer, { type: "buffer" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json<
    Record<string, any>
  >(sheet, {
    defval: "",
  });

  const rowsReport: any[] = [];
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

      const orgTypeDetails =
        await getOrganizationTypeByNameModel(
          String(row.type).trim(),
        );

      if (orgTypeDetails === null) {
        rowsReport.push({
          row: rowNum,
          status: "error",
          message: "Invalid organization type",
          originalRowData: row,
        });
        validationFailedCount++;
        overallSuccess = false;
        continue;
      }

      const regionDetails = await getRegionIdByNameModel(
        String(row.region).trim(),
      );

      if (regionDetails === null) {
        rowsReport.push({
          row: rowNum,
          status: "error",
          message: "Invalid region",
          originalRowData: row,
        });
        validationFailedCount++;
        overallSuccess = false;
        continue;
      }
      const regionId = regionDetails.id;

      const cityDetails = await getCityIdByNameModel(
        String(row.city).trim(),
      );

      if (cityDetails === null) {
        rowsReport.push({
          row: rowNum,
          status: "error",
          message: "Invalid city",
          originalRowData: row,
        });
        validationFailedCount++;
        overallSuccess = false;
        continue;
      }

      const cityId = cityDetails.id;

      const orgParams: any = {
        type_id: orgTypeDetails?.type_id || 1,
        status_id:
          String(row.status).trim() == "Active" ? 1 : 2,
        name: String(row.organization).trim(),
        email: String(row.email).trim(),
        phone_number: String(row.phone_number).trim(),
        address: String(row.address).trim(),
        website: String(row.website).trim(),
        comments: String(row.comments).trim(),
      };

      if (!orgParams.name) {
        rowsReport.push({
          row: rowNum,
          status: "error",
          message: "Name",
          originalRowData: row,
        });
        validationFailedCount++;
        overallSuccess = false;
        continue;
      }

      try {
        const result = await registerBulkOrganizationsModel(
          orgParams,
          client,
        );

        if (result === null) {
          rowsReport.push({
            row: rowNum,
            org_id: orgParams.name,
            status: "skipped",
            message:
              "Organization already exists and was skipped.",
            originalRowData: row,
          });
          skippedCount++;
          overallSuccess = false;
        } else {
          const orgId = result.organization_id;

          client.query(
            `INSERT INTO organization_region VALUES ('${orgId}','${regionId}')`,
          );

          client.query(
            `INSERT INTO organization_city VALUES ('${orgId}','${cityId}')`,
          );

          rowsReport.push({
            row: rowNum,
            org_id: orgParams.name,
            status: "success",
            message: "Inserted successfully",
          });
          successCount++;
        }
      } catch (err: any) {
        logger.error(
          `Database error processing row ${rowNum} (${orgParams.name}):`,
          err.message,
        );
        rowsReport.push({
          row: rowNum,
          org_id: orgParams.name,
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
      `Bulk organization upload completed. Inserted: ${successCount}, Skipped: ${skippedCount}, Validation Failed: ${validationFailedCount}, DB Errors: ${dbErrorFailedCount}.`,
    );

    // Determine overall message based on counts
    if (
      dbErrorFailedCount > 0 ||
      validationFailedCount > 0
    ) {
      overallMessage = `Bulk organization upload completed with errors. ${successCount} inserted, ${skippedCount} skipped, ${
        validationFailedCount + dbErrorFailedCount
      } truly failed.`;
      overallSuccess = false;
    } else if (successCount > 0 && skippedCount > 0) {
      overallMessage = `Bulk organization upload completed. ${successCount} inserted, ${skippedCount} skipped (duplicates).`;
      overallSuccess = true;
    } else if (
      successCount === 0 &&
      skippedCount > 0 &&
      validationFailedCount === 0 &&
      dbErrorFailedCount === 0
    ) {
      overallMessage =
        "All provided organizations already existed and were skipped.";
      overallSuccess = true;
    } else if (successCount > 0 && skippedCount === 0) {
      overallMessage =
        "All organizations uploaded successfully.";
      overallSuccess = true;
    } else if (data.length === 0) {
      overallMessage =
        "No organization data found in the provided file.";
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
    overallMessage = `Fatal error during bulk import: ${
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

export const getAllOrganizationFaciltiyService = async ({
  page,
  limit,
  orgId,
}: GetAllOrganizationFacilityServiceParams) => {
  // Map 'limit' from service to 'perPage' for the model for consistency
  return await getAllOrganizationFacilityModel({
    page,
    perPage: limit,
    orgId,
  });
};

export const getAllExportOrganizationDevicesService =
  async (organizationId: string) => {
    return await getAllExportOrganizationDevicesModel(
      organizationId,
    );
  };

export const getAllExportOrganizationFacilityService =
  async (orgId: string) => {
    return await getAllExportOrganizationFacilityModel(
      orgId,
    );
  };
