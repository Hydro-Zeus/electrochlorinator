import React, { useEffect, useState, useCallback } from 'react';
import { Card, Table, Spinner, Alert, Button, Form, Pagination } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import {
  fetchRegionDevices,
  fetchRegionOrganizations,
  fetchRegionCities,
  fetchRegionFacilities,
  exportRegionDevices,
  exportRegionOrganizations,
  exportRegionCities,
  exportRegionFacilities,
} from '@/api/adminApi';
import { Link } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";

// Define interfaces for different data types within the region
export interface RegionDeviceData {
  device_id: string;
  hardware_id: string;
  status_name: string | null;
  city_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  tagged_at: string;
}

export interface RegionOrganizationData {
  region_id: string;
  region_name: string;
  organization_name: string;
  organization_id: string;
  total_facilities: string;
  total_device: string;
  created_at: string | null;
  last_updated_at: string | null;
  status_name: string;
}

export interface RegionCityData {
  name: string;
  created_at: string | null;
  last_updated_at: string | null;
  total_devices: string;
  total_organization: string;
  total_facilities: string;
  city_id: string;
}

export interface RegionFacilityData {
  facility_id: string;
  facility_name: string;
  status_name: string | null;
  organization_name: string | null;
  total_device: string;
  created_at: string | null;
  last_updated_at: string | null;
}

// Define the structure of pagination data from API responses
interface PaginationData {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

type TableCategory = 'devices' | 'organizations' | 'cities' | 'facilities';

interface RegionDevicesTableProps {
  regionId: string;
}

const RegionDevicesTable: React.FC<RegionDevicesTableProps> = ({ regionId }) => {
  const [selectedCategory, setSelectedCategory] = useState<TableCategory>('devices');
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage, setPerPage] = useState(10); // Default items per page

  // Helper function to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Function to fetch data based on selected category and pagination
  const fetchData = useCallback(async () => {
    if (!regionId) {
      setError("Region ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setTableData([]); // Clear previous data
    setTotalPages(1); // Reset total pages on new fetch
    // currentPage is already managed by component

    try {
      let res;
      let dataKey: string = ''; // Key to access actual data array
      let paginationData: PaginationData | undefined;

      switch (selectedCategory) {
        case 'devices':
          res = await fetchRegionDevices(regionId, currentPage, perPage);
          dataKey = 'regionDevices';
          break;
        case 'organizations':
          // The provided /superadmin/get-region-oranizations does not have a 'data' wrapper for pagination
          // If your API supports pagination for this, adjust fetchRegionOrganizations and dataKey/paginationData.
          // For now, it assumes the response.data is directly the array.
          res = await fetchRegionOrganizations(regionId, currentPage, perPage);
          // Assuming `res.data` directly contains the array for organizations if no pagination wrapper.
          // If pagination is added later, you'd adjust this.
          // Example: dataKey = 'organizations'; paginationData = res.data.pagination;
          break;
        case 'cities':
          res = await fetchRegionCities(regionId, currentPage, perPage);
          dataKey = 'regionCities';
          break;
        case 'facilities':
          res = await fetchRegionFacilities(regionId, currentPage, perPage);
          dataKey = 'regionFacilities';
          break;
        default:
          setTableData([]);
          setTotalPages(1);
          return;
      }

      // Handle responses that have a 'data' wrapper and 'pagination' object
      if (res.data && res.data.pagination) {
        setTableData(res.data[dataKey] || []);
        setTotalPages(res.data.pagination.totalPages);
      } else if (res.data && Array.isArray(res.data)) {
        // Fallback for APIs that return direct arrays (like current organizations API)
        // You'll need to manually calculate total pages or rely on a different API structure.
        // For simplicity, for APIs without pagination data in response.data,
        // we'll assume a single page or handle it differently if needed.
        setTableData(res.data);
        setTotalPages(1); // Assume 1 page if no pagination info
      } else if (res.data && res.data[dataKey]) {
        // For API responses where data is directly under dataKey without a 'pagination' wrapper,
        // like the initial organizations response.
        setTableData(res.data[dataKey]);
        setTotalPages(1); // Assume 1 page if no pagination info
      } else {
        setTableData([]);
        setTotalPages(1);
      }

    } catch (err: any) {
      console.error(`Failed to fetch ${selectedCategory} for region:`, err);
      setError(err?.response?.data?.message || `Failed to load ${selectedCategory}.`);
      showErrorToast(
        "Error",
        err?.response?.data?.message || `Failed to load ${selectedCategory}.`
      );
    } finally {
      setLoading(false);
    }
  }, [regionId, selectedCategory, currentPage, perPage]);

  useEffect(() => {
    // Reset page to 1 whenever the category changes
    setCurrentPage(1);
  }, [selectedCategory]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle pagination click
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle per page change
  const handlePerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPerPage(Number(e.target.value));
    setCurrentPage(1); // Reset to first page when perPage changes
  };


  // Handle Export Data click (remains unchanged)
  const handleExportData = async () => {
  if (!regionId) {
    showErrorToast("Error", "Region ID not found for export.");
    return;
  }
  setLoading(true);
  try {
    let response;
    let filename = `region_${regionId}_${selectedCategory}.xlsx`; // Default filename updated to .xlsx

    switch (selectedCategory) {
      case 'devices':
        response = await exportRegionDevices(regionId);
        break;
      case 'organizations':
        response = await exportRegionOrganizations(regionId);
        break;
      case 'cities':
        response = await exportRegionCities(regionId);
        break;
      case 'facilities':
        response = await exportRegionFacilities(regionId);
        break;
      default:
        showErrorToast("Error", "Invalid export category selected.");
        return;
    }

    const contentDisposition = response.headers["content-disposition"];
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1];
      }
    }

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);

