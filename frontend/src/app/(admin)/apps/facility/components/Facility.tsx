import { fetchAllFacilities, exportFacilities } from '@/api/adminApi'; // Import exportFacilities
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import React, { useEffect, useState } from 'react';
import { Button, Card, CardBody, Col, Row, Spinner, Table, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from "@/helpers/showToast"; // Assuming these toast helpers exist
import { useAuth } from '@/context/AuthContext';

// Define a more specific interface for facility data with joined names
interface FacilityDisplayData {
  id: string; // facility_id
  name: string;
  address: string;
  email: string;
  phone_number: string;
  point_of_contact?: string;
  website?: string;
  status_id: number;
  comments?: string;
  created_at: string; // Assuming string format from DB
  last_updated_at?: string; // Assuming string format from DB
  organization_id: string;
  region_id: string;
  city_id: string;
  status_name: string;      // From status_type join
  organization_name: string; // From organization join
  region_name: string;      // From region join
  city_name: string;        // From city join
  device_count: number;     // Placeholder for devices count (assuming backend provides it)
}

const Facilities = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  setSelectedFacility,
  setEditModalOpen,
  setLastUpdated
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number,
  setSelectedFacility: any,
  setEditModalOpen: any,
  setLastUpdated: (date: string | null) => void; 
}) => {
  const [facilities, setFacilities] = useState<FacilityDisplayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalFacilities, setTotalFacilities] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { getEntityStats, userPermissions, fetchAllEntity } = useAuth();

  const getFacilities = async (page = 1, query = '') => {
    setLoading(true);
    try {
      const res = await fetchAllFacilities(page, perPage, query);
      console.log("Facilities API response:", res);
      const fetched = res.data?.facilities || [];

      setFacilities(fetched);
      setTotalFacilities(res.data.pagination?.totalItems || 0);
      setPagination(res.data.pagination);
      setLastUpdated(res.data.last_updated_on || null);
    } catch (err: any) { // Added type any for error handling
      console.error('Fetch Facilities Error:', err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to load facilities."
      );
      setFacilities([]);
      setTotalFacilities(0);
      setPagination({
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        perPage,
        currentCount: 0,
      });
      setLastUpdated(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      getFacilities(currentPage, searchQuery);
      fetchAllEntity()
    }, 300);
    return () => {
      clearTimeout(handler);
    };
  }, [currentPage, perPage, refreshTrigger, searchQuery]);

  // Handle Export Data click for Facilities
  const handleExportData = async () => {
    try {
      const response = await exportFacilities();

      const contentDisposition = response.headers["content-disposition"];
      let filename = `facilities_data.xlsx`; // Default filename changed to .xlsx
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

      showSuccessToast("Success", "Facility data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message ||
        "Failed to export facility data."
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

  const canModifyFacility = userPermissions.includes('all') || userPermissions.includes('modify_facility');

  return (
    <>
      <Row>
        <Col lg={12}>
          <div className="card">
            <div className="card-body">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
                <div>
                  <h4 className="header-title">Facility List ({getEntityStats?.totalFacilities})</h4>
                  <p>Track and manage all facilities in real time</p>
                </div>
                <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
                  <div>
                    <Form.Control
                      type="search"
                      placeholder='Search...'
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className='rounded'
                    />
                  </div>
                </div>
                <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                  <button type="button" className="btn btn-outline-primary w-100 w-md-auto" ><IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter</button>
                  <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={handleExportData}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></button> {/* Changed onClick to handleExportData */}
                </div>
              </div>
              <div className="table-responsive-sm">
                <Table className="mb-0">
                  <thead className='table-light'>
                    <tr>
                      <th>Name</th>
                     
                      <th>Organization</th>
                      <th>City</th>
                      <th>Region</th>
                      <th>Devices</th>
                      <th>Created On</th>
                      <th>Updated On</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {facilities.length > 0 ? (
                      facilities.map((facility) => {
                        return (
                          <tr key={facility.id}>
                            <td className="table-user">
                              {facility.name}
                            </td>
                            <td>{facility.organization_name}</td>
                            <td>{facility.city_name}</td>
                            <td>{facility.region_name}</td>
                            <td>{facility.device_count || 0}</td>
                            <td>{formatDate(facility.created_at)}</td>
                            <td>{formatDate(facility.last_updated_at)}</td>

                            <td className="text-center text-muted">
                              <div className='d-flex'>
                                <Link to={`/apps/facilities/${facility.id}`} className="btn btn-primary me-2">
                                  View Facility
                                </Link>
                                {
                                  canModifyFacility && (
                                    <Button
                                      className="link-reset fs-20 p-1 btn btn-link"
                                      onClick={() => {
                                        setSelectedFacility(facility);
                                        setEditModalOpen(true);
                                      }}
                                    >
                                      <IconifyIcon icon="lucide:edit" />
                                    </Button>
                                  )
                                }
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={9} className="text-center">No facilities found.</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </>
  );
};

export default Facilities;