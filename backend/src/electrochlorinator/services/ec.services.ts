import {
  DeviceDetails,
  DeviceFullInfo,
  DevicesListResult,
  getDeviceDetailsModel,
  getDeviceGraphDataModel,
  getDeviceLastTenRawDataModel,
  GetDeviceLastTenRawDataParams,
  getDeviceLatestDataModel,
} from "../../models/device.model";
import {
  ECDeviceDetails,
  ECDeviceMetricRecord,
  ECPaginatedResult,
  getAllECDevicesModel,
  getECDeviceDetailsModel,
  getECDeviceGraphDataModel,
  getECDeviceInfoModel,
  getECDeviceLastTenDataModel,
  GetECDeviceLastTenDataParams,
  getECDeviceLatestDataModel,
} from "../models/ec.models";

interface GetAllDevicesServiceParams {
  page?: number;
  perPage?: number;
  tagged?: boolean;
  search?: string;
  variant_id?: string | null;
  status?: string | null;
  categroie_id?: string | null;
  role_id?: string | null;
}

// Get all the electrochlorinator devices
export const getAllECDevicesService = async ({
  page,
  perPage,
  tagged,
  search,
  variant_id,
  status,
  categroie_id,
  role_id,
}: GetAllDevicesServiceParams): Promise<DevicesListResult & { last_updated_on: Date | null }> => {
  return await getAllECDevicesModel({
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

// Get electrochlorinator device by ID
export const getECDeviceInfoService = async (
  deviceId: string,
): Promise<ECDeviceDetails | null> => {
  return await getECDeviceInfoModel(deviceId);
};

// Get the latest device data on cards by ID
export const getLatestECDeviceDataService = async (
  deviceId: string,
): Promise<ECDeviceMetricRecord | null> => {
  return await getECDeviceLatestDataModel(deviceId);
};

// Get electrochlorinator device graph data
export const getECDeviceGraphDataService = async ({
  deviceId,
  lastInterval,
  rangeFrom,
  rangeTo,
  paramType,
  alltype,
}: {
  deviceId: string;
  lastInterval: number | null; // FIXED: Changed from number to number | null
  rangeFrom: string | null;    // FIXED: Changed from any to string | null
  rangeTo: string | null;      // FIXED: Changed from any to string | null
  paramType: "all" | "v_cell" | "i_cell" | "v_pump" | "i_pump" | "upv"; // FIXED: Added proper types
  alltype?: "all" | "v_cell" | "i_cell" | "v_pump" | "i_pump" | "upv";  // FIXED: Added proper types
}) => {
  return await getECDeviceGraphDataModel(
    deviceId,
    lastInterval,
    rangeFrom,
    rangeTo,
    paramType,
    alltype,
  );
};

// Get electrochlorinator device details
export const getECDeviceDetails = async (
  deviceId: string,
): Promise<ECDeviceDetails | null> => {
  return await getECDeviceDetailsModel(deviceId);
};

// Get latest 10 reading of electrochlorinator device
export const getECDeviceLastTenDataService = async (
  params: GetECDeviceLastTenDataParams,
): Promise<ECPaginatedResult<ECDeviceMetricRecord>> => {
  const result = await getECDeviceLastTenDataModel(params);
  return result;
};
