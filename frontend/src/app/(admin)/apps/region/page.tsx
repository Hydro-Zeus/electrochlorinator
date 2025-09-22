import { useState } from 'react';
import { Button, Col, Pagination, Row } from 'react-bootstrap';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import Head from './components/Head';
import Regions from './components/Regions';
import EditRegionModal from './components/EditRegionModal';

const RegionsPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 6,
    currentCount: 0,
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [lastUpdatedOn, setLastUpdatedOn] = useState<string | null>(null);

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: page }));
    }
  };

  // Create a refresh function to pass to Head
  const refreshRegions = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <>
      <PageBreadcrumb title="Regions" />
      {/* Pass totalItems to Head component for dynamic title */}
      <Head title={`Regions (${pagination.totalItems}+)`} lastUpdated={lastUpdatedOn} onCreated={refreshRegions} />
      <Regions
        currentPage={pagination.currentPage}
        perPage={pagination.perPage}
        setPagination={setPagination}
        setLastUpdated={setLastUpdatedOn}
        refreshTrigger={refreshTrigger}
        setEditModalOpen={setEditModalOpen}
        setSelectedRegion={setSelectedRegion}
      />
      {/* Pagination display similar to OrganizationsPage */}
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
      <EditRegionModal
        show={editModalOpen}
        onHide={() => {
          setEditModalOpen(false);
          setSelectedRegion(null);
        }}
        region={selectedRegion}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedRegion(null);
          refreshRegions();
        }}
      />
    </>
  );
};

export default RegionsPage;