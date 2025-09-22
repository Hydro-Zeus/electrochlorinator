import {
  CreateFacilityPayload,
  CreateCityPayload,
  CreateProjectPayload,
  CreateRegionPayload,
  CreateSubCategoryPayload,
  CreateCategoryPayload,
  CreateVariantPayload,
  CreateDevicePayload,
  CreateDeviceIdPayload,
  BulkUploadCommentsPayload,
  OrganizationRegionCityResponse,
} from "@/types/api-types";
import axiosInstance from "./axiosInstance";

interface DeviceFormData {
  regions: any[];
  facilities: any[];
  cities: any[];
  categories: any[];
  subcategories: any[];
  organizations: any[];
  variants: any[];
  devices: any[]; // Untagged devices
}

export const createProject = async (data: CreateProjectPayload) => {
  const response = await axiosInstance.post("/create-project", data);
  return response.data;
};

export const createRegion = async (data: CreateRegionPayload) => {
  const response = await axiosInstance.post("/create-region", data);
  return response.data;
};

export const fetchAllRegions = async (page = 1, limit = 6) => {
  const response = await axiosInstance.get(
    `/get-regiones?page=${page}&limit=${limit}`
  );
  return response.data;
};

export const createCity = async (data: CreateCityPayload) => {
  const response = await axiosInstance.post("/create-city", data);
  return response.data;
};

export const fetchAllCities = async (
  page = 1,
  limit = 6,
  regionId?: string
) => {
  let url = `/get-cities?page=${page}&perPage=${limit}`;
  if (regionId) {
    url += `&region_id=${regionId}`; // region_id is now a string
  }
  const response = await axiosInstance.get(url);
  return response.data;
};

export const createOrganizations = async (data: any) => {
  const response = await axiosInstance.post("/create-organization", data);
  return response.data;
};

export const updateOrganization = async (
  organizationId: string,
  payload: any
) => {
  const response = await axiosInstance.post(
    `/update-organization/${organizationId}`,
    payload
  );
  return response.data;
};

export const fetchAllOrganizations = async (page = 1, limit = 100) => {
  const response = await axiosInstance.get(
    `/get-organizations?page=${page}&limit=${limit}`
  );
  return response.data;
};

export const fetchOrganizationRegionCity = async (organizationId: string) => {
  const response = await axiosInstance.get(
    `/get-organization-region-city/${organizationId}`
  );
  return response.data;
};

export const createFacility = async (data: any) => {
  const response = await axiosInstance.post("/create-facility", data);
  return response.data;
};

export const updateDevice = async (deviceId: string, payload: any) => {
  const response = await axiosInstance.post(
    `/update-device/${deviceId}`,
    payload
  );
  return response.data;
};

export const updateFacility = async (facilityId: string, payload: any) => {
  const response = await axiosInstance.post(
    `/update-facility/${facilityId}`,
    payload
  );
  return response.data;
};

export const fetchFacilityDetail = async (facilityId: string) => {
  const response = await axiosInstance.get(
    `/get-facility-detail/${facilityId}`
  );
  return response;
};

export const fetchFacilityDevices = async (facilityId: string) => {
  const response = await axiosInstance.get(
    `/get-facility-devices/${facilityId}`
  );
  return response.data;
};

export const exportFacilityDevices = async (facilityId: string) => {
  const response = await axiosInstance.get(
    `/export-facility-devices/${facilityId}`, // Adjust this API endpoint if different
    {
      responseType: "blob",
    }
  );
  return response;
};

export const fetchEntityStats = async () => {
  const response = await axiosInstance.get(`/get-entity-stats`);
  return response.data;
};

export const fetchAllFacilities = async (
  page = 1,
  limit = 6,
  searchQuery = ""
) => {
  // Added searchQuery
  let url = `/get-facilities?page=${page}&limit=${limit}`;
  if (searchQuery) {
    url += `&search=${encodeURIComponent(searchQuery)}`; // Add search query to URL
  }
  const response = await axiosInstance.get(url);
  return response.data;
};

export const createCategory = async (data: CreateCategoryPayload) => {
  const response = await axiosInstance.post("/create-category", data);
  return response.data;
};

export const fetchAllCategories = async (page = 1, limit = 6) => {
  const response = await axiosInstance.get(
    `/get-categories?page=${page}&perPage=${limit}`
  );
  return response.data;
};

export const createSubCategory = async (data: CreateSubCategoryPayload) => {
  const response = await axiosInstance.post("/create-subcategory", data);
  return response.data;
};

