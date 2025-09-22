import React, { useEffect, useState, useCallback } from 'react';
import { Card, Table, Spinner, Alert, Button, Form, Pagination } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import {
  fetchCityDevices,
  fetchCityOrganizations,
  fetchCityFacilities,
  exportCityDevices,
  exportCityOrganizations,
  exportCityFacilities,
} from '@/api/adminApi'; // Import all new API calls
import { Link } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";

// Define interfaces for different data types within the city
export interface CityDeviceData {
  hardware_id: string; // From your response, it's hardware_id
  device_id: string; // From your response, it's device_id
  status_name: string | null;
  region_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  tagged_at: string;
}

export interface CityOrganizationData {
  organization_id: string;
  organization_name: string;
  status_name: string;
  total_device: string;
  total_facility: string;
  created_at: string | null;
  last_updated_at: string | null;
}

export interface CityFacilityData {
  facility_id: string;
  facility_name: string;
  status_name: string | null;
  total_device: string;
  organization_name: string | null;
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

type TableCategory = 'devices' | 'organizations' | 'facilities';

interface CityDynamicTableProps {
  cityId: string; // City ID will be passed as a prop
}

const CityDynamicTable: React.FC<CityDynamicTableProps> = ({ cityId }) => {
  const [selectedCategory, setSelectedCategory] = useState<TableCategory>('devices');
  const [tableData, setTableData] = useState<any[]>([]); // Holds data for the current category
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
    if (!cityId) {
      setError("City ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setTableData([]); // Clear previous data
    setTotalPages(1); // Reset total pages on new fetch

    try {
      let res;
      let dataKey: string = ''; // Key to access actual data array
      let paginationData: PaginationData | undefined;

      switch (selectedCategory) {
        case 'devices':
          res = await fetchCityDevices(cityId, currentPage, perPage);
          dataKey = 'cityDevices';
          break;
        case 'organizations':
          res = await fetchCityOrganizations(cityId, currentPage, perPage);
          dataKey = 'cityOrganizations';
          break;
        case 'facilities':
          res = await fetchCityFacilities(cityId, currentPage, perPage);
          dataKey = 'cityFacilities';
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
        // Fallback for APIs that return direct arrays without pagination info
        setTableData(res.data);
        setTotalPages(1); // Assume 1 page if no pagination info
      } else if (res.data && res.data[dataKey]) {
        // For API responses where data is directly under dataKey without a 'pagination' wrapper,
        setTableData(res.data[dataKey]);
        setTotalPages(1); // Assume 1 page if no pagination info
      } else {
        setTableData([]);
        setTotalPages(1);
      }

    } catch (err: any) {
      console.error(`Failed to fetch ${selectedCategory} for city:`, err);
      setError(err?.response?.data?.message || `Failed to load ${selectedCategory}.`);
      showErrorToast(
        "Error",
        err?.response?.data?.message || `Failed to load ${selectedCategory}.`
      );
    } finally {
      setLoading(false);
    }
  }, [cityId, selectedCategory, currentPage, perPage]);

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

  // Handle Export Data click
  const handleExportData = async () => {
    if (!cityId) {
      showErrorToast("Error", "City ID not found for export.");
      return;
    }
    setLoading(true); // Show loading during export
    try {
      let response;
      let filename = `city_${cityId}_${selectedCategory}.xlsx`; // Default filename updated to .xlsx

      switch (selectedCategory) {
        case 'devices':
          response = await exportCityDevices(cityId);
          break;
        case 'organizations':
          response = await exportCityOrganizations(cityId);
          break;
        case 'facilities':
          response = await exportCityFacilities(cityId);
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
      setLoading(false); // Hide loading after export attempt
    }
  };


  // Define columns based on the selected category
  const getTableColumns = () => {
    switch (selectedCategory) {
      case 'devices':
        return (
          <tr>
            <th>Device ID</th>
            <th>Status</th>
            <th>Region</th>
            <th>Organization</th>
            <th>Facility</th>
            <th>Tagged on</th>
            <th>Action</th>
          </tr>
        );
      case 'organizations':
        return (
          <tr>
            <th>Organization Name</th>
            <th>Status</th>
            <th>Organization ID</th>
            <th>Total Devices</th>
            <th>Total Facilities</th>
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

  // Render table rows based on the selected category and data
  const renderTableRows = () => {
    if (tableData.length === 0) {
      return (
        <tr>
          <td colSpan={7} className="text-center">No {selectedCategory} found for this city.</td>
        </tr>
      );
    }

    switch (selectedCategory) {
      case 'devices':
        return (tableData as CityDeviceData[]).map((device, index) => (
          <tr key={device.hardware_id + index}>
            <td>{device.hardware_id || '—'}</td>
            <td>{device.status_name || '—'}</td>
            <td>{device.region_name || '—'}</td>
            <td>{device.organization_name || '—'}</td>
            <td>{device.facility_name || '—'}</td>
            <td>{formatDate(device.tagged_at)}</td>
            <td>
              <Link to={`/apps/device/${device.device_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      case 'organizations':
        return (tableData as CityOrganizationData[]).map((org, index) => (
          <tr key={org.organization_id + index}>
            <td>{org.organization_name || '—'}</td>
            <td>{org.status_name || '—'}</td>
            <td>{org.organization_id || '—'}</td>
            <td>{org.total_device || '0'}</td>
            <td>{org.total_facility || '0'}</td>
            <td>{formatDate(org.created_at)}</td>
            <td>{formatDate(org.last_updated_at)}</td>
            <td>
              <Link to={`/apps/organizations/${org.organization_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      case 'facilities':
        return (tableData as CityFacilityData[]).map((facility, index) => (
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
              <option value="devices">City Devices</option>
              <option value="organizations">City Organizations</option>
              <option value="facilities">City Facilities</option>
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

export default CityDynamicTable;