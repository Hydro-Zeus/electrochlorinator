import config from "../../config";
import { Request, Response } from "express";
import { Parser } from "json2csv";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createRegionService,
  getAllExportRegionCitiesService,
  getAllExportRegionDeviceService,
  getAllExportRegionFacilityService,
  getAllExportRegionOrganizationService,
  getAllExportRegionsService,
  getAllRegionCitiesService,
  getAllRegionDevicesService,
  getAllRegionFacilitiesService,
  getAllRegionOrganizatioService,
  getAllRegionsService,
  getRegionDetails,
  getRegionOrganizations,
} from "../../services/super-admin/regions.service.js";
import {
  createFacilityService,
  updateFacilityService,
  getAllFacilitiesService,
  getAllFacilitiesByCityIdService,
  getFacilityByIdService,
  getFacilityDeviceService,
  getAllExportFacilitiesService,
  registerBulkFacilityService,
  getAllExportFacilityDeviceService,
} from "../../services/super-admin/facility.service.js";
import {
  createCityService,
  getAllCitiesService,
  getAllCityDevicesService,
  getAllCityFacilitiesService,
  getAllCityOrganizationService,
  getAllExportCitiesService,
  getAllExportCityDeviceService,
  getAllExportCityFacilityService,
  getAllExportCityOrganizationService,
  getCityDetailsService,
} from "../../services/super-admin/city.service.js";
import {
  createDeviceService,
  fetchDeviceFormDataService,
  getAllDeviceIdsService,
  getAllDevicesService,
  getDeviceByIdService,
  getLatestDeviceDataService,
  getDeviceInfoService,
  registerDeviceService,
  getDeviceLastTenDataService,
  registerBulkDevicesService,
  getDeviceMPDetailService,
  getDeviceDetails,
  getDeviceMPRawDetailService,
  getDeviceLastTenRawDataService,
  getEntityStatsService,
  getDeviceLatestParamValueService,
  getDeviceParamStatsService,
  getLastTenDeviceParamStatsService,
  getDeviceModesService,
  getDeviceProtocolsService,
  getDeviceGraphDataService,
  getDeviceCountPerMonthService,
  getAllExportDevicesService,
  statusUpdateService,
  getdashboardmapsService,
} from "../../services/super-admin/device.service.js";
import { getDashboardDataService } from "../../services/super-admin/dashboard.service.js";
import {
  createOrganizationService,
  updateOrganizationService,
  getAllExportOrganizationDevicesService,
  getAllExportOrganizationFacilityService,
  getAllExportOrganizationsService,
  getAllOrganizationFaciltiyService,
  getAllOrganizationsService,
  getOrganizationByIdService,
  getOrganizationDeviceService,
  getOrganizationRegionCityService,
  registerBulkOrgsService,
} from "../../services/super-admin/organization.service.js";
import {
  createCategoryService,
  createSubcategoryService,
  getSubcategorygrapService,
  createVariantService,
  getAllCategoriesService,
  getAllSubcategoriesService,
  getAllVariantsService,
  getExportCategoriesService,
  getExportSubCategoriesService,
  getExportVariantsService,
} from "../../services/super-admin/category.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { getAllOrganizationTypesService } from "../../services/super-admin/organization_type.service.js";
import { getAllStatusTypesService } from "../../services/super-admin/status_type.service.js";
import {
  deleteOrganizationDeviceByDeviceIDModel,
  DeviceDetails,
  DeviceMetricRecord,
  DeviceMPRawDetails,
  DeviceParams,
  DeviceRawMetricRecord,
  GraphPoints,
  GraphResponse,
  PaginatedResult,
  storeOrganizationDeviceModel,
  //updateDeviceModel,
} from "../../models/device.model.js";
import {
  OrganizationDeviceDetails,
  // updateOrgStatusModel,
} from "../../models/organization.model.js";
import {
  getAllExportUserDeviceService,
  getAllExportUsersService,
  getAllUserDevicesService,
  getAllUsersService,
  getPermissionsService,
  getUserDetailsService,
  getUserPermissionsService,
  getUserRolesService,
  inviteUserService,
  registerInvitedUserService,
  registerUserService,
  setPasswordService,
  updateUserDevicesService,
  updateUserPermissionsService,
  updateUserProfilePictureService,
  updateUserService,
  verifyOTPUserService,
} from "../../services/user.service.js";
import {
  generateToken,
  getDateForExcelSheet,
} from "../../utils/helper.js";
import ExcelExportService from "../../services/ExcelExportService.js";
import {
  deleteRegionDeviceByDeviceIDModel,
  storeRegionDeviceModel,
  updateRegionModel,
} from "../../models/region.model.js";
import {
  updateCategoryModel,
  updateSubCategoryModel,
  updateVariantModel,
} from "../../models/category.model.js";
import { updateCityModel } from "../../models/city.model";
import { updateDeviceModel } from "../../models/device.model";
import {
  deleteCityDeviceByDeviceIDModel,
  storeCityDeviceModel,
  // updateCityModel,
} from "../../models/city.model";
/* import {
  deleteCityFacilityModel,
  storeCityFacilityModel,
  updateFacilityModel,
} from "../../models/facility.model"; */
import { updateFacilityStatusModel } from "../../models/facility.model";
import { hyDroDashboardStats } from "../../models/user.model";

export const createRegion = asyncHandler(
  async (req: Request, res: Response) => {
    const region = await createRegionService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          region,
          "Region created successfully",
        ),
      );
  },
);

export const getRegions = asyncHandler(
  async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;

    const data = await getAllRegionsService({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Regions fetched successfully",
        ),
      );
  },
);

export const createCity = asyncHandler(
  async (req: Request, res: Response) => {
    const city = await createCityService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          city,
          "City created successfully",
        ),
      );
  },
);

export const getCities = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    let region_id: string | undefined;
    if (typeof req.query.region_id === "string") {
      region_id = req.query.region_id;
    } else if (
      Array.isArray(req.query.region_id) &&
      typeof req.query.region_id[0] === "string"
    ) {
      region_id = req.query.region_id[0];
    } else {
      region_id = undefined;
    }

    const { last_updated_on, cities, pagination } =
      await getAllCitiesService({
        page,
        perPage,
        regionId: region_id,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, cities, pagination },
          "Cities fetched successfully",
        ),
      );
  },
);

export const createOrganization = asyncHandler(
  async (req: Request, res: Response) => {
    const organization = await createOrganizationService(
      req.body,
    );
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          organization,
          "Organization created successfully",
        ),
      );
  },
);

export const updateOrganization = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const organization = await updateOrganizationService(
      id,
      req.body,
    );
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          organization,
          "Organization updated successfully",
        ),
      );
  },
);

export const getOrganizations = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { last_updated_on, organizations, pagination } =
      await getAllOrganizationsService({
        page,
        perPage,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, organizations, pagination },
          "Organizations fetched successfully",
        ),
      );
  },
);

export const exportOrganizations = asyncHandler(
  async (req: Request, res: Response) => {
    const organizations =
      await getAllExportOrganizationsService();

    if (!organizations) {
      throw new Error("Organizations not found");
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet =
      workbook.addWorksheet("Organizations");

    const fields = [
      "s_no",
      "name",
      "id",
      "status_name",
      "type_name",
      "region_name",
      "city_name",
      "email",
      "phone_number",
      "website",
      "address",
      "total_facilities",
      "total_devices",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Organization Name",
      "Organization ID",
      "Status",
      "Organization Type",
      "Region",
      "City",
      "Contact Email",
      "Phone Number",
      "Website",
      "Complete Address",
      "Total Facilities",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created on",
      "Last Updated on",
      "Comments",
    ];

    const results = organizations.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    worksheet.mergeCells("A1:V5");
    worksheet.mergeCells("A6:V6");

    const cellA1 = worksheet.getCell(`A1`);
    cellA1.font = { bold: true };

    cellA1.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA1.value = "All Organization Data";

    const cellA6 = worksheet.getCell(`A6`);
    cellA6.font = { bold: true };

    cellA6.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA6.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA6.value = `Report Generated On: ${getDateForExcelSheet()}`;

    worksheet.addRow([]);

    const columns =
      "A B C D E F G H I J K L M N O P Q R S R U V";

    columns.split(" ").forEach((el, i) => {
      const selectedCell = worksheet.getCell(`${el}8`);
      selectedCell.value = headers[i];
      selectedCell.font = { bold: true };
      selectedCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC000" },
      };
    });

    results.forEach((result) => {
      worksheet.addRow(result);
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=organizations.xlsx",
    );
    await workbook.xlsx.write(res);
    res.end();
  },
);

export const getOrganizationDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const { organizationId } = req.params;

    if (!organizationId) {
      throw new Error("Organization ID is required");
    }

    const organization = await getOrganizationByIdService(
      organizationId,
    );

    if (!organization) {
      throw new Error("Organization not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          organization,
          "Organizations fetched successfully",
        ),
      );
  },
);

export const getOrganizationDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;

    const { organizationId } = req.params;

    if (!organizationId) {
      throw new Error("Organization ID is required");
    }

    const organization = await getOrganizationDeviceService(
      {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        organizationId,
      },
    );

    if (!organization) {
      throw new Error("Organization not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          organization,
          "Organizations fetched successfully",
        ),
      );
  },
);

