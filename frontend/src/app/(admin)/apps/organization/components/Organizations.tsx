import { fetchAllOrganizations, exportOrganizations } from '@/api/adminApi'; // Import exportOrganizations
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import React, { useEffect, useState } from 'react';
import { Button, Card, CardBody, Col, ProgressBar, Row, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from "@/helpers/showToast"; // Assuming you have these toast helpers
import { useAuth } from '@/context/AuthContext';

// Define interface for Organization data based on the API response
export interface OrganizationData {
  id: string;
  name: string;
  address: string | null;
  email: string | null;
  phone_number: string | null;
  website: string | null;
  type_id: string;
  status_id: number;
  comments: string | null;
  created_at: string | null;
  last_updated_at: string | null;
  city_name: string | null;
  region_name: string | null;
  type_name: string;
  status_name: string;
  total_devices: string;
  total_facilities: string;
  region_id: string | null;   
  city_id: string | null;
}

// Define interface for Pagination data
export interface PaginationData {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

const Organizations = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  setSelectedOrganization,
  setEditModalOpen,
  setLastUpdated
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: PaginationData) => void;
  refreshTrigger: number;
  setSelectedOrganization: any,
  setEditModalOpen: any,
  setLastUpdated: (date: string | null) => void; 
}) => {
  const [organizations, setOrganizations] = useState<OrganizationData[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { getEntityStats, fetchAllEntity } = useAuth();

  // Helper function to format date and time in 'YY-MM-DD HH:MM AM/PM' format
  const formatUtcDateShort = (dateStr: string | null) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    const year = String(date.getUTCFullYear()).slice(2);
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    let hours = date.getUTCHours();
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedHours = String(hours).padStart(2, '0');
    return `${year}-${month}-${day} ${formattedHours}:${minutes} ${ampm}`;
  };

  const getOrganization = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllOrganizations(page, perPage);
      console.log("res===>", res);

      const { organizations: fetchedOrganizations, pagination,last_updated_on } = res.data;

      setOrganizations(fetchedOrganizations || []);
      setPagination(pagination);
      setLastUpdated(last_updated_on || null);

    } catch (err) {
      console.error("Fetch Organizations Error:", err);
      showErrorToast(
        "Error",
        (err as any)?.response?.data?.message || "Failed to fetch organizations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrganization(currentPage);
    fetchAllEntity()
  }, [currentPage, perPage, refreshTrigger]);

  // Handle Export Data click for Organizations
  const handleExportData = async () => {
    try {
      const response = await exportOrganizations();

      const contentDisposition = response.headers["content-disposition"];
      let filename = `organizations_data.xlsx`; // Default filename updated to .xlsx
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
        "Organization data exported successfully!"
      );
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message ||
        "Failed to export organization data."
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

  const exportPdf = () => {
    alert("Export Pdf functionality to be implemented.");
  };

  // The existing exportExcel is now replaced by handleExportData for actual Excel/CSV download
  // You can rename exportExcel to handleExportData or create a new button
  const exportExcel = () => {
    handleExportData(); // Call the new export function
  };

  const { userPermissions } = useAuth();

  const canModifyOrg = userPermissions.includes('all') || userPermissions.includes('modify_organization')

  return (
    <>
      <Row>
        <Col lg={12}>
          <div className="card">
            <div className="card-body">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
                <div>
                  <h4 className="header-title">Organization List ({getEntityStats?.totalOrganization})</h4>
                  <p>Track and manage all organizations in real time</p>
                </div>
                <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
                  <div>
                    <input type="search" className="form-control" placeholder='Search....' />
                  </div>
                </div>
                <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                  <button type="button" className="btn btn-outline-primary w-100 w-md-auto" onClick={exportPdf}><IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter</button>
                  <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={handleExportData}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></button> {/* Changed onClick to handleExportData */}
                </div>
              </div>
              <div className="table-responsive"> {/* Changed from table-responsive-sm to table-responsive for broader scrollability */}
                <Table className="mb-0">
                  <thead className='table-light'>
                    <tr>
                      <th style={{ whiteSpace: 'nowrap' }}>Name</th>
                      {/* <th style={{ whiteSpace: 'nowrap' }}>Organization ID</th> */}
                      <th style={{ whiteSpace: 'nowrap' }}>Region</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Facilities Count</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Devices Count</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Created On</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Last Updated On</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizations.length > 0 ? (
                      organizations.map((organization) => {
                        return (
                          <tr key={organization.id}>
                            <td className="table-user" style={{ whiteSpace: 'nowrap' }}>
                              {organization.name}
                            </td>
                            {/* <td style={{ whiteSpace: 'nowrap' }}>{organization.id}</td> */}
                            <td style={{ whiteSpace: 'nowrap' }}>{organization.region_name || '—'}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>{organization.total_facilities || '0'}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>{organization.total_devices || '0'}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>{formatUtcDateShort(organization.created_at)}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>{formatUtcDateShort(organization.last_updated_at)}</td>
                            <td style={{ whiteSpace: 'nowrap' }} className={
                            organization.status_name === 'Active'
                              ? "device-active"
                              : "device-inactive"
                          }>{organization.status_name}</td>
                            <td className="text-center text-muted" style={{ whiteSpace: 'nowrap' }}>
                              <div className='d-flex'>
                                <Link to={`/apps/organizations/${organization.id}`} className="btn btn-primary me-2">
                                  View Organization
                                </Link>
                                {
                                  canModifyOrg && (
                                    <Button
                                      className="link-reset fs-20 p-1 btn"
                                      onClick={() => {
                                        setSelectedOrganization(organization);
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
                        <td colSpan={8} className="text-center">No organizations found.</td> {/* Updated colspan */}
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

export default Organizations;