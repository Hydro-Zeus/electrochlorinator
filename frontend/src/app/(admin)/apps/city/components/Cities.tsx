import { exportCities, fetchAllCities } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import React, { useEffect, useState } from 'react';
import { Button, Col, Row, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

export interface CityData {
  _id: string;
  id: string;
  name: string;
  region_name?: string;
  total_organizations: number;
  total_facilities: number; // Assuming API provides this
  total_devices: number; // Assuming API provides this
  created_at: string | null;
  last_updated_at: string | null;
}

// Define interface for Pagination data (consistent with other sections)
export interface PaginationData {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
  currentCount: number;
}

const Cities = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  onEdit,
  setLastUpdated,
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: PaginationData) => void;
  refreshTrigger: number,
  onEdit: any,
  setLastUpdated: (date: string | null) => void; 
}) => {
  const [cities, setCities] = useState<CityData[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { getEntityStats, userPermissions, fetchAllEntity } = useAuth();

  const getCities = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllCities(page, perPage);
      // Destructure directly from res.data for clarity
      const { cities: fetchedCities, pagination,last_updated_on  } = res.data;

      setCities(fetchedCities || []);
      // Update pagination in the parent component
      setPagination(pagination);
      setLastUpdated(last_updated_on || null);
    } catch (err) {
      setCities([]);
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
    getCities(currentPage);
    fetchAllEntity()
  }, [currentPage, perPage, refreshTrigger]);

  // Helper function to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const exportPdf = () => {
    alert("Export Pdf functionality for Cities to be implemented.");
  };

  const exportCityExcel = async () => {
    try {
      const response = await exportCities();

      const contentDisposition = response.headers["content-disposition"];
      let filename = "cities_data.xlsx"; // default filename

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

      showSuccessToast("Success", "City data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export city data."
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

  const canModifyCity = userPermissions.includes('all') || userPermissions.includes('modify_city')
  return (
    <Row>
      <Col lg={12}>
        <div className="card">
          <div className="card-body">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
              <div>
                <h4 className="header-title">City List ({getEntityStats?.totalCity})</h4>
                <p>Track and manage all cities in real time</p>
              </div>
              <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
                <div>
                  <input type="search" className="form-control" placeholder='Search....' />
                </div>
              </div>
              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <button type="button" className="btn btn-outline-primary w-100 w-md-auto" onClick={exportPdf}><IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter</button>
                <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={exportCityExcel}>Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' /></button>
              </div>
            </div>
            <div className="table-responsive-sm">
              <Table className="mb-0">
                <thead className='table-light'>
                  <tr>
                    <th>Name</th>
                    {/* <th>City ID</th> */}
                    <th>Region</th>
                    <th>Organizations</th>
                    <th>Facilities</th>
                    <th>Devices</th>
                    <th>Created On</th>
                    <th>Last Updated On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cities.length > 0 ? (
                    cities.map((city) => (
                      <tr key={city._id}> {/* Use unique _id as key */}
                        <td className="table-user">
                          {city.name}
                        </td>
                        {/* <td>{city.id}</td> */}
                        <td>{city.region_name || '—'}</td> {/* Assuming region_name from API */}
                        <td>{city.total_organizations || '0'}</td> {/* Assuming total_organizations from API */}
                        <td>{city.total_facilities || '0'}</td> {/* Assuming total_facilities from API */}
                        <td>{city.total_devices || '0'}</td> {/* Assuming total_devices from API */}
                        <td>{formatDate(city.created_at)}</td>
                        <td>{formatDate(city.last_updated_at)}</td>

                        <td className="text-center text-muted">
                          <div className='d-flex'>
                            <Link to={`/apps/cities/${city.id}`} className="btn btn-primary me-2">
                              View City
                            </Link>
                            {
                              canModifyCity && (
                                <button className="btn btn-outline-secondary btn-sm" onClick={() => onEdit(city)}>
                                  <IconifyIcon icon="mdi:pencil" />
                                </button>
                              )
                            }
                            {/* You can add a delete button here if needed */}
                            {/* <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => console.log('Delete', city._id)}
                            >
                              Delete
                            </Button> */}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="text-center">No cities found.</td> {/* Adjusted colspan */}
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

export default Cities;