export const exportOrganizationDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { organizationId } = req.params;

    if (!organizationId) {
      throw new Error("Organization ID is required");
    }

    const organization =
      await getAllExportOrganizationDevicesService(
        organizationId,
      );

    if (!organization) {
      throw new Error("Organization not found");
    }

    const orgDetails = await getOrganizationByIdService(
      organizationId,
    );

    if (!orgDetails) {
      throw new Error("Organization details not found");
    }

    const fields: (keyof OrganizationDeviceDetails)[] = [
      "s_no",
      "device_id",
      "hardware_id",
      "afe_id",
      "sensor_id",
      "mac_id",
      "status_name",
      "mode_name",
      "protocol_name",
      "version",
      "firmware_version",
      "category_name",
      "sub_category_name",
      "variant_name",
      "latitude",
      "longitude",
      "device_tag_name",
      "tagged_at",
      "facility_name",
      "created_at",
      "last_updated_at",
      "last_pinged_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Device ID",
      "Hardware ID",
      "AFE ID",
      "Sensor ID",
      "MAC ID",
      "Current Status",
      "Current Mode",
      "Protocol",
      "Version",
      "Firmware Version",
      "Category",
      "Sub Category",
      "Variant",
      "Latitude",
      "Longitude",
      "Tagging status",
      "Tagged on",
      "Facility",
      "Created on",
      "Last Updated on",
      "Last Pinged At",
      "Comments",
    ];

    const results = organization.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "org_devices",
      "org_devices.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:W5",
      "A6:W6",
      "A7:W7",
      "A8:W8",
      "A9:W9",
      "A10:W10",
      "A11:W11",
      "A12:W12",
      "A13:W13",
      "A14:W14",
      "A15:W15",
      "A16:W16",
      "A17:W17",
      "A18:W18",
      "A19:W19",
      "A20:W20",
    ]);

    excelExport.prepeareCellData("A1", "Org Devices");
    excelExport.prepeareCellData(
      "A6",
      `Org ID: ${orgDetails.id}`,
    );
    excelExport.prepeareCellData(
      "A7",
      `Region: ${orgDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A8",
      `City:  ${orgDetails.city_name}`,
    );
    excelExport.prepeareCellData("A9", `State:`);
    excelExport.prepeareCellData(
      "A10",
      `Total Facilities: ${orgDetails.total_facilities}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Devices: ${orgDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total Active Devices: ${orgDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total InActive Devices: ${orgDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Categories: ${orgDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Sub Categories: ${orgDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Total Variants: ${orgDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Created On: ${orgDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A18",
      `Last Updated At: ${orgDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A19", ``);
    excelExport.prepeareCellData(
      "A20",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns =
      "A B C D E F G H I J K L M N O P Q R S R U V W";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const getOrganizationRegionCity = asyncHandler(
  async (req: Request, res: Response) => {
    const { organizationId } = req.params;

    if (!organizationId) {
      throw new ApiError(
        400,
        "Organization ID is required.",
      );
    }

    const details = await getOrganizationRegionCityService(
      organizationId,
    );

    if (!details) {
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            null,
            "Organization, region, or city not found.",
          ),
        );
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          region: {
            id: details.region_id,
            name: details.region_name,
          },
          city: {
            id: details.city_id,
            name: details.city_name,
          },
        },
        "Organization region and city fetched successfully",
      ),
    );
  },
);

export const createFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const facility = await createFacilityService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          facility,
          "Facility created successfully",
        ),
      );
  },
);

export const updateFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const organization = await updateFacilityService(
      id,
      req.body,
    );
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          organization,
          "Organization updated successfully",
        ),
      );
  },
);

export const getFacilities = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;
    const search = (req.query.search as string) || "";

    const { last_updated_on, facilities, pagination } =
      await getAllFacilitiesService({
        page,
        perPage,
        search,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, facilities, pagination },
          "Facilities fetched successfully",
        ),
      );
  },
);

export const exportFacilities = asyncHandler(
  async (req: Request, res: Response) => {
    const facilities =
      await getAllExportFacilitiesService();

    if (!facilities) {
      throw new Error("Facilities not found");
    }

    const fields = [
      "s_no",
      "name",
      "id",
      "status_name",
      "email",
      "website",
      "phone_number",
      "point_of_contact",
      "region_name",
      "city_name",
      "state",
      "organization_name",
      "device_count",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const results = facilities.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("facilities");

    const headers = [
      "S.No.",
      "Facility Name",
      "Facility ID",
      "Status",
      "Contact Email",
      "Website",
      "Phone Number",
      "Point of Contact",
      "Region",
      "City",
      "State",
      "Organization",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    worksheet.mergeCells("A1:U5");
    worksheet.mergeCells("A6:U6");

    const cellA1 = worksheet.getCell(`A1`);
    cellA1.font = { bold: true };

    cellA1.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA1.value = "All Facility Data";

    const cellA6 = worksheet.getCell(`A6`);
    cellA6.font = { bold: true };

    cellA6.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA6.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA6.value = `Report Generated On : ${getDateForExcelSheet()}`;

    worksheet.addRow([]);

    const columns =
      "A B C D E F G H I J K L M N O P Q R S R U";

    columns.split(" ").forEach((el, i) => {
      const selectedCell = worksheet.getCell(`${el}8`);
      selectedCell.value = headers[i];
      selectedCell.font = { bold: true };
      selectedCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC000" },
      };
    });

    results.forEach((result) => {
      worksheet.addRow(result);
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=facilities.xlsx",
    );
    await workbook.xlsx.write(res);
    res.end();
  },
);

export const getFacilityDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const { facilityId } = req.params;

    if (!facilityId) {
      throw new Error("Facility ID is required");
    }

    const facility = await getFacilityByIdService(
      facilityId,
    );

    if (!facility) {
      throw new Error("Facility not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          facility,
          "Facility fetched successfully",
        ),
      );
  },
);

export const getFacilityDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { facilityId } = req.params;

    if (!facilityId) {
      throw new Error("Facility ID is required");
    }

    const facility = await getFacilityDeviceService(
      facilityId,
    );

    if (!facility) {
      throw new Error("Facility Devices not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          facility,
          "Facility Devices fetched successfully",
        ),
      );
  },
);

export const getFacilitiesByCity = asyncHandler(
  async (req: Request, res: Response) => {
    const { cityId } = req.params;
    if (!cityId) {
      throw new ApiError(400, "City ID is required.");
    }

    // Extract pagination and search from query parameters
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;
    const search =
      (req.query.search as string) || undefined; // Use undefined if no search

    // Pass an object conforming to GetAllFacilitiesByCityIdServiceParams
    const { facilities, pagination } =
      await getAllFacilitiesByCityIdService({
        cityId,
        page,
        perPage,
        search,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { facilities, pagination },
          "Facilities fetched successfully for city.",
        ),
      );
  },
);

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await createCategoryService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(201, category, "Category created"),
      );
  },
);

export const createSubcategory = asyncHandler(
  async (req: Request, res: Response) => {
    const subcategory = await createSubcategoryService(
      req.body,
    );
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          subcategory,
          "Subcategory created",
        ),
      );
  },
);

export const getSubcategoryGrap = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const grap = await getSubcategorygrapService({ id });
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          grap,
          "Grap Fetch Successfully",
        ),
      );
  },
);

export const createVariant = asyncHandler(
  async (req: Request, res: Response) => {
    const variant = await createVariantService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(201, variant, "Variant created"),
      );
  },
);

export const getCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { last_updated_on, categories, pagination } =
      await getAllCategoriesService({
        page,
        perPage,
      });
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, categories, pagination },
          "Fetched categories",
        ),
      );
  },
);

export const getSubcategories = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;
    const category_id = req.query.category_id as
      | string
      | undefined;

    const { last_updated_on, subcategories, pagination } =
      await getAllSubcategoriesService({
        page,
        perPage,
        categoryId: category_id,
      });
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, subcategories, pagination },
          "Fetched subcategories",
        ),
      );
  },
);

export const getVariants = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;
    const sub_category_id = req.query.sub_category_id as
      | string
      | undefined; // Get sub_category_id

    const { last_updated_on, variants, pagination } =
      await getAllVariantsService({
        page,
        perPage,
        subCategoryId: sub_category_id,
      });
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, variants, pagination },
          "Fetched variants",
        ),
      );
  },
);

export const getDeviceFormData = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await fetchDeviceFormDataService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Fetched device form data",
        ),
      );
  },
);

export const createDevice = asyncHandler(
  async (req: Request, res: Response) => {
    // console.log("Incoming CreateDevicePayload:", req.body); // Log incoming payload

    const created = await createDeviceService(
      req.body,
      req.user.id,
    );
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          created,
          "Device tagged successfully",
        ),
      );
  },
);

export const updateDevice = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    const deviceData = req.body;

    await updateDeviceModel(deviceId, deviceData);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "device updated successfully",
        ),
      );
  },
);

export const getAllDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;
    const tagged =
      (req.query.tagged as string) === "false"
        ? false
        : true; // Changed to boolean
    const search = (req.query.search as string) || ""; // Get search query
    const variant_id = req.query.variant_id
      ? String(req.query.variant_id)
      : null;
    const status = req.query.status
      ? String(req.query.status)
      : null;
    const categroie_id = req.query.categroie_id
      ? String(req.query.categroie_id)
      : null;
    const role_id = req.query.role_id
      ? String(req.query.role_id)
      : null;

    const { last_updated_on, devices, pagination } =
      await getAllDevicesService({
        page,
        perPage,
        tagged,
        search, // Pass search to service
        variant_id,
        status,
        categroie_id,
        role_id,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { last_updated_on, devices, pagination },
          "Devices fetched successfully",
        ),
      );
  },
);

export const getDeviceById = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;

    if (!deviceId) {
      throw new Error("Device ID is required");
    }

    const device = await getDeviceByIdService(deviceId);

    if (!device) {
      throw new Error("Device not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          device,
          "Device fetched successfully",
        ),
      );
  },
);

export const getDashboardData = asyncHandler(
  async (req: Request, res: Response) => {
    const dashboardData = await getDashboardDataService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          dashboardData,
          "Dashboard data fetched successfully",
        ),
      );
  },
);

export const registerDevice = asyncHandler(
  async (req: Request, res: Response) => {
    // console.log("Incoming RegisterDevicePayload:", req.body); // Log incoming payload
    const deviceId = await registerDeviceService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          deviceId,
          "Device ID created successfully",
        ),
      );
  },
);

export const registerBulkDevices = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new ApiError(
        400,
        "Excel file is required for bulk upload.",
      );
    }

    const comments = req.body.comments as
      | string
      | undefined; // Get comments from form data
    const report = await registerBulkDevicesService(
      req.file.buffer,
      comments,
    );

    const httpStatusCode = report.overallSuccess
      ? 201
      : 200;

    return res
      .status(httpStatusCode)
      .json(
        new ApiResponse(
          httpStatusCode,
          report,
          report.overallMessage,
          report.overallSuccess,
        ),
      );
  },
);

export const getAllDeviceIds = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { deviceIds, pagination } =
      await getAllDeviceIdsService({
        page,
        perPage,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { deviceIds, pagination },
          "Device IDs fetched successfully",
        ),
      );
  },
);

export const getDeviceInfo = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    if (!deviceId) throw new Error("Device ID is required");

    const device = await getDeviceInfoService(deviceId);
    if (!device) throw new Error("Device not found");
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          device,
          "Device information fetched",
        ),
      );
  },
);

export const getLatestDeviceData = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    if (!deviceId) throw new Error("Device ID is required");

    const data = await getLatestDeviceDataService(deviceId);
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Latest device data fetched",
        ),
      );
  },
);

export const getDeviceLastTenData = asyncHandler(
  async (req: Request, res: Response) => {
    let result:
      | PaginatedResult<DeviceRawMetricRecord>
      | PaginatedResult<DeviceMetricRecord>;
    const { deviceId } = req.params;
    if (!deviceId) throw new Error("Device ID is required");

    const deviceDetails = await getDeviceDetails(deviceId);
    if (deviceDetails == null) {
      throw new Error("Device Deatils not found");
    }

    const {
      lastInterval,
      rangeFrom,
      rangeTo,
      paramType = "all",
      page,
      limit,
    } = req.query;

    const allowedParams = [
      ...Object.values(DeviceParams),
      "all",
    ];

    if (
      typeof paramType !== "string" ||
      !allowedParams.includes(paramType)
    ) {
      throw new Error("Invalid param type");
    }

    if (deviceDetails[0].mode_id == "1") {
      // mp_raw_detail
      result = await getDeviceLastTenRawDataService({
        deviceId: [deviceId],
        lastInterval: parseInt(lastInterval as string),
        rangeFrom,
        rangeTo,
        paramType,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      });
    } else {
      result = await getDeviceLastTenDataService({
        deviceId: [deviceId],
        lastInterval: parseInt(lastInterval as string),
        rangeFrom,
        rangeTo,
        paramType,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      });
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          rows: result.rows,
          pagination: {
            total: result.total,
            page: result.page,
            limit: result.limit,
            totalPages: result.totalPages,
          },
        },
        "Last 10 telemetry rows fetched",
      ),
    );
  },
);

export const getOrganizationTypes = asyncHandler(
  async (req: Request, res: Response) => {
    const types = await getAllOrganizationTypesService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { types },
          "Organization types fetched successfully",
        ),
      );
  },
);

export const exportDeviceDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    if (!deviceId) throw new Error("Device ID is required");

    const rows = await getDeviceDetails(deviceId);

    if (rows == null) {
      throw new Error("Device Details not found");
    }
    const deviceDetails = rows[0];

    const titles = [
      `${deviceDetails.hardware_id} Device Data`,
      `Device ID: ${deviceDetails.device_id}`,
      `Hardware ID: ${deviceDetails.hardware_id}`,
      `AFE ID: ${deviceDetails.afe_id}`,
      `Sensor ID: ${deviceDetails.sensor_id}`,
      `Mac ID: ${deviceDetails.mac_id}`,
      `Device Authenticated: ${deviceDetails.is_verified}`,
      `Last Authenticated on: yes`,
      `Status: ${deviceDetails.status_name}`,
      `Current Mode: ${deviceDetails.mode_name}`,
      `Protocol: ${deviceDetails.protocol_name}`,
      `Version: ${deviceDetails.version}`,
      `Firmware Version: ${deviceDetails.firmware_version}`,
      `Device Configuration URL: yes`,
      `Category: ${deviceDetails.category_name}`,
      `Subcategory: ${deviceDetails.sub_category_name}`,
      `Variant: ${deviceDetails.variant_name}`,
      `Longitude: ${deviceDetails.longitude}`,
      `Latitude: ${deviceDetails.latitude}`,
      `Tagging Status: ${deviceDetails.tag_name}`,
      `Device Tagged On: ${deviceDetails.tagged_at}`,
      `Region: ${deviceDetails.region_name}`,
      `City: ${deviceDetails.city_name}`,
      `State: yes`,
      `Organization: ${deviceDetails.organization_name}`,
      `Facility: ${deviceDetails.facility_name}`,
      `Device Created On ${deviceDetails.created_at}`,
      `Device Last Registered On ${new Date()}`,
      `Device Last Pinged On ${deviceDetails.last_pinged_at}`,
      `Report Generate for ${new Date()}`,
      `Report Generated On ${new Date()}`,
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(
      "Device Details",
    );

    if (deviceDetails.mode_id == "1") {
      // fetch data from mp_device_raw_data
      const deviceMPRawRows =
        await getDeviceMPRawDetailService(deviceId);

      if (deviceMPRawRows !== null) {
        const fields: (keyof DeviceMPRawDetails)[] = [
          "s_no",
          "entry_date",
          "entry_time",
          "hardware_id",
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
        ];
        const results = deviceMPRawRows.map((obj, i) =>
          fields.map((k) => obj[k]),
        );

        const headers = [
          "S. No.",
          "Date",
          "Time",
          "Device Id",
          "R11",
          "R12",
          "R13",
          "R14",
          "R21",
          "R22",
          "R23",
          "R24",
          "R31",
          "R32",
          "R33",
          "R34",
          "T1",
          "T2",
          "C1",
          "C2",
          "R11_2W",
          "R12_2W",
          "R33_2W",
          "R34_2W",
          "Ph",
          "Chlorine",
          "Tds",
          "Temperature",
          "Conductivity",
        ];

        worksheet.mergeCells("A1:AD5");

        for (let i = 6; i < 40; i++) {
          worksheet.mergeCells(`A${i}:AD${i}`);
        }

        const excludeElements = [6, 35, 37, 38];
        let titleIndex = 0;

        for (let i = 5; i < 40; i++) {
          const selectedCell = worksheet.getCell(`A${i}`);
          if (!excludeElements.includes(i)) {
            selectedCell.value = titles[titleIndex];
            selectedCell.alignment = {
              horizontal: "center",
              vertical: "middle",
            };
            selectedCell.font = { bold: true };
            titleIndex++;
          }
          selectedCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "C1E5F5" },
          };
        }

        worksheet.addRow([]);

        const columns =
          "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z AA AB AC";

        columns.split(" ").forEach((el, i) => {
          const selectedCell = worksheet.getCell(`${el}41`);
          selectedCell.value = headers[i];
          selectedCell.font = { bold: true };
          selectedCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFC000" },
          };
        });

        results.forEach((result) => {
          worksheet.addRow(result);
        });

        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        );
        res.setHeader(
          "Content-Disposition",
          "attachment; filename=device_details.xlsx",
        );
        await workbook.xlsx.write(res);
        res.end();
      }
    } else {
      // fetch data from mp_device_data

      const deviceMPRows = await getDeviceMPDetailService(
        deviceId,
      );
      if (deviceMPRows !== null) {
        const fields: (keyof DeviceDetails)[] = [
          "s_no",
          "entry_date",
          "entry_time",
          "hardware_id",
          "ph",
          "chlorine",
          "tds",
          "temperature",
          "conductivity",
          "temperature",
          "conductivity",
        ];

        const results = deviceMPRows.map((obj) =>
          fields.map((k) => obj[k]),
        );

        const headers = [
          "S. No.",
          "Date",
          "Time",
          "Device Id",
          "Ph",
          "Chlorine",
          "Tds",
          "Temperature",
          "Conductivity",
          "Safety Status",
          "Last Value Change",
        ];

        worksheet.mergeCells("A1:AD5");

        for (let i = 6; i < 40; i++) {
          worksheet.mergeCells(`A${i}:AD${i}`);
        }

        const excludeElements = [6, 35, 37, 38];
        let titleIndex = 0;

        for (let i = 5; i < 40; i++) {
          const selectedCell = worksheet.getCell(`A${i}`);
          if (!excludeElements.includes(i)) {
            selectedCell.value = titles[titleIndex];
            selectedCell.alignment = {
              horizontal: "center",
              vertical: "middle",
            };
            selectedCell.font = { bold: true };
            titleIndex++;
          }
          selectedCell.fill = {
            type: "pattern", // fill pattern type
            pattern: "solid", // solid fill
            fgColor: { argb: "C1E5F5" }, // blue color (FF = opaque)
          };
        }

        worksheet.addRow([]);

        [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F",
          "G",
          "H",
          "I",
          "J",
          "K",
        ].forEach((el, i) => {
          const selectedCell = worksheet.getCell(`${el}41`);
          selectedCell.value = headers[i];
          selectedCell.font = { bold: true };
          selectedCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFC000" },
          };
        });

        results.forEach((result) => {
          worksheet.addRow(result);
        });

        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        );
        res.setHeader(
          "Content-Disposition",
          "attachment; filename=device_details.xlsx",
        );
        await workbook.xlsx.write(res);
        res.end();
      }
    }
  },
);

export const getStatusTypes = asyncHandler(
  async (req: Request, res: Response) => {
    const statuses = await getAllStatusTypesService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { statuses },
          "Status types fetched successfully",
        ),
      );
  },
);

export const getCityDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const { cityId } = req.params;
    if (!cityId) throw new Error("City ID is required");

    const rows = await getCityDetailsService(cityId);
    if (rows == null) {
      throw new Error("City Details not found");
    }
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          rows,
          "City details fetched successfully",
        ),
      );
  },
);

export const getRegionDetailsById = asyncHandler(
  async (req: Request, res: Response) => {
    const { regionId } = req.params;
    if (!regionId) throw new Error("Region ID is required");

    const row = await getRegionDetails(regionId);
    if (row == null) {
      throw new Error("Region Deatils not found");
    }
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          row,
          "Region details fetched successfully",
        ),
      );
  },
);

export const getCityOrganizations = asyncHandler(
  async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;
    const cityId = req.params.cityId;

    const data = await getAllCityOrganizationService({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      cityId: cityId,
    });
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Regions fetched successfully",
        ),
      );
  },
);

export const getRegionOrganizationsByRegionId =
  asyncHandler(async (req: Request, res: Response) => {
    const { regionId } = req.params;
    if (!regionId) throw new Error("Region ID is required");

    const row = await getRegionOrganizations(regionId);
    if (row == null) {
      throw new Error("Region Organizations not found");
    }
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          row,
          "Region Organizations fetched successfully",
        ),
      );
  });

export const getCityFacilitiesByCityId = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { cityId } = req.params;

    if (!cityId) throw new Error("City ID is required");

    const { cityFacilities, pagination } =
      await getAllCityFacilitiesService({
        page,
        perPage,
        cityId,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { cityFacilities, pagination },
          "City facilities fetched successfully",
        ),
      );
  },
);

export const getRegionCitiesByRegionId = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { regionId } = req.params;

    if (!regionId) throw new Error("Region ID is required");

    const { regionCities, pagination } =
      await getAllRegionCitiesService({
        page,
        perPage,
        regionId,
      });

    return res.status(200).json(
      new ApiResponse(
        200,

        { regionCities, pagination },
        "Region Cities fetched successfully",
      ),
    );
  },
);

export const getCityDevicesByCityId = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;
    const { cityId } = req.params;

    if (!cityId) throw new Error("City ID is required");

    const { cityDevices, pagination } =
      await getAllCityDevicesService({
        page,
        perPage,
        cityId,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { cityDevices, pagination },
          "City devices fetched successfully",
        ),
      );
  },
);

export const getRegionFacilitiesByRegionId = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { regionId } = req.params;

    if (!regionId) throw new Error("Region ID is required");

    const { regionFacilities, pagination } =
      await getAllRegionFacilitiesService({
        page,
        perPage,
        regionId,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { regionFacilities, pagination },
          "Region Cities fetched successfully",
        ),
      );
  },
);

export const getRegionDevicesByRegionId = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { regionId } = req.params;

    if (!regionId) throw new Error("Region ID is required");

    const { regionDevices, pagination } =
      await getAllRegionDevicesService({
        page,
        perPage,
        regionId,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { regionDevices, pagination },
          "Region Devices fetched successfully",
        ),
      );
  },
);

export const getRegionOrganizationByRegionId = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage =
      parseInt(req.query.perPage as string) || 10;

    const { regionId } = req.params;

    if (!regionId) throw new Error("Region ID is required");

    const { regionOrganizations, pagination } =
      await getAllRegionOrganizatioService({
        page,
        perPage,
        regionId,
      });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { regionOrganizations, pagination },
          "Region Organizations fetched successfully",
        ),
      );
  },
);

export const getEntityStats = asyncHandler(
  async (req: Request, res: Response) => {
    const statuses = await getEntityStatsService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { statuses },
          "Entity Stats fetched successfully",
        ),
      );
  },
);

export const importOrgs = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new ApiError(
        400,
        "Excel file is required for bulk upload.",
      );
    }

    const report = await registerBulkOrgsService(
      req.file.buffer,
    );

    const httpStatusCode = report.overallSuccess
      ? 201
      : 200;

    return res
      .status(httpStatusCode)
      .json(
        new ApiResponse(
          httpStatusCode,
          report,
          report.overallMessage,
          report.overallSuccess,
        ),
      );
  },
);

export const importFacilities = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new ApiError(
        400,
        "Excel file is required for bulk upload.",
      );
    }

    const report = await registerBulkFacilityService(
      req.file.buffer,
    );

    const httpStatusCode = report.overallSuccess
      ? 201
      : 200;

    return res
      .status(httpStatusCode)
      .json(
        new ApiResponse(
          httpStatusCode,
          report,
          report.overallMessage,
          report.overallSuccess,
        ),
      );
  },
);

export const getOrganizationFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;
    const orgId = req.params.orgId;

    const data = await getAllOrganizationFaciltiyService({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      orgId: orgId,
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Organization facility fetched successfully",
        ),
      );
  },
);

export const exportRegions = asyncHandler(
  async (req: Request, res: Response) => {
    const regions = await getAllExportRegionsService();

    if (!regions) {
      throw new Error("Regions not found");
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("regions");

    const fields = [
      "s_no",
      "name",
      "id",
      "total_cities",
      "total_orgs",
      "total_facility",
      "total_device",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const results = regions.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const headers = [
      "S.No.",
      "Name",
      "Region ID",
      "Total Cities",
      "Total Organization",
      "Total Facilities",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Update On",
      "Comments",
    ];

    worksheet.mergeCells("A1:O5");
    worksheet.mergeCells("A6:O6");

    const cellA1 = worksheet.getCell(`A1`);
    cellA1.font = { bold: true };

    cellA1.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA1.value = "All Regions Data";

    const cellA6 = worksheet.getCell(`A6`);
    cellA6.font = { bold: true };

    cellA6.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA6.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA6.value = `Report Generated On: ${getDateForExcelSheet()}`;

    worksheet.addRow([]);

    const columns = "A B C D E F G H I J K L M N O";

    columns.split(" ").forEach((el, i) => {
      const selectedCell = worksheet.getCell(`${el}8`);
      selectedCell.value = headers[i];
      selectedCell.font = { bold: true };
      selectedCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC000" },
      };
    });

    results.forEach((result) => {
      worksheet.addRow(result);
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=regions.xlsx",
    );
    await workbook.xlsx.write(res);
    res.end();
  },
);

export const exportRegionOrganization = asyncHandler(
  async (req: Request, res: Response) => {
    const { regionId } = req.params;

    const regionOrgs =
      await getAllExportRegionOrganizationService(regionId);

    if (!regionOrgs) {
      throw new Error("Region Organizations not found");
    }

    const regionDetails = await getRegionDetails(regionId);
    if (regionDetails == null) {
      throw new Error("Region Details not found");
    }

    const fields = [
      "s_no",
      "organization_name",
      "organization_id",
      "status_name",
      "type_name",
      "city_name",
      "email",
      "phone_number",
      "website",
      "address",
      "total_facilities",
      "total_device",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Organization Name",
      "Organization ID",
      "Status",
      "Organization Type",
      "City",
      "Contact Email",
      "Phone Number",
      "Website",
      "Complete Address",
      "Total Facilities",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    const results = regionOrgs.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "region_orgs",
      "region_orgs.xlsx",
    );

    excelExport.mergeCells([
      "A1:T5",
      "A6:T6",
      "A7:T7",
      "A8:T8",
      "A9:T9",
      "A10:T10",
      "A11:T11",
      "A12:T12",
      "A13:T13",
      "A14:T14",
      "A15:T15",
      "A16:T16",
      "A17:T17",
      "A18:T18",
      "A19:T19",
      "A20:T20",
    ]);

    excelExport.prepeareCellData("A1", "Region Devices");
    excelExport.prepeareCellData(
      "A6",
      `RegionId ID: ${regionDetails.region_id}`,
    );

    excelExport.prepeareCellData(
      "A7",
      `Total Cities: ${regionDetails.total_cities}`,
    );

    excelExport.prepeareCellData(
      "A8",
      `Total Organization: ${regionDetails.total_organization}`,
    );

    excelExport.prepeareCellData(
      "A9",
      `Total Facilities: ${regionDetails.total_facility}`,
    );
    excelExport.prepeareCellData(
      "A10",
      `Total Devices: ${regionDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Active Devices: ${regionDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total InActive Devices: ${regionDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total Categories: ${regionDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Sub Categories: ${regionDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Variants: ${regionDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Created On: ${regionDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Last Updated At: ${regionDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A18", ``);
    excelExport.prepeareCellData(
      "A19",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T";

    excelExport.addFixedStyledHeaderRow(
      headers,
      23,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportRegionCity = asyncHandler(
  async (req: Request, res: Response) => {
    const { regionId } = req.params;

    const regionCities =
      await getAllExportRegionCitiesService(regionId);

    if (!regionCities) {
      throw new Error("Region Cities not found");
    }

    const regionDetails = await getRegionDetails(regionId);
    if (regionDetails == null) {
      throw new Error("Region Details not found");
    }

    const fields = [
      "s_no",
      "name",
      "city_id",
      "total_organization",
      "total_facilities",
      "total_devices",
      "total_active_devices",
      "total_in_active_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "City Name",
      "City ID",
      "Total Organizations",
      "Total Facilities",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    const results = regionCities.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "region_cities",
      "region_cities.xlsx",
    );

    excelExport.mergeCells([
      "A1:N5",
      "A6:N6",
      "A7:N7",
      "A8:N8",
      "A9:N9",
      "A10:N10",
      "A11:N11",
      "A12:N12",
      "A13:N13",
      "A14:N14",
      "A15:N15",
      "A16:N16",
      "A17:N17",
      "A18:N18",
      "A19:N19",
      "A20:N20",
    ]);

    excelExport.prepeareCellData("A1", "Region Cities");
    excelExport.prepeareCellData(
      "A6",
      `RegionId ID: ${regionDetails.region_id}`,
    );

    excelExport.prepeareCellData(
      "A7",
      `Total Cities: ${regionDetails.total_cities}`,
    );

    excelExport.prepeareCellData(
      "A8",
      `Total Organization: ${regionDetails.total_organization}`,
    );

    excelExport.prepeareCellData(
      "A9",
      `Total Facilities: ${regionDetails.total_facility}`,
    );
    excelExport.prepeareCellData(
      "A10",
      `Total Devices: ${regionDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Active Devices: ${regionDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total InActive Devices: ${regionDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total Categories: ${regionDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Sub Categories: ${regionDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Variants: ${regionDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Created On: ${regionDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Last Updated At: ${regionDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A18", ``);
    excelExport.prepeareCellData(
      "A19",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns = "A B C D E F G H I J K L M N";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportRegionFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const { regionId } = req.params;

    const regionCities =
      await getAllExportRegionFacilityService(regionId);

    if (!regionCities) {
      throw new Error("Region Facilities not found");
    }

    const regionDetails = await getRegionDetails(regionId);
    if (regionDetails == null) {
      throw new Error("Region Details not found");
    }

    const fields = [
      "s_no",
      "facility_name",
      "facility_id",
      "status_name",
      "city_name",
      "email",
      "website",
      "phone_number",
      "point_of_contact",
      "organization_name",
      "total_device",
      "total_active_device",
      "total_inactive_device",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Facility Name",
      "Facility ID",
      "Status",
      "City",
      "Contact Email",
      "Website",
      "Phone Number",
      "Point of Contact",
      "Organization",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    const results = regionCities.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "regionn_facilities",
      "region_facilities.xlsx",
    );

    excelExport.mergeCells([
      "A1:S5",
      "A6:S6",
      "A7:S7",
      "A8:S8",
      "A9:S9",
      "A10:S10",
      "A11:S11",
      "A12:S12",
      "A13:S13",
      "A14:S14",
      "A15:S15",
      "A16:S16",
      "A17:S17",
      "A18:S18",
      "A19:S19",
      "A20:S20",
    ]);

    excelExport.prepeareCellData("A1", "Region Facilities");
    excelExport.prepeareCellData(
      "A6",
      `RegionId ID: ${regionDetails.region_id}`,
    );

    excelExport.prepeareCellData(
      "A7",
      `Total Cities: ${regionDetails.total_cities}`,
    );

    excelExport.prepeareCellData(
      "A8",
      `Total Organization: ${regionDetails.total_organization}`,
    );

    excelExport.prepeareCellData(
      "A9",
      `Total Facilities: ${regionDetails.total_facility}`,
    );
    excelExport.prepeareCellData(
      "A10",
      `Total Devices: ${regionDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Active Devices: ${regionDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total InActive Devices: ${regionDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total Categories: ${regionDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Sub Categories: ${regionDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Variants: ${regionDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Created On: ${regionDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Last Updated At: ${regionDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A18", ``);
    excelExport.prepeareCellData(
      "A19",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns = "A B C D E F G H I J K L M N O P Q R S";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportRegionDevice = asyncHandler(
  async (req: Request, res: Response) => {
    const { regionId } = req.params;

    const regionDevices =
      await getAllExportRegionDeviceService(regionId);

    if (!regionDevices) {
      throw new Error("Region Devices not found");
    }

    const regionDetails = await getRegionDetails(regionId);
    if (regionDetails == null) {
      throw new Error("Region Details not found");
    }

    const fields = [
      "s_no",
      "device_id",
      "hardware_id",
      "afe_id",
      "sensor_id",
      "mac_id",
      "status_name",
      "mode_name",
      "protocol_name",
      "version",
      "firmware_version",
      "category_name",
      "sub_category_name",
      "variant_name",
      "latitude",
      "longitude",
      "device_tag_name",
      "tagged_at",
      "city_name",
      "organization_name",
      "facility_name",
      "created_at",
      "updated_at",
      "last_pinged_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Device ID",
      "Hardware ID",
      "AFE ID",
      "Sensor ID",
      "MAC ID",
      "Current Status",
      "Current Mode",
      "Protocol",
      "Version",
      "Firmware Version",
      "Category",
      "Sub Category",
      "Variant",
      "Latitude",
      "Longitude",
      "Tagging status",
      "Tagged on",
      "City",
      "Organization",
      "Facility",
      "Created on",
      "Last Updated on",
      "Last Pinged At",
      "Comments",
    ];

    const results = regionDevices.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "region_devices",
      "region_devices.xlsx",
    );

    excelExport.mergeCells([
      "A1:Y5",
      "A6:Y6",
      "A7:Y7",
      "A8:Y8",
      "A9:Y9",
      "A10:Y10",
      "A11:Y11",
      "A12:Y12",
      "A13:Y13",
      "A14:Y14",
      "A15:Y15",
      "A16:Y16",
      "A17:Y17",
      "A18:Y18",
      "A19:Y19",
      "A20:Y20",
    ]);

    excelExport.prepeareCellData("A1", "Region Devices");
    excelExport.prepeareCellData(
      "A6",
      `RegionId ID: ${regionDetails.region_id}`,
    );

    excelExport.prepeareCellData(
      "A7",
      `Total Cities: ${regionDetails.total_cities}`,
    );

    excelExport.prepeareCellData(
      "A8",
      `Total Organization: ${regionDetails.total_organization}`,
    );

    excelExport.prepeareCellData(
      "A9",
      `Total Facilities: ${regionDetails.total_facility}`,
    );
    excelExport.prepeareCellData(
      "A10",
      `Total Devices: ${regionDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Active Devices: ${regionDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total InActive Devices: ${regionDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total Categories: ${regionDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Sub Categories: ${regionDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Variants: ${regionDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Created On: ${regionDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Last Updated At: ${regionDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A18", ``);
    excelExport.prepeareCellData(
      "A19",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T U V W X Y";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportOrganizationFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const { orgId } = req.params;

    const OrgFacilities =
      await getAllExportOrganizationFacilityService(orgId);

    if (!OrgFacilities) {
      throw new Error("Organization Facilities not found");
    }

    const orgDetails = await getOrganizationByIdService(
      orgId,
    );

    if (!orgDetails) {
      throw new Error("Organization details not found");
    }

    const fields = [
      "s_no",
      "facility_name",
      "facility_id",
      "status_name",
      "email",
      "website",
      "phone_number",
      "point_of_contact",
      "total_device",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Facility Name",
      "Facility ID",
      "Status",
      "Contact Email",
      "Website",
      "Phone Number",
      "Point of Contact",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    const results = OrgFacilities.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "org_facilities",
      "org_facilities.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:Q5",
      "A6:Q6",
      "A7:Q7",
      "A8:Q8",
      "A9:Q9",
      "A10:Q10",
      "A11:Q11",
      "A12:Q12",
      "A13:Q13",
      "A14:Q14",
      "A15:Q15",
      "A16:Q16",
      "A17:Q17",
      "A18:Q18",
      "A19:Q19",
      "A20:Q20",
    ]);

    excelExport.prepeareCellData("A1", "Org Devices");
    excelExport.prepeareCellData(
      "A6",
      `Org ID: ${orgDetails.id}`,
    );
    excelExport.prepeareCellData(
      "A7",
      `Region: ${orgDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A8",
      `City:  ${orgDetails.city_name}`,
    );
    excelExport.prepeareCellData("A9", `State:`);
    excelExport.prepeareCellData(
      "A10",
      `Total Facilities: ${orgDetails.total_facilities}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Devices: ${orgDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total Active Devices: ${orgDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total InActive Devices: ${orgDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Categories: ${orgDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Sub Categories: ${orgDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Total Variants: ${orgDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Created On: ${orgDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A18",
      `Last Updated At: ${orgDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A19", ``);
    excelExport.prepeareCellData(
      "A20",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns = "A B C D E F G H I J K L M N O P Q";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);
export const getParamCurrentValue = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId, paramType } = req.params;

    if (!(paramType in DeviceParams)) {
      throw new Error("Invalid param type");
    }

    const data = await getDeviceLatestParamValueService(
      deviceId,
      paramType as DeviceParams,
    );

    return res
      .status(200)
      .json(new ApiResponse(200, data, "success"));
  },
);

export const getParamStats = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId, paramType } = req.params;

    if (!(paramType in DeviceParams)) {
      throw new Error("Invalid param type");
    }

    const data = await getDeviceParamStatsService(
      deviceId,
      paramType as DeviceParams,
    );

    return res
      .status(200)
      .json(new ApiResponse(200, data, "success"));
  },
);

export const getLastTenDeviceParamStats = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId, paramType } = req.params;
    const {
      lastInterval,
      rangeFrom,
      rangeTo,
      page = "1",
      limit = "10",
    } = req.query;

    if (!(paramType in DeviceParams)) {
      throw new Error("Invalid param type");
    }

    const outputData =
      await getLastTenDeviceParamStatsService(
        deviceId,
        paramType as DeviceParams,
        "list",
        lastInterval ? String(lastInterval) : undefined,
        rangeFrom ? String(rangeFrom) : undefined,
        rangeTo ? String(rangeTo) : undefined,
        Number(page),
        Number(limit),
      );
    if (
      outputData !== null &&
      outputData !== undefined &&
      outputData != 0
    ) {
      // Check if outputData is an object with pagination property
      if (Array.isArray(outputData)) {
        // Handle case where outputData is just an array
        return res
          .status(200)
          .json(
            new ApiResponse(
              200,
              { data: outputData, pagination: null },
              "success",
            ),
          );
      } else {
        // outputData has pagination structure
        const { data, pagination } = outputData;
        return res
          .status(200)
          .json(
            new ApiResponse(
              200,
              { data, pagination },
              "success",
            ),
          );
      }
    }
  },
);

export const exportCityOrganization = asyncHandler(
  async (req: Request, res: Response) => {
    const { cityId } = req.params;

    const cityOrgs =
      await getAllExportCityOrganizationService(cityId);

    if (!cityOrgs) {
      throw new Error("City Organization not found");
    }

    const cityDetails = await getCityDetailsService(cityId);
    if (cityDetails == null) {
      throw new Error("City Details not found");
    }

    const fields = [
      "s_no",
      "organization_name",
      "organization_id",
      "status_name",
      "type_name",
      "email",
      "phone_number",
      "website",
      "address",
      "total_facilities",
      "total_devices",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Organization Name",
      "Organization ID",
      "Status",
      "Organization Type",
      "Contact Email",
      "Phone Number",
      "Website",
      "Complete Address",
      "Total Facilities",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    const results = cityOrgs.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "city_orgs",
      "city_orgs.xlsx",
    );

    excelExport.mergeCells([
      "A1:S5",
      "A6:S6",
      "A7:S7",
      "A8:S8",
      "A9:S9",
      "A10:S10",
      "A11:S11",
      "A12:S12",
      "A13:S13",
      "A14:S14",
      "A15:S15",
      "A16:S16",
      "A17:S17",
      "A18:S18",
      "A19:S19",
      "A20:S20",
    ]);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("city_orgs");

    worksheet.mergeCells("A1:S5");

    excelExport.prepeareCellData(
      "A1",
      "City Organizations",
    );
    excelExport.prepeareCellData(
      "A6",
      `City ID: ${cityDetails.city_id}`,
    );
    excelExport.prepeareCellData(
      "A7",
      `Region: ${cityDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A8",
      `City:  ${cityDetails.city_name}`,
    );
    excelExport.prepeareCellData("A9", `State:`);
    excelExport.prepeareCellData(
      "A10",
      `Total Facilities: ${cityDetails.total_facilities}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Devices: ${cityDetails.total_device}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total Active Devices: ${cityDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total InActive Devices: ${cityDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Categories: ${cityDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Sub Categories: ${cityDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Total Variants: ${cityDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Created On: ${cityDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A18",
      `Last Updated At: ${cityDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A19", ``);
    excelExport.prepeareCellData(
      "A20",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns = "A B C D E F G H I J K L M N O P Q R S";

    excelExport.addFixedStyledHeaderRow(
      headers,
      22,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);
export const exportCityFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const { cityId } = req.params;

    const cityFacility =
      await getAllExportCityFacilityService(cityId);

    if (!cityFacility) {
      throw new Error("City Facility not found");
    }

    const cityDetails = await getCityDetailsService(cityId);
    if (cityDetails == null) {
      throw new Error("City Details not found");
    }

    const fields = [
      "s_no",
      "facility_name",
      "facility_id",
      "status_name",
      "email",
      "website",
      "phone_number",
      "point_of_contact",
      "organization_name",
      "total_device",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Facility Name",
      "Facility ID",
      "Status",
      "Contact Email",
      "Website",
      "Phone Number",
      "Point of Contact",
      "Organization",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Updated On",
      "Comments",
    ];

    const results = cityFacility.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "city_facility",
      "city_facility.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:R5",
      "A6:R6",
      "A7:R7",
      "A8:R8",
      "A9:R9",
      "A10:R10",
      "A11:R11",
      "A12:R12",
      "A13:R13",
      "A14:R14",
      "A15:R15",
      "A16:R16",
      "A17:R17",
      "A18:R18",
      "A19:R19",
      "A20:R20",
    ]);

    excelExport.prepeareCellData("A1", "City Facilities");
    excelExport.prepeareCellData(
      "A6",
      `City ID: ${cityDetails.city_id}`,
    );
    excelExport.prepeareCellData(
      "A7",
      `Region: ${cityDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A8",
      `City:  ${cityDetails.city_name}`,
    );
    excelExport.prepeareCellData("A9", `State:`);
    excelExport.prepeareCellData(
      "A10",
      `Total Facilities: ${cityDetails.total_facilities}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Devices: ${cityDetails.total_device}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total Active Devices: ${cityDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total InActive Devices: ${cityDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Categories: ${cityDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Sub Categories: ${cityDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Total Variants: ${cityDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Created On: ${cityDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A18",
      `Last Updated At: ${cityDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A19", ``);
    excelExport.prepeareCellData(
      "A20",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns = "A B C D E F G H I J K L M N O P Q R";

    excelExport.addFixedStyledHeaderRow(
      headers,
      22,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportCityDevice = asyncHandler(
  async (req: Request, res: Response) => {
    const { cityId } = req.params;

    const cityDevice = await getAllExportCityDeviceService(
      cityId,
    );

    if (!cityDevice) {
      throw new Error("City Devices not found");
    }

    const cityDetails = await getCityDetailsService(cityId);
    if (cityDetails == null) {
      throw new Error("City Details not found");
    }

    const fields = [
      "s_no",
      "device_id",
      "hardware_id",
      "afe_id",
      "sensor_id",
      "mac_id",
      "status_name",
      "mode_name",
      "protocol_name",
      "version",
      "firmware_version",
      "category_name",
      "sub_category_name",
      "variant_name",
      "latitude",
      "longitude",
      "device_tag_name",
      "tagged_at",
      "organization_name",
      "facility_name",
      "created_at",
      "last_updated_at",
      "last_pinged_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Device ID",
      "Hardware ID",
      "AFE ID",
      "Sensor ID",
      "MAC ID",
      "Current Status",
      "Current Mode",
      "Protocol",
      "Version",
      "Firmware Version",
      "Category",
      "Sub Category",
      "Variant",
      "Latitude",
      "Longitude",
      "Tagging status",
      "Tagged on",
      "Organization",
      "Facility",
      "Created on",
      "Last Updated on",
      "Last Pinged At",
      "Comments",
    ];

    const results = cityDevice.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "city_devices",
      "city_devices.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:X5",
      "A6:X6",
      "A7:X7",
      "A8:X8",
      "A9:X9",
      "A10:X10",
      "A11:X11",
      "A12:X12",
      "A13:X13",
      "A14:X14",
      "A15:X15",
      "A16:X16",
      "A17:X17",
      "A18:X18",
      "A19:X19",
      "A20:X20",
    ]);

    excelExport.prepeareCellData("A1", "City Devices");
    excelExport.prepeareCellData(
      "A6",
      `City ID: ${cityDetails.city_id}`,
    );
    excelExport.prepeareCellData(
      "A7",
      `Region: ${cityDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A8",
      `City:  ${cityDetails.city_name}`,
    );
    excelExport.prepeareCellData("A9", `State:`);
    excelExport.prepeareCellData(
      "A10",
      `Total Facilities: ${cityDetails.total_facilities}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Devices: ${cityDetails.total_device}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total Active Devices: ${cityDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A13",
      `Total InActive Devices: ${cityDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Total Categories: ${cityDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Sub Categories: ${cityDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Total Variants: ${cityDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Created On: ${cityDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A18",
      `Last Updated At: ${cityDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A19", ``);
    excelExport.prepeareCellData(
      "A20",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T U V W X";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportFacilityDevice = asyncHandler(
  async (req: Request, res: Response) => {
    const { facilityId } = req.params;

    const facilityDevice =
      await getAllExportFacilityDeviceService(facilityId);

    if (!facilityDevice) {
      throw new Error("Facility Devices not found");
    }

    const facilityDetails = await getFacilityByIdService(
      facilityId,
    );

    if (!facilityDetails) {
      throw new Error("Facility Details not found");
    }

    const fields = [
      "s_no",
      "device_id",
      "hardware_id",
      "afe_id",
      "sensor_id",
      "mac_id",
      "status_name",
      "mode_name",
      "protocol_name",
      "version",
      "firmware_version",
      "category_name",
      "sub_category_name",
      "variant_name",
      "latitude",
      "longitude",
      "tag_name",
      "tagged_at",
      "created_at",
      "last_updated_at",
      "last_pinged_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Device ID",
      "Hardware ID",
      "AFE ID",
      "Sensor ID",
      "MAC ID",
      "Current Status",
      "Current Mode",
      "Protocol",
      "Version",
      "Firmware Version",
      "Category",
      "Sub Category",
      "Variant",
      "Latitude",
      "Longitude",
      "Tagging status",
      "Tagged on",
      "Created on",
      "Last Updated on",
      "Last Pinged At",
      "Comments",
    ];

    const results = facilityDevice.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "facility_devices",
      "facility_devices.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:V5",
      "A6:V6",
      "A7:V7",
      "A8:V8",
      "A9:V9",
      "A10:V10",
      "A11:V11",
      "A12:V12",
      "A13:V13",
      "A14:V14",
      "A15:V15",
      "A16:V16",
      "A17:V17",
      "A18:V18",
      "A19:V19",
    ]);

    excelExport.prepeareCellData("A1", "Facility Devices");
    excelExport.prepeareCellData(
      "A6",
      `Facility ID: ${facilityDetails.facility_id}`,
    );
    excelExport.prepeareCellData(
      "A7",
      `Region: ${facilityDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A8",
      `City: ${facilityDetails.city_name}`,
    );
    excelExport.prepeareCellData(
      "A9",
      `Organization: ${facilityDetails.organization_name}`,
    );
    excelExport.prepeareCellData(
      "A10",
      `Total Devices: ${facilityDetails.total_devices}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Total Active Devices: ${facilityDetails.total_active_devices}`,
    );
    excelExport.prepeareCellData(
      "A12",
      `Total InActive Devices: ${facilityDetails.total_inactive_devices}`,
    );
    excelExport.prepeareCellData("A13", `Total Categories`);
    excelExport.prepeareCellData(
      "A14",
      `Total Sub Categories: ${facilityDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Total Variants ${facilityDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Created On ${facilityDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Last Updated At ${facilityDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A18", "");
    excelExport.prepeareCellData(
      "A19",
      `Report Generated On`,
    );

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T U V";

    excelExport.addFixedStyledHeaderRow(
      headers,
      21,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportLastTenParamStats = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      deviceId,
      paramType,
      lastInterval,
      rangeFrom,
      rangeTo,
    } = req.params;

    if (!(paramType in DeviceParams)) {
      throw new Error("Invalid param type");
    }

    const data = await getLastTenDeviceParamStatsService(
      deviceId,
      paramType as DeviceParams,
      "export",
      lastInterval,
      rangeFrom,
      rangeTo,
    );

    if (!data) {
      throw new Error("Data not found");
    }

    const fields = [
      "device_id",
      "created_at",
      "temperature",
      "sensor_id",
      "afe_id",
    ];

    if (paramType !== DeviceParams.temperature) {
      fields.push(`${paramType}`);
    }

    const json2csvParser = new Parser({
      fields,
    });

    const csv = json2csvParser.parse(data);

    res.header("Content-Type", "text/csv");
    res.attachment("last_ten_device_param.csv");
    res.status(200).send(csv);
  },
);

export const getUserRoles = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getUserRolesService();

    return res
      .status(200)
      .json(new ApiResponse(200, data, "success"));
  },
);

export const getUsers = asyncHandler(
  async (req: Request, res: Response) => {
    const { page = 1, limit = 10, role_id = 0 } = req.query;

    const data = await getAllUsersService({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      role_id: parseInt(role_id as string),
    });
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Users fetched successfully",
        ),
      );
  },
);

export const getDeviceModes = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getDeviceModesService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "device modes data fetched",
        ),
      );
  },
);

export const getUserDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;

    const { userId } = req.params;

    const data = await getAllUserDevicesService({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      userId,
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "Users fetched successfully",
        ),
      );
  },
);

export const getDeviceProtocols = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getDeviceProtocolsService();
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "device protocols data fetched",
        ),
      );
  },
);

export const getUserDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const data = await getUserDetailsService(userId);

    if (data === null) {
      throw new Error("User Details not found");
    }

    data.profile_picture_url = `${config.backendURL}${data.profile_picture_url}`;

    return res
      .status(200)
      .json(
        new ApiResponse(200, data, "user details fetched"),
      );
  },
);

export const exportUsers = asyncHandler(
  async (req: Request, res: Response) => {
    const { roleId = 0 } = req.query;

    const users = await getAllExportUsersService(
      parseInt(roleId as string),
    );

    if (!users) {
      throw new Error("Users not found");
    }

    const fields = [
      "s_no",
      "username",
      "user_id",
      "first_name",
      "last_name",
      "email",
      "profile_picture_url",
      "status_name",
      "role_name",
      "region_name",
      "city_name",
      "org_name",
      "facility_name",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "total_devices",
      "total_active_devices",
      "total_inactive_devices",
      "last_login_at",
      "created_at",
      "last_updated_at",
      "",
    ];

    const headers = [
      "S.No.",
      "Username",
      "User ID",
      "First Name",
      "Last Name",
      "Email",
      "Profile Picture Url",
      "Status",
      "Role",
      "Region",
      "City",
      "Organization",
      "Facility",
      "Total Regions Managed",
      "Total Cities Managed",
      "Total Organization Managed",
      "Total Facilities Managed",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Last Login at",
      "Created on",
      "Last Updated on",
      "Comments",
    ];

    const results = users.map((obj, i) =>
      fields.map((k) => {
        if (k === "profile_picture_url" && obj[k] !== "") {
          return `${config.backendURL}${obj[k]}`;
        }
        return obj[k];
      }),
    );

    const excelExport = new ExcelExportService(
      "users",
      "users.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells(["A1:AA5", "A6:AA6", "A7:AA8"]);

    excelExport.prepeareCellData("A1", "All Users Data");
    excelExport.prepeareCellData("A6", "");
    excelExport.prepeareCellData(
      "A7",
      `Report Generated on: ${getDateForExcelSheet()}`,
    );

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z AA";

    excelExport.addFixedStyledHeaderRow(
      headers,
      10,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportUserDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;

    const userDetails = await getUserDetailsService(userId);
    console.log("userDetails", userDetails);
    if (userDetails === null) {
      throw new Error("User Details not found");
    }

    userDetails.profile_picture_url = `${config.backendURL}${userDetails.profile_picture_url}`;

    const userDevices = await getAllExportUserDeviceService(
      userId,
    );

    if (!userDevices) {
      throw new Error("User devices not found");
    }

    const fields = [
      "s_no",
      "device_id",
      "hardware_id",
      "afe_id",
      "sensor_id",
      "mac_id",
      "status_name",
      "mode_name",
      "protocol_name",
      "version",
      "firmware_version",
      "category_name",
      "sub_cat_name",
      "variant_name",
      "latitude",
      "longitude",
      "tag_status",
      "tag_id",
      "region_name",
      "city_name",
      "org_name",
      "facility_name",
      "created_at",
      "last_updated_at",
      "last_pinged_at",
    ];

    const headers = [
      "S.No.",
      "Device ID",
      "Hardware ID",
      "AFE ID",
      "Sensor ID",
      "MAC ID",
      "Current Status",
      "Current Mode",
      "Protocol",
      "Version",
      "Firmware Version",
      "Category",
      "Sub Category",
      "Variant",
      "Latitude",
      "Longitude",
      "Tagging Status",
      "Tagged On",
      "Region",
      "City",
      "Organization",
      "Facility",
      "Registered On",
      "Last Updated On",
      "Last Pinged at",
    ];

    const results = userDevices.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "user_devices",
      "user_devices.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:Y5",
      "A6:Y6",
      "A7:Y7",
      "A8:Y8",
      "A9:Y9",
      "A10:Y10",
      "A11:Y11",
      "A12:Y12",
      "A13:Y13",
      "A14:Y14",
      "A15:Y15",
      "A16:Y16",
      "A17:Y17",
      "A18:Y18",
      "A19:Y19",
      "A20:Y20",
      "A21:Y21",
      "A22:Y22",
      "A23:Y23",
      "A24:Y24",
      "A25:Y25",
      "A26:Y26",
      "A27:Y27",
      "A28:Y28",
      "A29:Y29",
      "A30:Y30",
      "A31:Y31",
      "A32:Y32",
      "A33:Y33",
      "A34:Y34",
      "A35:Y35",
      "A36:Y36",
      "A37:Y38",
    ]);

    excelExport.prepeareCellData("A1", "All User Devices");
    excelExport.prepeareCellData("A6", ``);
    excelExport.prepeareCellData(
      "A7",
      `Username: ${userDetails.username}`,
    );
    excelExport.prepeareCellData("A8", `UserID: ${userId}`);
    excelExport.prepeareCellData(
      "A9",
      `First Name: ${userDetails.first_name}`,
    );
    excelExport.prepeareCellData(
      "A10",
      `Last Name: ${userDetails.last_name}`,
    );
    excelExport.prepeareCellData(
      "A11",
      `Email: ${userDetails.email}`,
    );
    excelExport.prepeareCellData("A12", ``);
    excelExport.prepeareCellData(
      "A13",
      `Profile Picture URL: ${userDetails.profile_picture_url}`,
    );
    excelExport.prepeareCellData(
      "A14",
      `Status: ${userDetails.status_name}`,
    );
    excelExport.prepeareCellData(
      "A15",
      `Role: ${userDetails.role_name}`,
    );
    excelExport.prepeareCellData(
      "A16",
      `Total Permissions: ${
        userDetails.permissions.split(",").length
      }`,
    );
    excelExport.prepeareCellData(
      "A17",
      `Region: ${userDetails.region_name}`,
    );
    excelExport.prepeareCellData(
      "A18",
      `City: ${userDetails.city_name}`,
    );
    excelExport.prepeareCellData(
      "A19",
      `Org: ${userDetails.organization_name}`,
    );
    excelExport.prepeareCellData(
      "A20",
      `Facility: ${userDetails.facility_name}`,
    );
    excelExport.prepeareCellData(
      "A21",
      `Total Regions Managed:`,
    );
    excelExport.prepeareCellData(
      "A22",
      `Total City Managed:`,
    );
    excelExport.prepeareCellData(
      "A23",
      `Total Organization Managed:`,
    );
    excelExport.prepeareCellData(
      "A24",
      `Total Facility Managed: `,
    );
    excelExport.prepeareCellData(
      "A25",
      `Total Categories: ${userDetails.total_categories}`,
    );
    excelExport.prepeareCellData(
      "A26",
      `Total Sub Categories: ${userDetails.total_sub_categories}`,
    );
    excelExport.prepeareCellData(
      "A27",
      `Total Variants: ${userDetails.total_variants}`,
    );
    excelExport.prepeareCellData(
      "A28",
      `Total Devices: ${userDetails.total_device}`,
    );
    excelExport.prepeareCellData(
      "A29",
      `Active Devices: ${userDetails.total_active_device}`,
    );
    excelExport.prepeareCellData(
      "A30",
      `Inactive Devices: ${userDetails.total_inactive_device}`,
    );
    excelExport.prepeareCellData(
      "A31",
      `Last Login at: ${userDetails.last_login_at}`,
    );
    excelExport.prepeareCellData(
      "A32",
      `Created on: ${userDetails.created_at}`,
    );
    excelExport.prepeareCellData(
      "A33",
      `Last Update on: ${userDetails.last_updated_at}`,
    );
    excelExport.prepeareCellData("A34", ``);
    excelExport.prepeareCellData("A35", ``);
    excelExport.prepeareCellData(
      "A36",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );
    excelExport.prepeareCellData("A37", ``);

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T U V W X Y";

    excelExport.addFixedStyledHeaderRow(
      headers,
      40,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

const prepareGraphData = (
  dataPoints: any,
  paramType: string,
  finalResponse: any,
  alltype?: string,
) => {
  let phDataPoints: GraphPoints[] = [];
  let chlorineDataPoints: GraphPoints[] = [];
  let tdsDataPoints: GraphPoints[] = [];
  let conductivityDataPoints: GraphPoints[] = [];
  let temperatureDataPoints: GraphPoints[] = [];

  dataPoints.forEach((dataPoint: any) => {
    if (["all", "ph"].includes(paramType)) {
      phDataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.ph,
      });
    }
    if (["all", "chlorine"].includes(paramType)) {
      chlorineDataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.chlorine,
      });
    }

    if (["all", "tds"].includes(paramType)) {
      tdsDataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.tds,
      });
    }
    if (["all", "conductivity"].includes(paramType)) {
      conductivityDataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.conductivity,
      });
    }

    if (["all", "temperature"].includes(paramType)) {
      temperatureDataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.temperature,
      });
    }
  });

  if (alltype != "all") {
    if (alltype === "ph") {
      finalResponse.push({
        name: "ph",
        data: phDataPoints,
      });
    }
    if (alltype === "chlorine") {
      finalResponse.push({
        name: "chlorine",
        data: chlorineDataPoints,
      });
    }
    if (alltype === "tds") {
      finalResponse.push({
        name: "tds",
        data: tdsDataPoints,
      });
    }
    if (alltype === "conductivity") {
      finalResponse.push({
        name: "conductivity",
        data: conductivityDataPoints,
      });
    }
    if (alltype === "temperature") {
      finalResponse.push({
        name: "temperature",
        data: temperatureDataPoints,
      });
    }
  } else {
    if (["all", "ph"].includes(paramType)) {
      finalResponse.push({
        name: "ph",
        data: phDataPoints,
      });
    }

    if (["all", "chlorine"].includes(paramType)) {
      finalResponse.push({
        name: "chlorine",
        data: chlorineDataPoints,
      });
    }

    if (["all", "tds"].includes(paramType)) {
      finalResponse.push({
        name: "tds",
        data: tdsDataPoints,
      });
    }

    if (["all", "conductivity"].includes(paramType)) {
      finalResponse.push({
        name: "conductivity",
        data: conductivityDataPoints,
      });
    }

    if (["all", "temperature"].includes(paramType)) {
      finalResponse.push({
        name: "temperature",
        data: temperatureDataPoints,
      });
    }
  }
};

export const getDeviceGraphData = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    if (!deviceId) {
      throw new Error("Device ID not found");
    }

    const {
      lastInterval,
      rangeFrom,
      rangeTo,
      paramType = "all",
      alltype,
    } = req.query;

    const allowedParams = [
      ...Object.values(DeviceParams),
      "all",
    ];

    if (
      typeof paramType !== "string" ||
      !allowedParams.includes(paramType)
    ) {
      throw new Error("Invalid param type");
    }

    const dataPoints = (await getDeviceGraphDataService({
      deviceId,
      lastInterval: parseInt(lastInterval as string),
      rangeFrom,
      rangeTo,
      paramType,
      alltype: alltype as string,
    })) as { graphData: any[]; graphMinMaxAvg: any };

    if (!dataPoints) {
      throw new Error("Data not found");
    }

    let finalResponse: GraphResponse[] = [];

    if (dataPoints) {
      prepareGraphData(
        dataPoints.graphData,
        paramType,
        finalResponse,
        alltype as string,
      );
    }

    const minmaxdata = dataPoints.graphMinMaxAvg;

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          finalResponse,
          minmaxdata,
        },
        "device graph data fetched",
      ),
    );
  },
);

export const getDeviceCountPerMonthDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { year, variantId } = req.params;

    const deviceCounts =
      await getDeviceCountPerMonthService(
        parseInt(year as string),
        variantId,
      );

    return res
      .status(200)
      .json(
        new ApiResponse(200, deviceCounts, "Data fetched"),
      );
  },
);

export const registerSingleUser = asyncHandler(
  async (req: Request, res: Response) => {
    const region = await registerUserService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          region,
          "User registered successfully",
        ),
      );
  },
);

export const setPassword = asyncHandler(
  async (req: Request, res: Response) => {
    await setPasswordService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(200, {}, "User password updated"),
      );
  },
);

export const updateUser = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    req.body.user_id = userId;
    await updateUserService(req.body);
    return res
      .status(200)
      .json(
        new ApiResponse(201, {}, "User details updated"),
      );
  },
);

export const updateUserPermissions = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    req.body.user_id = userId;
    await updateUserPermissionsService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(
          200,
          {},
          "User permissions updated",
        ),
      );
  },
);

export const getUserPermissions = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;

    let userPermissions: any =
      await getUserPermissionsService(userId);

    if (
      userPermissions.permissions != "" &&
      userPermissions.permissions !== null
    ) {
      userPermissions =
        userPermissions.permissions.split(",");
    } else {
      userPermissions = [];
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          userPermissions,
          "User permissions",
        ),
      );
  },
);

export const getPermissions = asyncHandler(
  async (req: Request, res: Response) => {
    const permissions = await getPermissionsService();
    return res
      .status(201)
      .json(
        new ApiResponse(200, permissions, "permissions"),
      );
  },
);

export const updateUserDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    req.body.user_id = userId;

    await updateUserDevicesService(req.body);
    return res
      .status(201)
      .json(
        new ApiResponse(200, {}, "User devices updated"),
      );
  },
);

export const inviteUsers = asyncHandler(
  async (req: Request, res: Response) => {
    await inviteUserService(req.body);
    return res
      .status(200)
      .json(
        new ApiResponse(
          201,
          {},
          "Users invited successfully",
        ),
      );
  },
);

export const registerInvitedUsers = asyncHandler(
  async (req: Request, res: Response) => {
    const region = await registerInvitedUserService(
      req.body,
    );
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          region,
          "User registered successfully",
        ),
      );
  },
);
export const exportCities = asyncHandler(
  async (req: Request, res: Response) => {
    const cities = await getAllExportCitiesService();

    if (!cities) {
      throw new Error("Cities not found");
    }

    const fields = [
      "s_no",
      "city_name",
      "city_id",
      "region_name",
      "total_organization",
      "total_facility",
      "total_devices",
      "total_active_devices",
      "total_inactive_devices",
      "total_categories",
      "total_sub_categories",
      "total_variants",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "City Name",
      "City ID",
      "Region",
      "Total Organization",
      "Total Facilities",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Created On",
      "Last Update On",
      "Comments",
    ];

    const results = cities.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("cities");

    worksheet.mergeCells("A1:O5");
    worksheet.mergeCells("A6:O6");

    const cellA1 = worksheet.getCell(`A1`);
    cellA1.font = { bold: true };

    cellA1.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA1.value = "All Cities Data";

    const cellA6 = worksheet.getCell(`A6`);
    cellA6.font = { bold: true };

    cellA6.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA6.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA6.value = `Report generated on : ${getDateForExcelSheet()}`;

    worksheet.addRow([]);

    const columns = "A B C D E F G H I J K L M N O";

    columns.split(" ").forEach((el, i) => {
      const selectedCell = worksheet.getCell(`${el}8`);
      selectedCell.value = headers[i];
      selectedCell.font = { bold: true };
      selectedCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC000" },
      };
    });

    results.forEach((result) => {
      worksheet.addRow(result);
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=cities.xlsx",
    );
    await workbook.xlsx.write(res);
    res.end();
  },
);