export const fetchAllSubCategories = async (
  page = 1,
  limit = 6,
  categoryId?: string
) => {
  let url = `/get-subcategories?page=${page}&perPage=${limit}`;
  if (categoryId) {
    url += `&category_id=${categoryId}`; // Add category_id to query params
  }
  const response = await axiosInstance.get(url);
  return response.data;
};

export const updateCategory = (categoryId: string, payload: any) => {
  return axiosInstance
    .post(`/update-category/${categoryId}`, payload)
    .then((res) => res.data);
};

export const updateSubCategory = (subcategoryId: string, payload: any) => {
  return axiosInstance
    .post(`/update-subcategory/${subcategoryId}`, payload)
    .then((res) => res.data);
};

export const updateVariant = (subcategoryId: string, payload: any) => {
  return axiosInstance
    .post(`/update-variant/${subcategoryId}`, payload)
    .then((res) => res.data);
};

export const createVariant = async (data: CreateVariantPayload) => {
  const response = await axiosInstance.post("/create-variant", data);
  return response.data;
};

export const fetchAllVariants = async (variantid, page = 1, limit = 6) => {
  const response = await axiosInstance.get(
    `/get-variants?sub_category_id=${variantid}&page=${page}&perPage=${limit}`
  );
  return response.data;
};

// export const getDeviceFormData = async () => {
//     const response = await axiosInstance.get('/device-form-data');
//     return response.data;
// };

// export const createDevice = async (data: any) => {
//     const response = await axiosInstance.post('/create-device', data);
//     return response.data;
// };

export const fetchAllDevices = async (
  page: number = 1,
  perPage: number = 10,
  tagged: boolean = true,
  searchQuery: string = "",
  variantId: string | null = null,
  categoryId: string | null = null,
  status: string | null = null,
  role_id: string | null = null
) => {
  const params = new URLSearchParams({
    page: page.toString(),
    perPage: perPage.toString(),
    tagged: tagged.toString(),
    search: searchQuery,
  });

  // Add optional filters only if they have values
  if (variantId) params.append("variant_id", variantId);
  if (categoryId) params.append("categroie_id", categoryId);
  if (status) params.append("status", status);
  if (role_id) params.append("role_id", role_id);

  const response = await axiosInstance.get(`/get-devices?${params.toString()}`);
  return response.data;
};

// Add this function to adminApi.ts
export const updateEntityStatus = async (
  entityId: string,
  entityName: string,
  entityStatus: number
) => {
  const response = await axiosInstance.get(
    `/status-update/?entity_id=${entityId}&entity_name=${entityName}&entity_status=${entityStatus}`
  );
  return response.data;
};

export const getUserRoles = async () => {
  const response = await axiosInstance.get("/get-user-roles");
  return response.data;
};

export const fetchAllUsers = async (
  page: number = 1,
  perPage: number = 10,
  roleId?: number
) => {
  let url = `/get-users?page=${page}&perPage=${perPage}`;
  if (roleId) {
    url += `&role_id=${roleId}`;
  }
  const response = await axiosInstance.get(url);
  return response.data;
};

export const fetchUserDetails = async (userId) => {
  const response = await axiosInstance.get(`/get-user-details/${userId}`);
  return response.data;
};

export const fetchUserDevices = async (
  userId: string
): Promise<GetUserDevicesApiResponse> => {
  // Assuming a default page and limit for device fetching, adjust as needed
  const response = await axiosInstance.get(`/get-user-devices/${userId}`);
  return response.data;
};

export interface RegisterUserPayload {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface RegisterUserApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: any; // Ya specific type agar ho to
}

export const registerInvitedUser = async (
  payload: RegisterUserPayload
): Promise<RegisterUserApiResponse> => {
  const response = await axiosInstance.post(`/register-invited-user`, payload);
  return response.data;
};

export const inviteUsers = async (userlist) => {
  const response = await axiosInstance.post("invite-users", userlist);
  return response.data;
};
interface RegisterSingleUserPayload {
  userName: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  organizationId: string;
  facilityId: string;
  role: string;
  permissions: string[];
}

export const registerSingleUser = async (
  payload: RegisterSingleUserPayload
) => {
  const response = await axiosInstance.post("/register-single-user", payload);
  return response.data;
};

export const exportDeviceDetails = async (device_id: string) => {
  const response = await axiosInstance.get(
    `/export-device-details/${device_id}`,
    {
      responseType: "blob",
    }
  );
  return response;
};

