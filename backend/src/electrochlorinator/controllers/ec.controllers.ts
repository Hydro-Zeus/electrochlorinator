import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiResponse } from "../../utils/ApiResponse";
import {
  getAllECDevicesService,
  getECDeviceDetails,
  getECDeviceGraphDataService,
  getECDeviceInfoService,
  getECDeviceLastTenDataService,
  getLatestECDeviceDataService,
} from "../services/ec.services";
import {
  DeviceParams,
  DeviceRawMetricRecord,
  GraphResponse,
  PaginatedResult,
} from "../../models/device.model";
import {
  ECDeviceMetricRecord,
  ECDeviceParams,
  ECGraphPoints,
  ECGraphResponse,
  ECPaginatedResult,
} from "../models/ec.models";
import {
  getDeviceDetails,
  getDeviceGraphDataService,
  getDeviceLastTenRawDataService,
} from "../../services/super-admin/device.service";

// Define the specific types for clarity
type ECParamType = "all" | "v_cell" | "i_cell" | "v_pump" | "i_pump" | "upv";

// Get all the electrochlorinator devices
export const getAllECDevices = asyncHandler(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const perPage = parseInt(req.query.perPage as string) || 10;
    const tagged = (req.query.tagged as string) === "false" ? false : true;
    const search = (req.query.search as string) || "";
    const variant_id = req.query.variant_id ? String(req.query.variant_id) : null;
    const status = req.query.status ? String(req.query.status) : null;
    const categroie_id = req.query.categroie_id ? String(req.query.categroie_id) : null;
    const role_id = req.query.role_id ? String(req.query.role_id) : null;

    const { last_updated_on, devices, pagination } = await getAllECDevicesService({
      page,
      perPage,
      tagged,
      search,
      variant_id,
      status,
      categroie_id,
      role_id,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        { last_updated_on, devices, pagination },
        "Devices fetched successfully",
      ),
    );
  },
);

// Get electrochlorinator device by ID
export const getECDeviceInfo = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    if (!deviceId) throw new Error("Device ID is required");

    const device = await getECDeviceInfoService(deviceId);
    if (!device) throw new Error("Device not found");

    return res.status(200).json(
      new ApiResponse(200, device, "Device information fetched"),
    );
  },
);

// Get the latest device data on cards
export const getLatestECDeviceData = asyncHandler(
  async (req: Request, res: Response) => {
    const { deviceId } = req.params;
    if (!deviceId) throw new Error("Device ID is required");

    const data = await getLatestECDeviceDataService(deviceId);

    return res.status(200).json(
      new ApiResponse(200, data, "Latest device data fetched"),
    );
  },
);

// Prepare EC Graph data
const prepareECGraphData = (
  dataPoints: any,
  paramType: string,
  finalResponse: any,
  alltype?: string,
) => {
  let v_cell_DataPoints: ECGraphPoints[] = [];
  let i_cell_DataPoints: ECGraphPoints[] = [];
  let v_pump_DataPoints: ECGraphPoints[] = [];
  let i_pump_DataPoints: ECGraphPoints[] = [];
  let upv_DataPoints: ECGraphPoints[] = [];

  dataPoints.forEach((dataPoint: any) => {
    if (["all", "v_cell"].includes(paramType)) {
      v_cell_DataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.v_cell,
      });
    }
    if (["all", "i_cell"].includes(paramType)) {
      i_cell_DataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.i_cell,
      });
    }
    if (["all", "v_pump"].includes(paramType)) {
      v_pump_DataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.v_pump,
      });
    }
    if (["all", "i_pump"].includes(paramType)) {
      i_pump_DataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.i_pump,
      });
    }
    if (["all", "upv"].includes(paramType)) {
      upv_DataPoints.push({
        x: dataPoint.date_time_bucket,
        y: dataPoint.upv,
      });
    }
  });

  if (alltype && alltype !== "all") {
    if (alltype === "v_cell") {
      finalResponse.push({ name: "v_cell", data: v_cell_DataPoints });
    }
    if (alltype === "i_cell") {
      finalResponse.push({ name: "i_cell", data: i_cell_DataPoints });
    }
    if (alltype === "v_pump") {
      finalResponse.push({ name: "v_pump", data: v_pump_DataPoints });
    }
    if (alltype === "i_pump") {
      finalResponse.push({ name: "i_pump", data: i_pump_DataPoints });
    }
    if (alltype === "upv") {
      finalResponse.push({ name: "upv", data: upv_DataPoints });
    }
  } else {
    if (["all", "v_cell"].includes(paramType)) {
      finalResponse.push({ name: "v_cell", data: v_cell_DataPoints });
    }
    if (["all", "i_cell"].includes(paramType)) {
      finalResponse.push({ name: "i_cell", data: i_cell_DataPoints });
    }
    if (["all", "v_pump"].includes(paramType)) {
      finalResponse.push({ name: "v_pump", data: v_pump_DataPoints });
    }
    if (["all", "i_pump"].includes(paramType)) {
      finalResponse.push({ name: "i_pump", data: i_pump_DataPoints });
    }
    if (["all", "upv"].includes(paramType)) {
      finalResponse.push({ name: "upv", data: upv_DataPoints });
    }
  }
};

