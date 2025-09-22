import React, { useEffect, useState, useCallback } from 'react';
import { Card, Table, Spinner, Alert, Button, Form, Pagination } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import {
  fetchOrganizationDevices,
  exportOrganizationDevices,
  fetchOrganizationFacilities,
  exportOrganizationFacilities,
} from '@/api/adminApi';
import { Link, useParams } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";

// Define interface for Device data from get-organization-devices API
export interface OrganizationDeviceData {
  hardware_id: string;
  device_id: string;
  tagged_at: string;
  region_name: string | null;
  city_name: string | null;
  facility_name: string | null;
  status_name: string | null;
}

// Define interface for Facility data from get-organization-facilities API
export interface OrganizationFacilityData {
  facility_name: string;
  facility_id: string;
  city_name: string | null;
  region_name: string | null;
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

type TableCategory = 'devices' | 'facilities';

const OrganizationDevicesTable: React.FC = () => {
  const { organizationslug: organizationId } = useParams<{ organizationslug: string }>();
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
    if (!organizationId) {
      setError("Organization ID is missing in the URL.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setTableData([]); // Clear previous data
    setTotalPages(1); // Reset total pages on new fetch

    try {
      let res;
      let dataArray: any[] = [];
      let paginationInfo: PaginationData | undefined;

      switch (selectedCategory) {
        case 'devices':
          // Updated to include currentPage and perPage for devices
          res = await fetchOrganizationDevices(organizationId, currentPage, perPage);
          console.log("resres---->",res)
          // Assuming devices API now also returns data in a 'data' wrapper with 'pagination'
          dataArray = res.data.organizationDevice || []; // Assuming data key is 'organizationDevices'
          paginationInfo = res.data.pagination;
          break;
        case 'facilities':
          res = await fetchOrganizationFacilities(organizationId, currentPage, perPage);
          dataArray = res.data.organizationFacility || [];
          paginationInfo = res.data.pagination;
          break;
        default:
          setTableData([]);
          setTotalPages(1);
          setLoading(false);
          return;
      }

      setTableData(dataArray);
      if (paginationInfo) {
        setTotalPages(paginationInfo.totalPages);
      } else {
        setTotalPages(1); // Fallback if paginationInfo is unexpectedly missing
      }

    } catch (err: any) {
      console.error(`Failed to fetch organization ${selectedCategory}:`, err);
      setError(err?.response?.data?.message || `Failed to load ${selectedCategory} for this organization.`);
      showErrorToast(
        "Error",
        err?.response?.data?.message || `Failed to load ${selectedCategory}.`
      );
    } finally {
      setLoading(false);
    }
  }, [organizationId, selectedCategory, currentPage, perPage]);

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
  if (!organizationId) {
    showErrorToast("Error", "Organization ID not found for export.");
    return;
  }
  setLoading(true);
  try {
    let response;
    let filename = `organization_${organizationId}_${selectedCategory}.xlsx`; // default filename updated to .xlsx

    switch (selectedCategory) {
      case 'devices':
        response = await exportOrganizationDevices(organizationId);
        break;
      case 'facilities':
        response = await exportOrganizationFacilities(organizationId);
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

    showSuccessToast(
      "Success",
      `Organization ${selectedCategory} data exported successfully!`
    );
  } catch (err: any) {
    console.error("Export error:", err);
    showErrorToast(
      "Error",
      err?.response?.data?.message || `Failed to export organization ${selectedCategory} data.`
    );
  } finally {
    setLoading(false);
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
            <th>City</th>
            <th>Facility</th>
            <th>Tagged on</th>
            <th>Action</th>
          </tr>
        );
      case 'facilities':
        return (
          <tr>
            <th>Facility Name</th>
            <th>Facility ID</th>
            <th>Region</th>
            <th>City</th>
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
          <td colSpan={7} className="text-center">No {selectedCategory} found for this organization.</td>
        </tr>
      );
    }

    switch (selectedCategory) {
      case 'devices':
        return (tableData as OrganizationDeviceData[]).map((device, index) => (
          <tr key={device.hardware_id + index}>
            <td>{device.hardware_id || '—'}</td>
            <td>{device.status_name || '—'}</td>
            <td>{device.region_name || '—'}</td>
            <td>{device.city_name || '—'}</td>
            <td>{device.facility_name || '—'}</td>
            <td>{formatDate(device.tagged_at)}</td>
            <td>
              <Link to={`/apps/device/${device.device_id}`} className="btn btn-primary btn-sm">
                View
              </Link>
            </td>
          </tr>
        ));
      case 'facilities':
        return (tableData as OrganizationFacilityData[]).map((facility, index) => (
          <tr key={facility.facility_id + index}>
            <td>{facility.facility_name || '—'}</td>
            <td>{facility.facility_id || '—'}</td>
            <td>{facility.region_name || '—'}</td>
            <td>{facility.city_name || '—'}</td>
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
              <option value="devices">Devices</option>
              <option value="facilities">Facilities</option>
            </Form.Select>
          </div>
          <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
            <div>
              <input type="search" className="form-control" placeholder='Search....' />
            </div>
            {/* Per page selector - Now visible for both as both APIs support pagination */}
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

        {/* Pagination Controls - Now visible for both as both APIs support pagination */}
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

export default OrganizationDevicesTable;