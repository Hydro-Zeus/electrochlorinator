// src/types/mqttPayload.d.ts

export interface Position {
  lat: string;
  lng: string;
}

export interface CommonMqttPayload {
  position: Position;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  TEMP: string; // Common for both Lab_Test and Deployed
  AFE_id: string; // This is an ID from the sensor/device payload itself, not necessarily the primary device_id (which comes from the topic)
  Sensor_ID: string; // Another ID from the payload, typically identifies the sensor module
}

// 1) Lab_Test Payload: Contains all possible sensor readings
export interface LabTestPayload extends CommonMqttPayload {
  R11: string;
  R12: string;
  R13: string;
  R14: string;
  R21: string;
  R22: string;
  R23: string;
  R24: string;
  R31: string;
  R32: string;
  R33: string;
  R34: string;
  T1: string;
  T2: string;
  C1: string;
  C2: string;
  R11_2W: string;
  R12_2W: string;
  R33_2W: string;
  R34_2W: string;
  CL: string; // Chlorine
  PH: string;
  CND: string; // Conductivity
  TDS: string;
}

// 2) Deployed Payload: A subset of fields, no R, T, C, R_2W values
export interface DeployedPayload extends CommonMqttPayload {
  CL: string;
  PH: string;
  CND: string;
  TDS: string;
}

// MqttPayload will be a union of the two distinct types
export type MqttPayload = LabTestPayload | DeployedPayload;

// This interface reflects the columns of your 'mp_device_data' table
export interface MpDeviceDataRecord {
  data_id?: string; // Assuming it's auto-generated, or you generate a UUID
  device_id: string; // FK to 'device' table (THIS IS THE ONE FROM THE TOPIC)
  ph: number | null;
  chlorine: number | null; // Maps from CL
  tds: number | null;
  temperature: number | null; // Maps from TEMP
  conductivity: number | null; // Maps from CND
  afe_id: number | null;
  sensor_id: string | null;
  created_at?: Date; // Assuming it's auto-generated in DB
  // Add a field here if you want to store the full raw payload or specific Lab_Test fields
  // For example:
  // raw_payload?: any; // To store the entire JSON payload as JSONB
  // r11?: number | null; // If you add R11 to mp_device_data table
}

export interface MpDeviceRawDataRecord {
  data_id?: string; // Assuming it's auto-generated, or you generate a UUID
  device_id: string; // FK to 'device' table (THIS IS THE ONE FROM THE TOPIC)
  r11: number | null;
  r12: number | null;
  r13: number | null;
  r14: number | null;
  r21: number | null;
  r22: number | null;
  r23: number | null;
  r24: number | null;
  r31: number | null;
  r32: number | null;
  r33: number | null;
  r34: number | null;
  t1: number | null;
  t2: number | null;
  c1: number | null;
  c2: number | null;
  r11_2w: number | null;
  r12_2w: number | null;
  r33_2w: number | null;
  r34_2w: number | null;
  ph: number | null;
  chlorine: number | null; // Maps from CL
  tds: number | null;
  temperature: number | null; // Maps from TEMP
  conductivity: number | null; // Maps from CND
  afe_id: number | null;
  sensor_id: string | null;
  created_at?: Date; // Assuming it's auto-generated in DB
}

// Interface for status messages
export interface DeviceStatusRecord {
  device_id: string;
  status: string; // The status message itself (e.g., "Disconnected", "Connect")
  timestamp: Date;
  // You might want to add a 'status_type' column (e.g., 'WiFi', 'GSM') if helpful for querying.
}

// New interface for the raw_data table
export interface RawDataRecord {
  raw_id?: string; // UUID, default gen_random_uuid()
  created_at?: Date; // timestamp with time zone, default now()
  hardware_id: string; // This will store the device_id from the topic
  raw_data: any; // JSON type, will store the full parsed payload
}
