import { useEffect, useState } from 'react';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Button, Col, Pagination, Row } from 'react-bootstrap';
import Head from './components/Head';
import Devices from './components/RegisterDevices';

const DevicesPage = () => {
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
  const refreshDevices = () => {
    setRefreshTrigger((prev) => prev + 1);
  };
  return (
    <>
      <PageBreadcrumb title="Devices" />
      <Head onCreated={refreshDevices} />
      <Devices
        currentPage={pagination.currentPage}
        perPage={pagination.perPage}
        setPagination={setPagination}
        refreshTrigger={refreshTrigger} />
      <Row className="mb-3">
        <Col sm={12}>
          {/* Centered the pagination using d-flex and justify-content-center */}
          <div className="d-flex justify-content-center ">
            <Pagination className="pagination-boxed mb-sm-0 d-flex align-items-center gap-2">
              {/* Prev Button */}
              <Button
                disabled={pagination.currentPage === 1}
                onClick={() => handlePageClick(pagination.currentPage - 1)}
              >
                <IconifyIcon icon="lsicon:arrow-left-filled" className='fs-3'/> Previous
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
                Next <IconifyIcon icon="lsicon:arrow-right-filled" className='fs-3'/>
              </Button>
            </Pagination>
          </div>
        </Col>
      </Row>
    </>
  );
};

export default DevicesPage;