export const exportDeviceVariantDetails = async (
  device_id: string,
  devicevariant: string
) => {
  const response = await axiosInstance.get(
    `/export-last-ten-param-stats/${device_id}/${devicevariant}`,
    {
      responseType: "blob",
    }
  );
  return response;
};

export const fetchDeviceDetails = async (id) => {
  const response = await axiosInstance.get(`/get-device/${id}`);
  return response.data;
};

export const getDeviceById = async (deviceId: string) => {
  const response = await axiosInstance.get(`/get-device/${deviceId}`);
  return response.data;
};

export const fetchDashboardData = async () => {
  const response = await axiosInstance.get(`/dashboard-data`);
  return response.data;
};

export const getDeviceFormData = async () => {
  const response = await axiosInstance.get("/get-device-form-data");
  return response.data;
};

export const createDevice = async (data: CreateDevicePayload) => {
  const response = await axiosInstance.post("/create-device", data);
  return response.data;
};

export const createDeviceId = async (data: CreateDeviceIdPayload) => {
  const response = await axiosInstance.post("/register-device", data);
  return response.data;
};

export const getOrganizationRegionCity = async (organizationId: string) => {
  const response = await axiosInstance.get(
    `/get-organization-region-city/${organizationId}`
  );
  return response.data;
};