export const exportDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const devices = await getAllExportDevicesService();

    if (!devices) {
      throw new Error("Devices not found");
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Devices");

    const fields = [
      "s_no",
      "device_id",
      "hardware_id",
      "afe_id",
      "sensor_id",
      "mac_id",
      "status_name",
      "mode_name",
      "protocol_name",
      "version",
      "firmware_version",
      "category_name",
      "sub_category_name",
      "variant_name",
      "latitude",
      "longitude",
      "device_tag_name",
      "tagged_at",
      "region_name",
      "city_name",
      "organization_name",
      "facility_name",
      "created_at",
      "last_updated_at",
      "last_pinged_at",
    ];

    const headers = [
      "S.No.",
      "Device ID",
      "Hardware ID",
      "AFE ID",
      "Sensor ID",
      "MAC ID",
      "Current Status",
      "Current Mode",
      "Protocol",
      "Version",
      "Firmware Version",
      "Category",
      "Sub Category",
      "Variant",
      "Latitude",
      "Longitude",
      "Tagging Status",
      "Tagged On",
      "Region",
      "City",
      "Organization",
      "Facility",
      "Registered On",
      "Last Updated On",
      "Last Pinged at",
    ];

    const results = devices.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    worksheet.mergeCells("A1:Y2");
    worksheet.mergeCells("A3:Y6");

    const cellA1 = worksheet.getCell(`A1`);
    cellA1.font = { bold: true };

    cellA1.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA1.value = "All Devices Data";

    const cellA3 = worksheet.getCell(`A3`);
    cellA3.font = { bold: true };

    cellA3.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cellA3.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    cellA3.value = `Report Generated On: ${getDateForExcelSheet()}`;

    worksheet.getCell(`A3`).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };

    worksheet.addRow([]);

    const columns =
      "A B C D E F G H I J K L M N O P Q R S T U V X Y";

    columns.split(" ").forEach((el, i) => {
      const selectedCell = worksheet.getCell(`${el}8`);
      selectedCell.value = headers[i];
      selectedCell.font = { bold: true };
      selectedCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC000" },
      };
    });

    results.forEach((result) => {
      worksheet.addRow(result);
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=devices.xlsx",
    );
    await workbook.xlsx.write(res);
    res.end();
  },
);

