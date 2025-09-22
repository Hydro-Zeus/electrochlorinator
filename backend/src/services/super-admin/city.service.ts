// src/services/super-admin/city.service.ts
import {
  createCityModel,
  findCityByNameAndRegion,
  getAllCitiesModel,
  // Import interfaces from model for consistency
  City,
  CitiesListResult,
  CityDetails,
  getCityDetailsMode,
  CityOrganizationListResult,
  getAllCityOrganizationModel,
  CityWithfacilities,
  PaginationOptions,
  getAllCityFacilitiesModel,
  getAllCityDevicesModel,
  CityWithDevices,
  getAllExportCityOrganizationModel,
  getAllExportCityFacilityModel,
  getAllExportCityDeviceModel,
  getAllExportCitiesModel,
} from "../../models/city.model.js";
import { ApiError } from "../../utils/ApiError.js";

// --- Interfaces for Service Parameters ---

interface CreateCityServiceParams {
  name: string;
  region_id: string;
}

interface GetAllCitiesServiceParams {
  page: number;
  perPage: number;
  regionId?: string; // Add regionId
}

interface GetAllCityorganizationServiceParams {
  page: number;
  limit: number;
  cityId?: string;
}

// --- Service Functions ---

export const createCityService = async (
  data: CreateCityServiceParams,
): Promise<City> => {
  const { name, region_id } = data;
  if (!name || !region_id) {
    throw new ApiError(
      400,
      "City name and Region ID are required",
    );
  }

  const existingCity = await findCityByNameAndRegion(name, region_id);
  if (existingCity) {
    throw new ApiError(400, "City already exists in this region");
  }

  const city = await createCityModel(name, region_id);
  return city;
};

export const getAllCitiesService = async ({
  page,
  perPage,
  regionId,
}: GetAllCitiesServiceParams): Promise<CitiesListResult> => {
  // --- The Fix: Explicitly type `modelParams` ---
  // By defining the type of modelParams here, TypeScript will enforce that regionId
  // is compatible with the model's expected type (string | undefined).
  const modelParams: {
    page: number;
    perPage: number;
    regionId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    regionId: regionId, // TypeScript will now check if this 'regionId' is compatible with `string | undefined`
  };
  // --- End Fix ---

  return await getAllCitiesModel(modelParams);
};

export const getCityDetailsService = async (
  cityId: string,
): Promise<CityDetails | null> => {
  return await getCityDetailsMode(cityId);
};

export const getAllCityOrganizationService = async ({
  page,
  limit,
  cityId,
}: GetAllCityorganizationServiceParams): Promise<CityOrganizationListResult> => {
  // Map 'limit' from service to 'perPage' for the model for consistency
  return await getAllCityOrganizationModel({
    page,
    perPage: limit,
    cityId,
  });
};

export const getAllCityFacilitiesService = async ({
  page,
  perPage,
  cityId,
}: PaginationOptions & {
  cityId?: string;
}): Promise<CityWithfacilities> => {
  const modelParams: {
    page: number;
    perPage: number;
    cityId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    cityId: cityId,
  };

  return await getAllCityFacilitiesModel(modelParams);
};

export const getAllCityDevicesService = async ({
  page,
  perPage,
  cityId,
}: PaginationOptions & {
  cityId?: string;
}): Promise<CityWithDevices> => {
  const modelParams: {
    page: number;
    perPage: number;
    cityId?: string;
  } = {
    page: page || 1,
    perPage: perPage || 10,
    cityId: cityId,
  };

  return await getAllCityDevicesModel(modelParams);
};

export const getAllExportCityOrganizationService = async (
  cityId: string,
) => {
  return await getAllExportCityOrganizationModel(cityId);
};

export const getAllExportCityFacilityService = async (
  cityId: string,
) => {
  return await getAllExportCityFacilityModel(cityId);
};

export const getAllExportCityDeviceService = async (
  cityId: string,
) => {
  return await getAllExportCityDeviceModel(cityId);
};

export const getAllExportCitiesService = async () => {
  return await getAllExportCitiesModel();
};
