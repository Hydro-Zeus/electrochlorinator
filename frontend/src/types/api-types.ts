export interface CreateProjectPayload {
    name: string;
    description: string;
    date: string;
    projectId: string;
}


export interface CreateRegionPayload {
    name: string;
    comment?: string;
}

export interface CreateFacilityPayload {
    name: string;
}

export interface CreateCityPayload {
    name: string;
    region_id: string;
    comment?: string;
}



export interface CreateCategoryPayload {
    name: string;
    comments?: string
}

export interface CreateSubCategoryPayload {
    name: string;
    category_id: string;
    comments?: string
}

export interface CreateVariantPayload {
    name: string;
    category_id: string;
    subcategory_id: string;
    comments?: string
}

export interface CreateDevicePayload {
  deviceId: string;
  organizationId: string;
  facilityId: string;
  regionId: string; // Keep for payload, even if not directly saved to device table
  cityId: string;   // Keep for payload, even if not directly saved to device table
  categoryId: string;
  subcategoryId: string;
  variantId: string;
  longitude: string;
  latitude: string;
  comments?: string;
}


export interface CreateDeviceIdPayload {
  device_id: string;
  city_id: string;
  facility_id: string;
  mode?: string;
  protocol?: string;
  comments?: string;
}



export interface BulkUploadCommentsPayload {
  comments?: string;
}


export interface OrganizationRegionCityResponse {
  region: {
    id: string;
    name: string;
  };
  city: {
    id: string;
    name: string;
  };
}


export interface BackendBulkReport {
  summary: string;
  rows: {
    row: number;
    device_id?: string;
    status: "success" | "error" | "skipped";
    message: string;
    originalRowData?: Record<string, any>;
  }[];
  overallSuccess: boolean;
  overallMessage: string;
  errorFileBase64?: string;
}


export interface DeviceRecord {
  device_id: string;
  comments: string | null;
  created_at: Date;
  tagged_at: Date | null;
  last_updated_at: Date;
  status_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  region_name: string | null;
  city_name: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  variant_name: string | null;
}


export interface Pagination {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

export interface AllDevicesResponse {
  devices: DeviceRecord[];
  pagination: Pagination;
}
