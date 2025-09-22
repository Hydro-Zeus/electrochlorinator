import logger from "../logger";
// src/services/super-admin/facility.service.ts
import * as XLSX from "xlsx";
import {
  createFacilityModel,
  updateFacilityModel,
  getAllFacilitiesModel,
  getAllFacilitiesByCityIdModel, // NEW: Import the new model function
  Facility,
  FacilitiesListResult,
  FacilitiesListsResult,
  FacilityInput,
  updateFacilityInput,
  getFacilityByIdModel,
  getFacilityDeviceModel,
  getAllExportFacilitiesModel,
  registerBulkFacilitiesModel,
  getAllExportFacilityDeviceModel,
} from "../../models/facility.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { getStatusTypeByNameService } from "./status_type.service.js";
import { PoolClient } from "pg";
import { endDbPool, getDbClient, query } from "../../db/index.js";
import { Parser } from "json2csv";
import { getCityIdByNameModel } from "../../models/city.model.js";

type CreateFacilityServiceParams = FacilityInput;

interface GetAllFacilitiesServiceParams {
  page?: number;
  perPage?: number;
  search?: string; // Added search parameter
}

// NEW: Interface for fetching facilities by city ID
interface GetAllFacilitiesByCityIdServiceParams {
  cityId: string; // The city ID is required
  page?: number;
  perPage?: number;
  search?: string;
}

interface FrontendCreateFacilityPayload {
  name: string;
  organization_id: string;
  address: string;
  region_id: string; // Received from frontend but not directly used in model input
  city_id: string; // <--- This needs to be passed to modelInput
  email: string;
  phone: string;
  website?: string;
  status: string;
  comments?: string;
}

export const createFacilityService = async (
  data: FrontendCreateFacilityPayload & {
    manager_name: string;
  },
): Promise<Facility> => {
  const {
    name,
    organization_id,
    address,
    email,
    phone,
    website,
    status,
    comments,
    city_id, // <--- Destructure city_id from data
    // region_id is not directly used in modelInput, but city_id is needed for city_facility table,
    manager_name,
  } = data;

const duplicateCheckQuery = `
  SELECT facility_id 
  FROM facilities 
  WHERE LOWER(name) = LOWER($1)
     OR LOWER(email) = LOWER($2)
     OR LOWER(address) = LOWER($3)
  LIMIT 1
`;
const duplicate = await query(duplicateCheckQuery, [
  name,
  email,
  address,
]);

if (duplicate.rows.length > 0) {
  throw new ApiError(
    400,
    `Facility with the same name, email, or address already exists.`,
  );
}

  // --- BEGIN: Lookup for status_id ---
  const resolved_status = await getStatusTypeByNameService(
    status,
  );

  if (!resolved_status) {
    throw new ApiError(
      400,
      `Invalid facility status: "${status}".`,
    );
  }
  const status_id = resolved_status.status_id;
  // --- END: Lookup for status_id ---

  // Simple mandatory-field check (updated to reflect frontend payload)
  if (
    !name ||
    !organization_id ||
    !address ||
    !email ||
    !phone ||
    status_id === undefined ||
    !city_id // <--- Add city_id to validation
  ) {
    throw new ApiError(
      400,
      "Name, organization, address, email, phone, status, and city are all required.",
    );
  }

  const modelInput: FacilityInput & {
    manager_name: string;
  } = {
    name,
    address,
    email,
    phone_number: phone,
    website: website ?? null,
    status_id: status_id,
    comments: comments ?? null,
    organization_id,
    point_of_contact: "N/A",
    city_id, // <--- Pass city_id here!,
    manager_name,
  };

  return await createFacilityModel(modelInput);
};

export const updateFacilityService = async (
id: string, data: FrontendCreateFacilityPayload & {
  manager_name: string;
},): Promise<Facility> => {
  const {
    name,
    organization_id,
    address,
    email,
    phone,
    website,
    comments,
    city_id,
    manager_name,
  } = data;


  if (
    !id ||
    !name ||
    !organization_id ||
    !address ||
    !email ||
    !phone ||
    !city_id
  ) {
    throw new ApiError(
      400,
      "id, Name, organization, address, email, phone, and city are all required.",
    );
  }

  const duplicateCheckQuery = `
  SELECT facility_id 
  FROM facilities 
  WHERE LOWER(name) = LOWER($1)
    AND facility_id != $2
  LIMIT 1;
  `;

  const duplicate = await query(duplicateCheckQuery, [
    name,
    id,
  ]);

  if (duplicate.rows.length > 0) {
    throw new ApiError(
      400,
      `facility name already exists.`,
    );
  }

  const modelInput: updateFacilityInput & {
    manager_name: string;
    id: string;
  } = {
    id,
    name,
    address,
    email,
    phone_number: phone,
    website: website ?? null,
    comments: comments ?? null,
    organization_id,
    point_of_contact: "N/A",
    city_id,
    manager_name,
  };

 return await updateFacilityModel(modelInput);
};