export const exportOrganizations = async () => {
  const response = await axiosInstance.get(`/export-organizations`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportDevices = async () => {
  const response = await axiosInstance.get(`/export-devices`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportUsers = async () => {
  const response = await axiosInstance.get(`/export-users`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportCities = async () => {
  const response = await axiosInstance.get(`/export-cities`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportCategory = async () => {
  const response = await axiosInstance.get(`/export-categories`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportSubCategory = async () => {
  const response = await axiosInstance.get(`/export-categories`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportVariants = async () => {
  const response = await axiosInstance.get(`/export-variants`, {
    responseType: "blob", // Important for file downloads
  });
  return response;
};

export const exportOrganizationDevices = async (organizationId: string) => {
  const response = await axiosInstance.get(
    `/export-organization-devices/${organizationId}`,
    {
      responseType: "blob", // Essential for file downloads
    }
  );
  return response;
};

export const fetchOrganizationFacilities = async (
  organizationId: string,
  page: number = 1,
  perPage: number = 10
) => {
  const response = await axiosInstance.get(
    `get-organization-facilities/${organizationId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const exportOrganizationFacilities = async (organizationId: string) => {
  const response = await axiosInstance.get(
    `/export-organization-facilities/${organizationId}`,
    {
      responseType: "blob", // Essential for file downloads
    }
  );
  return response;
};

export const getFacilitiesByCity = async (cityId: string) => {
  const response = await axiosInstance.get(`/get-facilities-by-city/${cityId}`);
  return response.data;
};

export const exportFacilities = async () => {
  const response = await axiosInstance.get(`/export-facilities`, {
    responseType: "blob", // Crucial for handling file downloads
  });
  return response;
};

export const exportDashboardData = async () => {
  const response = await axiosInstance.get(
    `/export-hydro-dashboard`, // Replace with your actual endpoint
    {
      responseType: "blob", // Crucial for handling file downloads
    }
  );
  return response;
};

export const getSubcategoriesByCategory = async (categoryId: string) => {
  const response = await axiosInstance.get(
    `/get-subcategories?category_id=${categoryId}`
  );
  return response.data;
};

export const getVariantsBySubcategory = async (subcategoryId: string) => {
  const response = await axiosInstance.get(
    `/get-variants?sub_category_id=${subcategoryId}`
  );
  return response.data;
};

export const createBulkDeviceIds = async (data: FormData) => {
  const response = await axiosInstance.post("/register-bulk-devices", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const fetchDeviceInfo = async (id) => {
  const response = await axiosInstance.get(`/device-info/${id}`);
  return response.data;
};

export const fetchDeviceData = async (id) => {
  const response = await axiosInstance.get(`/device-data/${id}`);
  return response.data;
};

export const fetchDeviceHistory = async (id, queryParams: string) => {
  const response = await axiosInstance.get(
    `/device-last-10-data/${id}/${queryParams}`
  );
  return response.data;
};

export const fetchDeviceDataHistory = async (
  id: string,
  name: string,
  queryParams = ""
) => {
  const response = await axiosInstance.get(
    `/get-last-ten-param-stats/${id}/${name}/${queryParams}`
  );
  return response.data;
};

export const getParamCurrentValue = async (deviceId, paramName) => {
  const response = await axiosInstance.get(
    `/get-param-current-value/${deviceId}/${paramName}`
  );
  return response.data;
};

export const getParamStats = async (deviceId, paramName) => {
  const response = await axiosInstance.get(
    `/get-param-stats/${deviceId}/${paramName}`
  );
  return response.data;
};

export const fetchAllOrganizationTypes = async () => {
  const response = await axiosInstance.get("/organization-types");
  return response.data;
};

export const fetchAllStatusTypes = async () => {
  const response = await axiosInstance.get("/status-types");
  return response.data;
};

export const fetchOrganizationDetail = async (organizationId: string) => {
  const response = await axiosInstance.get(
    `get-organization-detail/${organizationId}`
  );
  return response.data;
};

export const fetchOrganizationDevices = async (
  organizationId: string,
  page: number = 1,
  perPage: number = 10
) => {
  // Update the API endpoint to include pagination parameters
  const response = await axiosInstance.get(
    `get-organization-devices/${organizationId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const fetchDashboardStats = async () => {
  const response = await axiosInstance.get("/get-entity-stats");
  return response.data;
};

export const fetchDashboardMap = async () => {
  const response = await axiosInstance.get(
    "/dashboard-maps?role_id=1&user_id=5c6d08fb-a88c-4360-8d24-cad4d371e845"
  );
  return response.data;
};

export const fetchRegionDetails = async (regionId: string) => {
  const response = await axiosInstance.get(`/get-region-details/${regionId}`);
  return response.data;
};

export const fetchRegionOrganizations = async (
  regionId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-region-oranizations/${regionId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const fetchRegionCities = async (
  regionId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-region-cities/${regionId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const fetchRegionFacilities = async (
  regionId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-region-facilities/${regionId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const fetchRegionDevices = async (
  regionId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-region-devices/${regionId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const exportRegions = async () => {
  const response = await axiosInstance.get(`/export-regions`, {
    responseType: "blob",
  });
  return response;
};

export const updateRegion = async (regionId: string, payload: any) => {
  const response = await axiosInstance.post(
    `/update-region/${regionId}`,
    payload
  );
  return response.data;
};

export const exportRegionOrganizations = async (regionId: string) => {
  const response = await axiosInstance.get(
    `/export-region-organization/${regionId}`, // Assuming this endpoint exists or will be created
    {
      responseType: "blob",
    }
  );
  return response;
};

export const exportRegionCities = async (regionId: string) => {
  const response = await axiosInstance.get(
    `/export-region-cities/${regionId}`, // Assuming this endpoint exists or will be created
    {
      responseType: "blob",
    }
  );
  return response;
};

export const exportRegionFacilities = async (regionId: string) => {
  const response = await axiosInstance.get(
    `/export-region-faclities/${regionId}`, // Assuming this endpoint exists or will be created
    {
      responseType: "blob",
    }
  );
  return response;
};

export const exportRegionDevices = async (regionId: string) => {
  const response = await axiosInstance.get(
    `/export-region-devices/${regionId}`, // Assuming this endpoint exists or will be created
    {
      responseType: "blob",
    }
  );
  return response;
};

// ------------------------------------------------------------------
// NEW APIs for City Data
// ------------------------------------------------------------------
export const fetchCityDetails = async (cityId: string) => {
  const response = await axiosInstance.get(`/get-city-details/${cityId}`);
  return response.data;
};
export const updateCity = async (cityId: string, payload: any) => {
  const response = await axiosInstance.post(`/update-city/${cityId}`, payload);
  return response.data;
};

export const fetchCityOrganizations = async (
  cityId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-city-organizations/${cityId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const fetchCityFacilities = async (
  cityId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-city-facilities/${cityId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

export const fetchCityDevices = async (
  cityId: string,
  page = 1,
  perPage = 10
) => {
  const response = await axiosInstance.get(
    `/get-city-devices/${cityId}?page=${page}&perPage=${perPage}`
  );
  return response.data;
};

// NEW Export APIs for City Data
export const exportCityOrganizations = async (cityId: string) => {
  const response = await axiosInstance.get(
    `/export-city-organizations/${cityId}`, // Assuming this endpoint exists or will be created
    {
      responseType: "blob",
    }
  );
  return response;
};

export const exportCityFacilities = async (cityId: string) => {
  const response = await axiosInstance.get(
    `/export-city-facilities/${cityId}`, // Assuming this endpoint exists or will be created
    {
      responseType: "blob",
    }
  );
  return response;
};

export const exportCityDevices = async (cityId: string) => {
  const response = await axiosInstance.get(`/export-city-devices/${cityId}`, {
    responseType: "blob",
  });
  return response;
};

export const importOrganizations = async (formData: FormData) => {
  const response = await axiosInstance.post("/import-orgs", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const importFacilities = async (formData: FormData) => {
  const response = await axiosInstance.post("/import-facilities", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response;
};

export const getDeviceModes = async () => {
  const response = await axiosInstance.get("/get-device-modes");
  return response.data;
};

export const getDeviceProtocols = async () => {
  const response = await axiosInstance.get("/get-device-protocols");
  return response.data;
};

export const getDeviceGraphData = async (id, query) => {
  const response = await axiosInstance.get(
    `/get-device-graph-data/${id}/${query}`
  );
  return response.data;
};

export const getSubCategoryGraphData = async (id) => {
  const response = await axiosInstance.get(`/get-subcategory-grap/${id}`);
  return response.data;
};

export const fetchDeviceCountPerMonth = (year: number, variantId: string) => {
  return axiosInstance.get(`/get-device-count-per-month/${year}/${variantId}`);
};

export interface AllDevicesItem {
  device_id: string;
  facility_id: string;
  tag_id: number;
  status_id: number;
  variant_id: string;
  hardware_id: string;
  version: string | null;
  firmware_version: string | null;
  latitude: string;
  longitude: string;
  comments: string;
  created_at: string;
  last_updated_at: string;
  tagged_at: string;
  is_verified: boolean | null;
  last_pinged_at: string | null;
  mode_name: string | null;
  facility_name: string;
  organization_id: string;
  organization_name: string;
  city_name: string;
  region_name: string;
  status_name: string;
  tag_name: string;
  variant_name: string;
  category_name: string;
  subcategory_name: string;
}

export interface FetchAllDevicesApiResponse {
  statusCode: number;
  data: {
    devices: AllDevicesItem[];
    pagination: {
      totalItems: number;
      totalPages: number;
      currentPage: number;
      perPage: number;
      currentCount: number;
    };
  };
  message: string;
  success: boolean;
}

export interface GetUserPermissionsApiResponse {
  statusCode: number;
  data: string[]; // Array of permission IDs (strings)
  message: string;
  success: boolean;
}

export interface UserDeviceFromApi {
  device_id: string;
  hardware_id: string;
  status_name: string; // From your new response
  mode_name: string; // From your new response
  facility_name: string; // From your new response
  city_name: string; // From your new response
  region_name: string; // From your new response
  org_name: string; // From your new response
}

export interface GetUserDevicesApiResponse {
  statusCode: number;
  data: {
    users: UserDeviceFromApi[]; // The response puts devices under 'users' array
    pagination: {
      totalItems: number;
      totalPages: number;
      currentPage: number;
      perPage: number;
    };
  };
  message: string;
  success: boolean;
}

export interface UserDevice {
  device_id: string;
  status: string; // Mapped from status_name
  mode: string; // Mapped from mode_name
  region: string; // Mapped from region_name
  city: string; // Mapped from city_name
  organization_name: string; // Mapped from org_name
  facility_name: string; // Mapped from facility_name
  hardware_id: string; // Keep hardware_id
}

export interface UserDetailsApiResponse {
  statusCode: number;
  data: {
    id?: string; // Made optional
    username: string; // From your example
    user_name?: string; // Keep if your full response uses user_name, otherwise remove
    first_name?: string | null; // Made optional and nullable
    last_name?: string | null; // Made optional and nullable
    email: string; // From your example
    email_address?: string; // Keep if your full response uses email_address
    phone_number?: string | null; // Made optional and nullable
    role_name: string; // From your example
    role_id?: string | number | null; // Made optional, can be string, number, or null
    last_updated_at?: string | null; // Made optional and nullable
    organization_id?: string | null; // Made optional and nullable
    organization_name?: string | null; // Made optional and nullable
    facility_id?: string | null; // Made optional and nullable
    facility_name?: string | null; // Made optional and nullable
    total_managed_devices?: number | string | null; // Can be number or string, optional, nullable
    active_devices?: number | string | null; // Can be number or string, optional, nullable
    inactive_devices?: number | string | null; // Can be number or string, optional, nullable
    permissions?: number[] | null; // Made optional and nullable
    // devices?: UserDevice[] | null; // Made optional and nullable
    profile_picture_url?: string | null; // Made optional and nullable
    status_name?: string; // From your example
    last_login_at?: string; // From your example
    total_device?: string | number; // From your example, new field
    total_active_device?: string | number; // From your example, new field
    total_inactive_device?: string | number; // From your example, new field
  };
  message: string;
  success: boolean;
}

// User Device details from API (within UserDetails or separate API)
export interface UserDevice {
  device_id: string;
  status: string;
  mode: string;
  region: string;
  city: string;
  organization_name: string;
  facility_name: string;
}

// Organization API response structure (assuming it's unchanged)
export interface OrganizationApiResponse {
  statusCode: number;
  data: {
    organizations: {
      id: string;
      name: string;
    }[];
    pagination: any;
  };
  message: string;
  success: boolean;
}

// Facility API response structure (assuming it's unchanged)
export interface FacilityApiResponse {
  statusCode: number;
  data: {
    organizationFacility: {
      facility_id: string;
      facility_name: string;
    }[];
    pagination: any;
  };
  message: string;
  success: boolean;
}

// Permission API response structure based on your provided 'get-permissions'
export interface PermissionItem {
  permission_id: number;
  permission_name: string;
}

export interface GetPermissionsApiResponse {
  statusCode: number;
  data: PermissionItem[];
  message: string;
  success: boolean;
}

// Role API response structure based on your provided 'get-user-roles'
export interface RoleItem {
  role_id: number; // Assuming role_id is a number based on your response
  name: string;
  description: string | null;
  created_at: string;
}

export interface GetUserRolesApiResponse {
  statusCode: number;
  data: RoleItem[];
  message: string;
  success: boolean;
}

// Payload for updating user general details based on 'update-user'
export interface UpdateUserPayload {
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  organization_id?: string;
  facility_id?: string;
  role_id?: string; // Included here as per your 'update-user' request
  password?: string;
  // profile_picture?: File; // If you decide to add file upload for profile picture
}

// Payload for updating user permissions based on 'update-user-permissions'
export interface UpdateUserPermissionsPayload {
  permissions: number[]; // Array of permission_id numbers
  role_id?: string | number; // This can be string or number based on your API, using string if it's UUID, number if it's integer ID
}

// Payload for updating user devices based on 'update-user-devices'
export interface UpdateUserDevicesPayload {
  devices: string[]; // Array of device_ids (strings)
}

// --- API Calls ---

// API to fetch all available roles (updated endpoint and response type)
export const fetchAllRoles = async (): Promise<GetUserRolesApiResponse> => {
  const response = await axiosInstance.get("/get-user-roles");
  return response.data;
};

// API to fetch all available permissions (updated endpoint and response type)
export const fetchAllPermissions =
  async (): Promise<GetPermissionsApiResponse> => {
    const response = await axiosInstance.get("/get-permissions");
    return response.data;
  };

// API for updating user general details (updated endpoint and payload)
export const updateUserDetails = async (
  userId: string,
  payload: UpdateUserPayload
) => {
  const response = await axiosInstance.post(`/update-user/${userId}`, payload); // Changed to PUT and dynamic userId
  return response.data;
};

// API for updating user roles and permissions (updated endpoint and payload)
export const updateUserPermissions = async (
  userId: string,
  payload: UpdateUserPermissionsPayload
) => {
  const response = await axiosInstance.post(
    `/update-user-permissions/${userId}`,
    payload
  ); // Changed to PUT and dynamic userId
  return response.data;
};

// API for assigning/removing devices (assuming a single 'update-user-devices' for both)
export const updateUserDevices = async (
  userId: string,
  payload: UpdateUserDevicesPayload
) => {
  const response = await axiosInstance.post(
    `/update-user-devices/${userId}`,
    payload
  ); // Changed to PUT and dynamic userId
  return response.data;
};

export const fetchUserPermissions = async (
  userId: string
): Promise<GetUserPermissionsApiResponse> => {
  const response = await axiosInstance.get(`/get-user-permissions/${userId}`);
  return response.data;
};

export const fetchUserAllDevices = async (
  page: number = 1,
  perPage: number = 10000, // Increased perPage to fetch a large number of devices
  tagged: boolean = true, // Assuming we only need tagged devices for assignment
  searchQuery: string = ""
): Promise<FetchAllDevicesApiResponse> => {
  const response = await axiosInstance.get(
    `/get-devices?page=${page}&perPage=${perPage}&tagged=${tagged}&search=${searchQuery}`
  );
  return response.data;
};

export const uploadProfilePicture = async (userId: string, file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axiosInstance.post(
    `/upload-profile-picture/${userId}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return response.data;
};
