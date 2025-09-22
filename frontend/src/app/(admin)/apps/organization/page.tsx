import { useEffect, useState } from 'react';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Button, Col, Pagination, Row } from 'react-bootstrap';
import Head from './components/Head';
import Organizations, { OrganizationData } from './components/Organizations';
import EditOrganizationModal from './components/EditOrganizationModal';

const OrganizationsPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 6,
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: page }));
    }
  };

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] = useState<OrganizationData | null>(null);
  const [lastUpdatedOn, setLastUpdatedOn] = useState<string | null>(null);

  const refreshDevices = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <>
      <PageBreadcrumb title="Organizations" />
      {/* Pass totalItems to Head component for dynamic title */}
      <Head title={`Organizations (${pagination.totalItems}+)`} lastUpdated={lastUpdatedOn} onCreated={refreshDevices} />
      <Organizations
        currentPage={pagination.currentPage}
        perPage={pagination.perPage} // Pass current perPage (which updates from API)
        setPagination={setPagination}
        refreshTrigger={refreshTrigger}
        setLastUpdated={setLastUpdatedOn}
        setSelectedOrganization={setSelectedOrganization}
        setEditModalOpen={setEditModalOpen}
      />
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
              {/* Ensure we render page numbers only if totalPages is valid */}
              {pagination.totalPages > 0 && [...Array(pagination.totalPages)].map((_, index) => (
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
      <EditOrganizationModal
        show={editModalOpen}
        onHide={() => setEditModalOpen(false)}
        organization={selectedOrganization}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedOrganization(null);
          refreshDevices();
        }}
      />

    </>
  );
};

export default OrganizationsPage;