export const getAllFacilitiesService = async ({
  page,
  perPage,
  search, // Destructure search
}: GetAllFacilitiesServiceParams): Promise<FacilitiesListsResult> => {
  // Pass all parameters to the model
  return await getAllFacilitiesModel({
    page,
    perPage,
    search,
  });
};

export const getAllExportFacilitiesService = async () => {
  return await getAllExportFacilitiesModel();
};

export const getFacilityByIdService = async (
  facilityId: string,
) => {
  return await getFacilityByIdModel(facilityId);
};

export const getFacilityDeviceService = async (
  facilityId: string,
) => {
  return await getFacilityDeviceModel(facilityId);
};

// NEW: Service to get facilities by city ID
export const getAllFacilitiesByCityIdService = async ({
  cityId,
  page,
  perPage,
  search,
}: GetAllFacilitiesByCityIdServiceParams): Promise<FacilitiesListResult> => {
  if (!cityId) {
    throw new ApiError(
      400,
      "City ID is required to fetch facilities by city.",
    );
  }
  return await getAllFacilitiesByCityIdModel({
    cityId,
    page,
    perPage,
    search,
  });
};

export const registerBulkFacilityService = async (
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

      const orgDetails = await client.query(
        `SELECT organization_id FROM organization AS o WHERE name = '${String(
          row.parent_organization,
        ).trim()}'`,
      );

      if (orgDetails.rows.length == 0) {
        rowsReport.push({
          row: rowNum,
          status: "error",
          message: "Organization not found",
          originalRowData: row,
        });
        validationFailedCount++;
        overallSuccess = false;

        continue;
      }

      const orgId = orgDetails.rows[0].organization_id;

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

      const params: any = {
        status_id:
          String(row.status).trim() == "Active" ? 1 : 2,
        name: String(row.facility_name).trim(),
        email: String(row.email).trim(),
        phone_number: String(row.phone_number).trim(),
        address: String(row.address).trim(),
        point_of_contact: String(
          row.point_of_contact,
        ).trim(),
        website: String(row.website).trim(),
        comments: String(row.comments).trim(),
        organization_id: orgId,
      };

      if (!params.name) {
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
        const result = await registerBulkFacilitiesModel(
          params,
          client,
        );

        if (result === null) {
          rowsReport.push({
            row: rowNum,
            facility_id: params.name,
            status: "skipped",
            message:
              "Facility already exists and was skipped.",
            originalRowData: row,
          });
          skippedCount++;
          overallSuccess = false;
        } else {
          const facilityId = result.facility_id;

          client.query(
            `INSERT INTO city_facility VALUES ('${facilityId}','${cityId}')`,
          );

          rowsReport.push({
            row: rowNum,
            facility_id: params.name,
            status: "success",
            message: "Inserted successfully",
          });
          successCount++;
        }
      } catch (err: any) {
        logger.error(
          `Database error processing row ${rowNum} (${params.name}):`,
          err.message,
        );
        rowsReport.push({
          row: rowNum,
          device_id: params.name,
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
      `Bulk facility upload completed. Inserted: ${successCount}, Skipped: ${skippedCount}, Validation Failed: ${validationFailedCount}, DB Errors: ${dbErrorFailedCount}.`,
    );
    // Determine overall message based on counts
    if (
      dbErrorFailedCount > 0 ||
      validationFailedCount > 0
    ) {
      overallMessage = `Bulk facility upload completed with errors. ${successCount} inserted, ${skippedCount} skipped, ${
        validationFailedCount + dbErrorFailedCount
      } truly failed.`;
      overallSuccess = false;
    } else if (successCount > 0 && skippedCount > 0) {
      overallMessage = `Bulk facility upload completed. ${successCount} inserted, ${skippedCount} skipped (duplicates).`;
      overallSuccess = true;
    } else if (
      successCount === 0 &&
      skippedCount > 0 &&
      validationFailedCount === 0 &&
      dbErrorFailedCount === 0
    ) {
      overallMessage =
        "All provided facility already existed and were skipped.";
      overallSuccess = true;
    } else if (successCount > 0 && skippedCount === 0) {
      overallMessage =
        "All facility uploaded successfully.";
      overallSuccess = true;
    } else if (data.length === 0) {
      overallMessage =
        "No facility data found in the provided file.";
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

export const getAllExportFacilityDeviceService = async (
  facilityId: string,
) => {
  return await getAllExportFacilityDeviceModel(facilityId);
};