export const verifyOTP = asyncHandler(
  async (req: Request, res: Response) => {
    const isValidUser = await verifyOTPUserService(
      req.body,
    );

    if (!isValidUser) {
      throw new ApiError(400, `Invalid details`);
    } else {
      const token = generateToken({ id: isValidUser });

      const isProduction =
        config.environment === "production";

      res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000, // 1 day
      });

      // Send response (already formatted via ApiResponse)

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { token },
            "Login successful",
          ),
        );
    }
  },
);

export const uploadProfilePicture = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new ApiError(
        400,
        "Profile picture is required",
      );
    }

    const { userId } = req.params;
    const filePath = `/uploads/${req.file.filename}`;

    await updateUserProfilePictureService({
      filePath,
      userId,
    });

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          `${config.backendURL}${filePath}`,
          "profile picture uploaded",
        ),
      );
  },
);

export const exportCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const categories = await getExportCategoriesService();

    if (!categories) {
      throw new Error("Categories not found");
    }

    const fields = [
      "s_no",
      "name",
      "id",
      "total_sub_category",
      "total_variants",
      "total_device",
      "total_inactive_device",
      "total_active_device",
      "total_regions",
      "total_cities",
      "total_orgs",
      "total_facility",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Category Name",
      "Category ID",
      "Total Sub Categories",
      "Total Variants",
      "Total Devices",
      "Inactive Devices",
      "Active Devices",
      "Total Regions",
      "Total Cities",
      "Total Organizations",
      "Total Facilities",
      "Created on",
      "Last Updated on",
      "Comments",
    ];

    const results = categories.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "categories",
      "categories.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells(["A1:O5", "A6:O6", "A7:O8"]);

    excelExport.prepeareCellData(
      "A1",
      "All categories Data",
    );

    excelExport.prepeareCellData(
      "A6",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    excelExport.prepeareCellData("A7", "");

    const columns = "A B C D E F G H I J K L M N O";

    excelExport.addFixedStyledHeaderRow(
      headers,
      10,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportSubCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const subCategories =
      await getExportSubCategoriesService();

    if (!subCategories) {
      throw new Error("Sub Categories not found");
    }

    const fields = [
      "s_no",
      "name",
      "id",
      "category_name",
      "total_variant",
      "total_devices",
      "total_active_devices",
      "total_inactive_devices",
      "total_regions",
      "total_cities",
      "total_orgs",
      "total_facilities",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Sub Category Name",
      "Sub Category ID",
      "Category",
      "Total Variants",
      "Total Devices",
      "Inactive Devices",
      "Active Devices",
      "Total Regions",
      "Total Cities",
      "Total Organizations",
      "Total Facilities",
      "Created on",
      "Last Updated on",
      "Comments",
    ];

    const results = subCategories.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "sub_categories",
      "sub_categories.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells(["A1:O5", "A6:O6", "A7:O8"]);

    excelExport.prepeareCellData(
      "A1",
      "All Sub Categories Data",
    );

    excelExport.prepeareCellData(
      "A6",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    excelExport.prepeareCellData("A7", "");

    const columns = "A B C D E F G H I J K L M N O";

    excelExport.addFixedStyledHeaderRow(
      headers,
      10,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const exportVariants = asyncHandler(
  async (req: Request, res: Response) => {
    const variants = await getExportVariantsService();

    if (!variants) {
      throw new Error("Variants not found");
    }

    const fields = [
      "s_no",
      "name",
      "id",
      "category_name",
      "subcategory_name",
      "total_devices",
      "total_inactive_devices",
      "total_active_devices",
      "total_regions",
      "total_cities",
      "total_orgs",
      "total_facilities",
      "created_at",
      "last_updated_at",
      "comments",
    ];

    const headers = [
      "S.No.",
      "Variant Name",
      "Variant ID",
      "Category",
      "Sub Category",
      "Total Devices",
      "Inactive Devices",
      "Active Devices",
      "Total Regions",
      "Total Cities",
      "Total Organizations",
      "Total Facilities",
      "Created on",
      "Last Updated on",
      "Comments",
    ];

    const results = variants.map((obj, i) =>
      fields.map((k) => obj[k]),
    );

    const excelExport = new ExcelExportService(
      "variants",
      "variants.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells(["A1:O5", "A6:O6", "A7:O8"]);

    excelExport.prepeareCellData("A1", "All Variants Data");

    excelExport.prepeareCellData(
      "A6",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    excelExport.prepeareCellData("A7", "");

    const columns = "A B C D E F G H I J K L M N O";

    excelExport.addFixedStyledHeaderRow(
      headers,
      10,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const updateRegion = asyncHandler(
  async (req: Request, res: Response) => {
    const { regionId } = req.params;
    const regionData = req.body;

    // await updateRegionModel(regionId, regionData);
    try {
      await updateRegionModel(regionId, regionData);

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            {},
            "Region updated successfully",
          ),
        );
    } catch (error: any) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            {},
            error.message || "Failed to update region",
          ),
        );
    }
  },
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    const categoryData = req.body;

    await updateCategoryModel(categoryId, categoryData);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Category updated successfully",
        ),
      );
  },
);

export const updateSubCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { subCategoryId } = req.params;
    const subCategoryData = req.body;

    await updateSubCategoryModel(
      subCategoryId,
      subCategoryData,
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Sub Category updated successfully",
        ),
      );
  },
);

