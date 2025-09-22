import axiosInstance from "./axiosInstance";

// Get all the electrochlorinator devices
export const fetchAllECDevices = async (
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

  const response = await axiosInstance.get(
    `/get-ecdevices?${params.toString()}`
  );
  return response.data;
};

// Get all the electrochlorinator device information for per device id
export const fetchECDeviceInfo = async (id) => {
  const response = await axiosInstance.get(`/ecdevice-info/${id}`);
  return response.data;
};

// Get all the electrochlorinator card data
export const fetchECDeviceData = async (id) => {
  const response = await axiosInstance.get(`/ecdevice-data/${id}`);
  return response.data;
};

// Get electrochlorinator device graph data
export const getECDeviceGraphData = async (id, query) => {
  const response = await axiosInstance.get(
    `/get-ecdevice-graph-data/${id}/${query}`
  );
  return response.data;
};

// get last 10 device reading of electrochlorinator
export const fetchECDeviceHistory = async (id, queryParams: string) => {
  const response = await axiosInstance.get(
    `/ecdevice-last-10-data/${id}/${queryParams}`
  );
  return response.data;
};
