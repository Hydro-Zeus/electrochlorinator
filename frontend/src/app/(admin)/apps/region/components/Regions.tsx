import { exportRegions, fetchAllRegions } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import React, { useEffect, useState } from 'react';
import { Button, Col, Row, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

// Define interface for Region data
export interface RegionData {
  _id: string;
  id: string;
  name: string;
  total_cities: number;
  total_orgs: number;
  total_facility: number;
  total_device: number;
  created_at: string | null;
  last_updated_at: string | null;
}

// Define interface for Pagination data (consistent with Organizations)
export interface PaginationData {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
  currentCount: number;
}

const Regions = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  setEditModalOpen,
  setSelectedRegion,
  setLastUpdated,
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: PaginationData) => void;
  refreshTrigger: number,
  setEditModalOpen: any,
  setSelectedRegion: any,
  setLastUpdated: (date: string | null) => void; 
}) => {
  const [regions, setRegions] = useState<RegionData[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { getEntityStats, userPermissions, fetchAllEntity } = useAuth();

  const getRegions = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllRegions(page, perPage);
      // Destructure directly from res.data for clarity
      const { regions: fetchedRegions, pagination,last_updated_on } = res.data;

      setRegions(fetchedRegions || []);
      // Update pagination in the parent component
      setPagination(pagination);
      setLastUpdated(last_updated_on || null);
    } catch (err) {
      console.error('Fetch Regions Error:', err);
      setRegions([]);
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
    getRegions(currentPage);
    fetchAllEntity();
  }, [currentPage, perPage, refreshTrigger]);

  // Helper function to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleExportData = async () => {
    try {
      const response = await exportRegions();

      const contentDisposition = response.headers["content-disposition"];
      let filename = `regions_data.xlsx`; // Default filename updated to .xlsx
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
        "Regions data exported successfully!"
      );
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message ||
        "Failed to export regions data."
      );
    }
  };


  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const canModifyRegion = userPermissions.includes('all') || userPermissions.includes('modify_region')

  return (
    <Row>
      <Col lg={12}>
        <div className="card">
          <div className="card-body">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
              <div>
                <h4 className="header-title">Region List ({getEntityStats?.totalRegion})</h4>
                <p>Track and manage all regions in real time</p>
              </div>
              <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
                <div>
                  <input type="search" className="form-control" placeholder='Search....' />
                </div>
              </div>
              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <button type="button" className="btn btn-outline-primary w-100 w-md-auto"><IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter</button>
                <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={handleExportData}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></button>
              </div>
            </div>
            <div className="table-responsive-sm">
              <Table className="mb-0">
                <thead className='table-light'>
                  <tr>
                    <th>Name</th>
                    {/* <th>Region ID</th> */}
                    <th>Cities</th>
                    <th>Organization</th>
                    <th>Facility</th>
                    <th>Devices</th>
                    <th>Created On</th>
                    <th>Last Updated On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {regions.length > 0 ? (
                    regions.map((region) => (
                      <tr key={region._id}> {/* Use unique _id as key */}
                        <td className="table-user">
                          {region.name}
                        </td>
                        {/* <td>{region.id}</td> */}
                        <td>{region.total_cities || '0'}</td>
                        <td>{region.total_orgs || '0'}</td>
                        <td>{region.total_facility || '0'}</td> {/* Assuming total_facilities from API */}
                        <td>{region.total_device || '0'}</td> {/* Assuming total_devices from API */}
                        <td>{formatDate(region.created_at)}</td>
                        <td>{formatDate(region.last_updated_at)}</td>

                        <td className="text-center text-muted">
                          <div className='d-flex'>
                            <Link to={`/apps/regions/${region.id}`} className="btn btn-primary me-2">
                              View Region
                            </Link>
                            {
                              canModifyRegion && (
                                <button
                                  className="link-reset fs-20 p-1 btn btn-link"
                                  onClick={() => {
                                    setSelectedRegion(region);
                                    setEditModalOpen(true);
                                  }}
                                >
                                  <IconifyIcon icon="lucide:edit" />
                                </button>
                              )
                            }
                            {/* You can add a delete button here if needed */}
                            {/* <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => console.log('Delete', region._id)}
                            >
                              Delete
                            </Button> */}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="text-center">No regions found.</td> {/* Adjusted colspan */}
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </div>
        </div>
      </Col>
    </Row>
  );
};

export default Regions;