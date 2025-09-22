// src/validations/mqttPayload.validation.ts
import { MqttPayload, LabTestPayload, DeployedPayload, Position, CommonMqttPayload } from '../types/mqttPayload.d';
import { ApiError } from '../utils/ApiError';

const isNumericString = (str: string | undefined): boolean => {
  if (str === undefined || str === null || typeof str !== 'string') return false;
  return !isNaN(parseFloat(str)) && isFinite(Number(str));
};

const isValidDate = (dateString: string): boolean => {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateString) && !isNaN(new Date(dateString).getTime());
};

const isValidTime = (timeString: string): boolean => {
  return /^\d{2}:\d{2}:\d{2}$/.test(timeString);
};

const validatePosition = (position: any): Position => {
  if (typeof position !== 'object' || position === null) {
    throw new ApiError(400, 'Invalid position object');
  }
  if (typeof position.lat !== 'string' || !isNumericString(position.lat)) {
    throw new ApiError(400, 'Invalid latitude in position');
  }
  if (typeof position.lng !== 'string' || !isNumericString(position.lng)) {
    throw new ApiError(400, 'Invalid longitude in position');
  }
  return { lat: position.lat, lng: position.lng };
};

const validateCommonPayload = (payload: any): CommonMqttPayload => {
  if (typeof payload !== 'object' || payload === null) {
    throw new ApiError(400, 'Invalid payload: not an object');
  }
  // AFE_id is now device_id
  if (!payload.AFE_id || typeof payload.AFE_id !== 'string') {
    throw new ApiError(400, 'AFE_id (Device ID) is required and must be a string.');
  }
  if (!payload.Sensor_ID || typeof payload.Sensor_ID !== 'string') {
    throw new ApiError(400, 'Sensor_ID is required and must be a string.');
  }
  if (!payload.date || typeof payload.date !== 'string' || !isValidDate(payload.date)) {
    throw new ApiError(400, 'Valid date (YYYY-MM-DD) is required.');
  }
  if (!payload.time || typeof payload.time !== 'string' || !isValidTime(payload.time)) {
    throw new ApiError(400, 'Valid time (HH:MM:SS) is required.');
  }
  if (!payload.TEMP || typeof payload.TEMP !== 'string' || !isNumericString(payload.TEMP)) {
    throw new ApiError(400, 'TEMP is required and must be a numeric string.');
  }

  const position = validatePosition(payload.position);

  return {
    position,
    date: payload.date,
    time: payload.time,
    TEMP: payload.TEMP,
    AFE_id: payload.AFE_id,
    Sensor_ID: payload.Sensor_ID,
  };
};

const validateLabTestSpecificFields = (payload: any) => {
    // Validate R fields (R11-R34)
    for (let i = 1; i <= 3; i++) {
        for (let j = 1; j <= 4; j++) {
            const key = `R${i}${j}`;
            if (!payload[key] || typeof payload[key] !== 'string' || !isNumericString(payload[key])) {
                throw new ApiError(400, `Missing or invalid ${key} in Lab Test payload.`);
            }
        }
    }

    // Validate T fields (T1, T2)
    if (!payload.T1 || typeof payload.T1 !== 'string' || !isNumericString(payload.T1)) {
        throw new ApiError(400, 'Missing or invalid T1 in Lab Test payload.');
    }
    if (!payload.T2 || typeof payload.T2 !== 'string' || !isNumericString(payload.T2)) {
        throw new ApiError(400, 'Missing or invalid T2 in Lab Test payload.');
    }

    // Validate C fields (C1, C2)
    if (!payload.C1 || typeof payload.C1 !== 'string' || !isNumericString(payload.C1)) {
        throw new ApiError(400, 'Missing or invalid C1 in Lab Test payload.');
    }
    if (!payload.C2 || typeof payload.C2 !== 'string' || !isNumericString(payload.C2)) {
        throw new ApiError(400, 'Missing or invalid C2 in Lab Test payload.');
    }

    // Validate R_2W fields (R11_2W, R12_2W, R33_2W, R34_2W)
    if (!payload.R11_2W || typeof payload.R11_2W !== 'string' || !isNumericString(payload.R11_2W)) {
        throw new ApiError(400, 'Missing or invalid R11_2W in Lab Test payload.');
    }
    if (!payload.R12_2W || typeof payload.R12_2W !== 'string' || !isNumericString(payload.R12_2W)) {
        throw new ApiError(400, 'Missing or invalid R12_2W in Lab Test payload.');
    }
    if (!payload.R33_2W || typeof payload.R33_2W !== 'string' || !isNumericString(payload.R33_2W)) {
        throw new ApiError(400, 'Missing or invalid R33_2W in Lab Test payload.');
    }
    if (!payload.R34_2W || typeof payload.R34_2W !== 'string' || !isNumericString(payload.R34_2W)) {
        throw new ApiError(400, 'Missing or invalid R34_2W in Lab Test payload.');
    }
}

const validateDeployedSpecificFields = (payload: any) => {
  if (!payload.CL || typeof payload.CL !== 'string' || !isNumericString(payload.CL)) {
    throw new ApiError(400, 'CL is required and must be a numeric string.');
  }
  if (!payload.PH || typeof payload.PH !== 'string' || !isNumericString(payload.PH)) {
    throw new ApiError(400, 'PH is required and must be a numeric string.');
  }
  if (!payload.CND || typeof payload.CND !== 'string' || !isNumericString(payload.CND)) {
    throw new ApiError(400, 'CND is required and must be a numeric string.');
  }
  if (!payload.TDS || typeof payload.TDS !== 'string' || !isNumericString(payload.TDS)) {
    throw new ApiError(400, 'TDS is required and must be a numeric string.');
  }
}

export const validateMqttPayload = (data: any): MqttPayload => {
    const common = validateCommonPayload(data);

    // Check if it's a DeployedPayload (subset)
    // It's a DeployedPayload if it has CL, PH, CND, TDS but NO R, T, C, R_2W fields.
    const isDeployedCandidate = data.CL !== undefined && data.PH !== undefined && data.CND !== undefined && data.TDS !== undefined;
    const containsLabTestSpecific = Object.keys(data).some(key =>
      (key.startsWith('R11') && isNumericString(key.substring(1))) || // R values
      // key.startsWith('T') || // T values
      // key.startsWith('C') || // C values
      key.endsWith('_2W') // R_2W values
    );

    if (isDeployedCandidate && !containsLabTestSpecific) {
        try {
            validateDeployedSpecificFields(data);
            return { ...common, CL: data.CL, PH: data.PH, CND: data.CND, TDS: data.TDS } as DeployedPayload;
        } catch (e) {
            // If it failed Deployed specific validation, it's not a valid Deployed payload
            // This might still be a Lab_Test payload if other fields are valid.
        }
    }

    // If it's not a pure DeployedPayload, it must be a LabTestPayload
    // or an invalid payload. We expect LabTestPayload to contain ALL fields.
    try {
        validateLabTestSpecificFields(data); // Validate all the R, T, C, R_2W fields
        validateDeployedSpecificFields(data); // Validate CL, PH, CND, TDS (since Lab_Test also has them)
        // If both validations pass, it's a LabTestPayload
        return data as LabTestPayload; // Cast to LabTestPayload, all fields are present
    } catch (e: any) {
        throw new ApiError(400, `Invalid MQTT payload: ${e.message || 'Does not match expected structures.'}`);
    }
};