    showSuccessToast("Success", `${selectedCategory} data exported successfully!`);
  } catch (err: any) {
    console.error("Export error:", err);
    showErrorToast(
      "Error",
      err?.response?.data?.message || `Failed to export ${selectedCategory} data.`
    );
  } finally {
    setLoading(false);
  }
};


  // Define columns based on the selected category (remains unchanged)
  const getTableColumns = () => {
    switch (selectedCategory) {
      case 'devices':
        return (
          <tr>
            <th>Device ID</th>
            <th>Status</th>
            <th>Organization</th>
            <th>Facility</th>
            <th>City</th>
            <th>Tagged on</th>
            <th>Action</th>
          </tr>
        );
      case 'organizations':
        return (
          <tr>
            <th>Organization Name</th>
            <th>Organization ID</th>
            <th>Status</th>
            <th>Total Facilities</th>
            <th>Total Devices</th>
            <th>Created On</th>
            <th>Last Updated On</th>
            <th>Action</th>
          </tr>
        );
      case 'cities':
        return (
          <tr>
            <th>City Name</th>
            <th>Total Organizations</th>
            <th>Total Facilities</th>
            <th>Total Devices</th>
            <th>Created On</th>
            <th>Last Updated On</th>
            <th>Action</th>
          </tr>
        );
      case 'facilities':
        return (
          <tr>
            <th>Facility Name</th>
            <th>Facility ID</th>
            <th>Status</th>
            <th>Organization</th>
            <th>Total Devices</th>
            <th>Created On</th>
            <th>Last Updated On</th>
            <th>Action</th>
          </tr>
        );
      default:
        return null;
    }
  };

  // Render table rows based on the selected category and data (remains unchanged)
  const renderTableRows = () => {
    if (tableData.length === 0) {
      return (
        <tr>
          <td colSpan={7} className="text-center">No {selectedCategory} found for this region.</td>
        </tr>
      );
    }
    console.log("tableData===>", tableData)
    switch (selectedCategory) {
      case 'devices':
        return (tableData as RegionDeviceData[]).map((device, index) => (
          <tr key={device.hardware_id + index}>
            <td>{device.hardware_id || '—'}</td>
            <td>{device.status_name || '—'}</td>
            <td>{device.organization_name || '—'}</td>
            <td>{device.facility_name || '—'}</td>
            <td>{device.city_name || '—'}</td>
            <td>{formatDate(device.tagged_at)}</td>
            <td>
              <Link to={`/apps/device/${device.device_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      case 'organizations':
        return (tableData as RegionOrganizationData[]).map((org, index) => (
          <tr key={org.organization_id + index}>
            <td>{org.organization_name || '—'}</td>
            <td>{org.organization_id || '—'}</td>
            <td>{org.status_name || '—'}</td>
            <td>{org.total_facilities || '0'}</td>
            <td>{org.total_device || '0'}</td>
            <td>{formatDate(org.created_at)}</td>
            <td>{formatDate(org.last_updated_at)}</td>
            <td>
              <Link to={`/apps/organizations/${org.organization_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      case 'cities':
        return (tableData as RegionCityData[]).map((city, index) => (
          <tr key={city.name + index}>
            <td>{city.name || '—'}</td>
            <td>{city.total_organization || '0'}</td>
            <td>{city.total_facilities || '0'}</td>
            <td>{city.total_devices || '0'}</td>
            <td>{formatDate(city.created_at)}</td>
            <td>{formatDate(city.last_updated_at)}</td>
            <td>
              <Link to={`/apps/cities/${city.city_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      case 'facilities':
        return (tableData as RegionFacilityData[]).map((facility, index) => (
          <tr key={facility.facility_id + index}>
            <td>{facility.facility_name || '—'}</td>
            <td>{facility.facility_id || '—'}</td>
            <td>{facility.status_name || '—'}</td>
            <td>{facility.organization_name || '—'}</td>
            <td>{facility.total_device || '0'}</td>
            <td>{formatDate(facility.created_at)}</td>
            <td>{formatDate(facility.last_updated_at)}</td>
            <td>
              <Link to={`/apps/facilities/${facility.facility_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      default:
        return null;
    }
  };

  // Generate pagination items
  const getPaginationItems = () => {
    let items = [];
    for (let number = 1; number <= totalPages; number++) {
      items.push(
        <Pagination.Item key={number} active={number === currentPage} onClick={() => handlePageChange(number)}>
          {number}
        </Pagination.Item>,
      );
    }
    return items;
  };


  return (
    <Card className="shadow-sm border-0 mb-4">
      <Card.Body>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
          <div>
            <Form.Select
              name="category"
              id="category-select"
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as TableCategory)}
            >
              <option value="devices">Region Devices</option>
              <option value="organizations">Region Organizations</option>
              <option value="cities">Region Cities</option>
              <option value="facilities">Region Facilities</option>
            </Form.Select>
          </div>
          <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
            <div>
              <input type="search" className="form-control" placeholder='Search....' />
            </div>
            {/* Per page selector */}
            <Form.Select className="form-select" value={perPage} onChange={handlePerPageChange}>
              <option value="5">5 Per Page</option>
              <option value="10">10 Per Page</option>
              <option value="20">20 Per Page</option>
              <option value="50">50 Per Page</option>
            </Form.Select>
          </div>
          <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
            <Button variant="outline-primary"><IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter</Button>
            <Button variant="primary" onClick={handleExportData}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></Button>
          </div>
        </div>
        <div className="table-responsive-sm">
          <Table className="mb-0">
            <thead className='table-light'>
              {getTableColumns()}
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center">
                    <Spinner animation="border" size="sm" className="me-2" /> Loading {selectedCategory}...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="text-center">
                    <Alert variant="danger" className="my-2">{error}</Alert>
                  </td>
                </tr>
              ) : (
                renderTableRows()
              )}
            </tbody>
          </Table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center mt-3">
            <Pagination>
              <Pagination.Prev onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} />
              {getPaginationItems()}
              <Pagination.Next onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} />
            </Pagination>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default RegionDevicesTable;