export const updateVariant = asyncHandler(
  async (req: Request, res: Response) => {
    const { variantId } = req.params;
    const variantData = req.body;

    try {
      await updateVariantModel(variantId, variantData);

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            {},
            "Variant updated successfully",
          ),
        );
    } catch (error: any) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            {},
            error.message || "Failed to update variant",
          ),
        );
    }

    // await updateVariantModel(variantId, variantData);

    // return res
    //   .status(200)
    //   .json(
    //     new ApiResponse(
    //       200,
    //       {},
    //       "Variant updated successfully",
    //     ),
    //   );
  },
);

export const updateCity = asyncHandler(
  async (req: Request, res: Response) => {
    const { cityId } = req.params;
    const cityData = req.body;

    try {
      await updateCityModel(cityId, cityData);

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            {},
            "City updated successfully",
          ),
        );
    } catch (err: any) {
      if (err.message.includes("already exists")) {
        return res
          .status(400)
          .json(
            new ApiResponse(
              400,
              {},
              "City with this name already exists",
            ),
          );
      }
      throw err;
    }
  },
);

/* export const updateDevice = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    const deviceData = req.body;

    await updateDeviceModel(deviceId, deviceData);

    await deleteOrganizationDeviceByDeviceIDModel(deviceId);

    await storeOrganizationDeviceModel(
      deviceId,
      deviceData.organisation_id,
    );

    await deleteCityDeviceByDeviceIDModel(deviceId);

    await storeCityDeviceModel(
      deviceId,
      deviceData.city_id,
    );

    await deleteRegionDeviceByDeviceIDModel(deviceId);

    await storeRegionDeviceModel(
      deviceId,
      deviceData.region_id,
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Device updated successfully",
        ),
      );
  },
); */

