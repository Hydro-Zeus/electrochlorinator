import React, { useEffect, useState } from 'react';
import { Card, Table, Spinner, Alert, Button } from 'react-bootstrap'; // Removed Col, Row as they might be handled by parent
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { fetchFacilityDevices, exportFacilityDevices } from '@/api/adminApi'; // Import new API calls
import { Link } from 'react-router-dom'; // For the View button
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";

// Define interface for Device data from get-facility-devices API
export interface FacilityDeviceData {
  device_name: string;
  device_id: string;
  organization_name: string | null;
  region_name: string | null;
  status_name: string | null;
  city_name: string | null;
  tagged_at: string;
}

interface FacilityDevicesTableProps {
  facilityId: string; // Facility ID will be passed as a prop
}

const FacilityDevicesTable: React.FC<FacilityDevicesTableProps> = ({ facilityId }) => {
  const [devices, setDevices] = useState<FacilityDeviceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!facilityId) {
      setError("Facility ID is missing.");
      setLoading(false);
      return;
    }

    const getFacilityDevices = async () => {
      setLoading(true);
      try {
        const res = await fetchFacilityDevices(facilityId);
        setDevices(res.data || []); // Assuming res.data directly contains the array
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch facility devices:", err);
        setError(err?.response?.data?.message || "Failed to load devices for this facility.");
        showErrorToast(
          "Error",
          err?.response?.data?.message || "Failed to load devices."
        );
      } finally {
        setLoading(false);
      }
    };

    getFacilityDevices();
  }, [facilityId]); // Depend on facilityId

  // Handle Export Data click for Facility Devices
  const handleExportDevicesData = async () => {
    if (!facilityId) {
      showErrorToast("Error", "Facility ID not found for export.");
      return;
    }
    try {
      const response = await exportFacilityDevices(facilityId);

      const contentDisposition = response.headers["content-disposition"];
      let filename = `facility_${facilityId}_devices.xlsx`; // Updated default to .xlsx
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
        "Facility device data exported successfully!"
      );
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message ||
        "Failed to export facility device data."
      );
    }
  };

  // Helper function to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </div>
    );
  }

  return (
    <Card className="shadow-sm border-0 mb-4">
      <Card.Body>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
          <div>
            <select name="" id="" className="form-select">
              <option value="devices">Devices</option>
              {/* Removed Facilities option as this table is specifically for devices */}
            </select>
          </div>
          <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
            <div>
              <input type="search" className="form-control" placeholder='Search....' />
            </div>
          </div>
          <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
            <Button variant="outline-primary"><IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter</Button>
            <Button variant="primary" onClick={handleExportDevicesData}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></Button>
          </div>
        </div>
        <div className="table-responsive-sm">
          <Table className="mb-0">
            <thead className='table-light'>
              <tr>
                <th>Device Name</th> {/* Changed from Device ID to Device Name */}
                <th>Status</th>
                <th>Organization</th> {/* Added Organization column */}
                <th>Region</th>
                <th>City</th>
                <th>Tagged on</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {devices.length > 0 ? (
                devices.map((device, index) => (
                  <tr key={device.device_name + index}> {/* Using device_name + index as key */}
                    <td>{device.device_name || '—'}</td>
                    <td>{device.status_name || '—'}</td>
                    <td>{device.organization_name || '—'}</td> {/* Display Organization Name */}
                    <td>{device.region_name || '—'}</td>
                    <td>{device.city_name || '—'}</td>
                    <td>{formatDate(device.tagged_at)}</td>
                    <td>
                      <Link to={`/apps/device/${device.device_id}`} className="btn btn-primary btn-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center">No devices found for this facility.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card.Body>
    </Card>
  );
};

export default FacilityDevicesTable;