// Get EC device graph data
export const getECDeviceGraphData = asyncHandler(
  async (req: Request, res: Response) => {
    console.log("\n--- [CONTROLLER DEBUG] API HIT ---");

    const { deviceId } = req.params;
    if (!deviceId) {
      throw new Error("Device ID not found");
    }

    const {
      lastInterval: lastIntervalStr,
      rangeFrom,
      rangeTo,
      paramType = "all",
      alltype,
    } = req.query;

    const lastInterval = lastIntervalStr ? parseInt(lastIntervalStr as string, 10) : null;

    if (lastIntervalStr && isNaN(lastInterval!)) {
      throw new Error("Invalid 'lastInterval' parameter. Must be a valid number.");
    }

    console.log("[CONTROLLER DEBUG] Incoming PARAMS:", { deviceId, lastIntervalStr, rangeFrom, rangeTo, paramType, alltype });
    console.log("[CONTROLLER DEBUG] Sanitized PARAMS sent to service:", { deviceId, lastInterval, rangeFrom, rangeTo, paramType, alltype });

    const allowedParams = [...Object.values(ECDeviceParams), "all"];

    if (typeof paramType !== "string" || !allowedParams.includes(paramType as any)) {
      throw new Error("Invalid param type");
    }

    if (alltype && !allowedParams.includes(alltype as any)) {
      throw new Error("Invalid alltype parameter");
    }

    const dataPoints = (await getECDeviceGraphDataService({
      deviceId,
      lastInterval,
      rangeFrom: rangeFrom as string | null,
      rangeTo: rangeTo as string | null,
      paramType: paramType as ECParamType,
      alltype: alltype as ECParamType | undefined,
    })) as { graphData: any[]; graphMinMaxAvg: any };

    console.log("[CONTROLLER DEBUG] Data returned from service:", JSON.stringify(dataPoints, null, 2));

    if (!dataPoints) {
      throw new Error("Data service returned no data");
    }

    let finalResponse: ECGraphResponse[] = [];

    if (dataPoints.graphData && dataPoints.graphData.length > 0) {
      console.log(`[CONTROLLER DEBUG] ${dataPoints.graphData.length} rows found. Calling prepareECGraphData.`);
      prepareECGraphData(
        dataPoints.graphData,
        paramType,
        finalResponse,
        alltype as string,
      );
    } else {
      console.log("[CONTROLLER DEBUG] No rows in graphData. Skipping prepareECGraphData.");
    }

    const minmaxdata = dataPoints.graphMinMaxAvg;

    const finalPayload = {
      finalResponse,
      minmaxdata,
    };

    console.log("[CONTROLLER DEBUG] Final payload to be sent:", JSON.stringify(finalPayload, null, 2));
    console.log("--- [CONTROLLER DEBUG] END OF REQUEST ---");

    return res.status(200).json(
      new ApiResponse(200, finalPayload, "EC device graph data fetched"),
    );
  },
);

// Get last 10 device data for electrochlorinator device
export const getECDeviceLastTenData = asyncHandler(
  async (req: Request, res: Response) => {
    let result: ECPaginatedResult<ECDeviceMetricRecord> | ECPaginatedResult<DeviceRawMetricRecord>;
    const { deviceId } = req.params;

    if (!deviceId) throw new Error("Device ID is required");

    const deviceDetails = await getECDeviceDetails(deviceId);

    if (deviceDetails == null) {
      throw new Error("Device Details not found");
    }

    const {
      lastInterval,
      rangeFrom,
      rangeTo,
      paramType = "all",
      page,
      limit,
    } = req.query;

    const allowedParams = [...Object.values(DeviceParams), "all"];

    if (typeof paramType !== "string" || !allowedParams.includes(paramType)) {
      throw new Error("Invalid param type");
    }

    result = await getECDeviceLastTenDataService({
      deviceId: [deviceId],
      lastInterval: parseInt(lastInterval as string),
      rangeFrom,
      rangeTo,
      paramType,
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    });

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