/* export const updateFacility = asyncHandler(
  async (req: Request, res: Response) => {
    const { facilityId } = req.params;
    const facilityData = req.body;

    await updateFacilityModel(facilityId, facilityData);

    await deleteCityFacilityModel(facilityId);

    await storeCityFacilityModel(
      facilityData.city_id,
      facilityId,
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Facility updated successfully",
        ),
      );
  },
); */

export const updateFacilityStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { facilityId } = req.params;
    const status_id = req.body;

    await updateFacilityStatusModel(facilityId, status_id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Facility status updated successfully",
        ),
      );
  },
);

/* export const updateOrg = asyncHandler(
  async (req: Request, res: Response) => {
    const { orgId } = req.params;
    const orgData = req.body;

    orgData.organization_id = orgId;

    await updateOrgDetails(orgData);

    await deleteOrganizationRegionByOrgIdModel(orgId);

    await deleteOrganizationCityByOrgIdModel(orgId);

    await insertOrganizationRegionByOrgIdModel(
      orgData.organization_id,
      orgData.region_id,
    );

    await insertOrganizationCityByOrgIdModel(
      orgData.organization_id,
      orgData.city_id,
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Organization updated successfully",
        ),
      );
  },
); */

/* export const updateOrgStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { orgId } = req.params;
    const status_id = req.body;

    await updateOrgStatusModel(orgId, status_id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Organization status updated successfully",
        ),
      );
  },
); */

