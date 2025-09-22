// src/services/super-admin/regions.service.ts
import {
  createRegionModel,
  getAllExportRegionCitiesModel,
  getAllExportRegionDeviceModel,
  getAllExportRegionFacilityModel,
  getAllExportRegionOrganizationModel,
  getAllExportRegionsModel,
  getAllRegionCitiesModel,
  getAllRegionDevicesModel,
  getAllRegionFacilitiesModel,
  getAllRegionOrganizationModel,
  getAllRegionsModel,
  getRegionDetailsModel,
  getRegionOrganizationModel,
  // Import interfaces from model for type consistency
  Region,
  RegionDetails,
  RegionOrganizations,
  RegionsListResult,
  RegionWithCity,
  RegionWithDevices,
  RegionWithFacilities,
  RegionWithOrganization,
  getRegionByName
} from "../../models/region.model.js";
import { ApiError } from "../../utils/ApiError.js";

// --- Interfaces for Service Parameters ---

interface CreateRegionServiceParams {
  name: string;
  comment?: string | null;
}

interface GetAllRegionsServiceParams {
  page?: number;
  limit?: number; // Keeping 'limit' here as per your original service, will map to 'perPage' in model
}

interface GetAllRegionCitiesServiceParams {
  page: number;
  perPage: number;
  regionId?: string; // Add regionId
}

// --- Service Functions ---

export const createRegionService = async (
  data: CreateRegionServiceParams,
): Promise<Region> => {
  const { name, comment } = data;
  if (!name) {
    throw new ApiError(400, "Region name is required");
  }

  const existingRegion = await getRegionByName(name); // implement this in model
  if (existingRegion) {
    throw new ApiError(409, "Region already exists"); // 409 Conflict
  }

  const region = await createRegionModel(name, comment);
  return region;
};

export const getAllRegionsService = async ({
  page,
  limit,
}: GetAllRegionsServiceParams): Promise<RegionsListResult> => {
  // Map 'limit' from service to 'perPage' for the model for consistency
  return await getAllRegionsModel({ page, perPage: limit });
};

export const getRegionDetails = async (
  regionId: string,
): Promise<RegionDetails | null> => {
  return await getRegionDetailsModel(regionId);
};

export const getRegionOrganizations = async (
  regionId: string,
): Promise<RegionOrganizations[] | null> => {
  return await getRegionOrganizationModel(regionId);
};

export const getAllRegionCitiesService = async ({
  page,
  perPage,
  regionId,
}: GetAllRegionCitiesServiceParams): Promise<RegionWithCity> => {
  const modelParams: {
    page: number;
    perPage: number;
    regionId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    regionId: regionId,
  };

  return await getAllRegionCitiesModel(modelParams);
};

export const getAllRegionFacilitiesService = async ({
  page,
  perPage,
  regionId,
}: GetAllRegionCitiesServiceParams): Promise<RegionWithFacilities> => {
  const modelParams: {
    page: number;
    perPage: number;
    regionId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    regionId: regionId,
  };

  return await getAllRegionFacilitiesModel(modelParams);
};

export const getAllRegionDevicesService = async ({
  page,
  perPage,
  regionId,
}: GetAllRegionCitiesServiceParams): Promise<RegionWithDevices> => {
  const modelParams: {
    page: number;
    perPage: number;
    regionId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    regionId: regionId,
  };

  return await getAllRegionDevicesModel(modelParams);
};

export const getAllRegionOrganizatioService = async ({
  page,
  perPage,
  regionId,
}: GetAllRegionCitiesServiceParams): Promise<RegionWithOrganization> => {
  const modelParams: {
    page: number;
    perPage: number;
    regionId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    regionId: regionId,
  };

  return await getAllRegionOrganizationModel(modelParams);
};

export const getAllExportRegionsService = async () => {
  return await getAllExportRegionsModel();
};

export const getAllExportRegionOrganizationService = async (
  regionId: string,
) => {
  return await getAllExportRegionOrganizationModel(
    regionId,
  );
};

export const getAllExportRegionCitiesService = async (
  regionId: string,
) => {
  return await getAllExportRegionCitiesModel(regionId);
};

export const getAllExportRegionFacilityService = async (
  regionId: string,
) => {
  return await getAllExportRegionFacilityModel(regionId);
};

export const getAllExportRegionDeviceService = async (
  regionId: string,
) => {
  return await getAllExportRegionDeviceModel(regionId);
};
