import { useState } from 'react';
import { Button, Col, Pagination, Row } from 'react-bootstrap';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import Head from './components/Head'; // Assuming this Head component is generic for all sections
import Cities from './components/Cities'; // Renamed Locations to Cities for clarity
import EditCityModal from './components/EditCityModal';

const CitiesPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 6,
    currentCount: 0,
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editCityModalOpen, setEditCityModalOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(null);
  const [lastUpdatedOn, setLastUpdatedOn] = useState<string | null>(null);


  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: page }));
    }
  };

  // Create a refresh function to pass to Head
  const refreshCities = () => { // Renamed refreshLocations to refreshCities
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <>
      <PageBreadcrumb title="Cities" /> {/* Updated title */}
      {/* Pass totalItems to Head component for dynamic title */}
      <Head title={`Cities (${pagination.totalItems}+)`} lastUpdated={lastUpdatedOn} onCreated={refreshCities} />
      <Cities
        currentPage={pagination.currentPage}
        perPage={pagination.perPage}
        setPagination={setPagination}
        setLastUpdated={setLastUpdatedOn}
        refreshTrigger={refreshTrigger}
        onEdit={city => {
          setSelectedCity(city);
          setEditCityModalOpen(true);
        }}
      />
      {/* Pagination display similar to OrganizationsPage and RegionsPage */}
      {pagination.totalPages > 0 && ( // Only show pagination if there are total pages
        <Row className="mb-3">
          <Col sm={12}>
            <div className="d-flex justify-content-center">
              <Pagination className="pagination-boxed mb-sm-0 d-flex align-items-center gap-2">
                {/* Prev Button */}
                <Button
                  disabled={pagination.currentPage === 1}
                  onClick={() => handlePageClick(pagination.currentPage - 1)}
                >
                  <IconifyIcon icon="lsicon:arrow-left-filled" className='fs-3' /> Previous
                </Button>

                {/* Page Numbers */}
                {[...Array(pagination.totalPages)].map((_, index) => (
                  <Button
                    key={index}
                    active={pagination.currentPage === index + 1}
                    onClick={() => handlePageClick(index + 1)}
                    className='ms-0'
                  >
                    {index + 1}
                  </Button>
                ))}

                {/* Next Button */}
                <Button
                  disabled={pagination.currentPage === pagination.totalPages}
                  onClick={() => handlePageClick(pagination.currentPage + 1)}
                >
                  Next <IconifyIcon icon="lsicon:arrow-right-filled" className='fs-3' />
                </Button>
              </Pagination>
            </div>
          </Col>
        </Row>
      )}

      <EditCityModal
        show={editCityModalOpen}
        onHide={() => {
          setEditCityModalOpen(false);
          setSelectedCity(null);
        }}
        city={selectedCity}
        onSuccess={() => {
          setEditCityModalOpen(false);
          setSelectedCity(null);
          refreshCities();
        }}
      />
    </>
  );
};

export default CitiesPage;