export const exportHydroDashboard = asyncHandler(
  async (req: Request, res: Response) => {
    const hydroDashboardStats = await hyDroDashboardStats();

    const headers = [
      "S.No.",
      "Total Devices",
      "Active Devices",
      "Inactive Devices",
      "Total Categories",
      "Total Sub Categories",
      "Total Variants",
      "Total Regions",
      "Total Facilities",
      "Total Super Admins",
      "Super Admin Managed Device Count",
      "Total Admins",
      "Admin Managed Device Count",
      "Total Technicians",
      "Technician Managed Device Counts",
      "Total Analysts",
      "Analyst Managed Device Count",
    ];

    const results = [
      ["1", ...Object.values(hydroDashboardStats)],
    ];

    const excelExport = new ExcelExportService(
      "hydro_dashboard",
      "hydro_dashboard.xlsx",
    );

    // Merge ranges (pass the array of merge ranges)
    excelExport.mergeCells([
      "A1:Q1",
      "A2:Q2",
      "A3:Q3",
      "A4:Q4",
    ]);

    excelExport.prepeareCellData(
      "A1",
      "Hydroscope Dashboard Data",
    );

    excelExport.prepeareCellData("A2", "");

    excelExport.prepeareCellData(
      "A3",
      `Report Generated On: ${getDateForExcelSheet()}`,
    );

    excelExport.prepeareCellData("A4", "");

    const columns = "A B C D E F G H I J K L M N O P Q";

    excelExport.addFixedStyledHeaderRow(
      headers,
      5,
      columns.split(" "),
    );

    excelExport.addDataRows(results);

    await excelExport.sendExcel(res);
  },
);

export const statusupdate = asyncHandler(
  async (req: Request, res: Response) => {
    const entity_id = (req.query.entity_id as string) || "";
    const entity_name = req.query.entity_name
      ? String(req.query.entity_name)
      : null;
    const entity_status = req.query.entity_status
      ? String(req.query.entity_status)
      : null;

    await statusUpdateService({
      entity_id,
      entity_name,
      entity_status,
    });
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "status update successfully",
        ),
      );
  },
);

export const getdashboardmaps = asyncHandler(
  async (req: Request, res: Response) => {
    const role_id = (req.query.role_id as string) || "";
    const user_id = req.query.user_id
      ? String(req.query.user_id)
      : null;

    if (!role_id) throw new Error("role ID is required");
    if (!user_id) throw new Error("user ID is required");

    const data = await getdashboardmapsService(
      role_id,
      user_id,
    );

    if (!data) throw new Error("Device not found");

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          data,
          "status update successfully",
        ),
      );
  },
);
