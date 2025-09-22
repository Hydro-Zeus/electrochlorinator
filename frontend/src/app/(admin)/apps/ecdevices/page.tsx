import { useEffect, useState } from 'react';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Button, Col, Pagination, Row } from 'react-bootstrap';
import Head from './components/Head';
import Devices from './components/Devices';
import EditDeviceModal from './components/EditDeviceModal';

const DevicesPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 10,
  });

  const [isTagged, setIsTagged] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [lastUpdatedOn, setLastUpdatedOn] = useState<string | null>(null);

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: page }));
    }
  };

  const refreshDevices = () => setRefreshTrigger(prev => prev + 1);
  return (
    <>
      <PageBreadcrumb title="Devices" />
      <Head lastUpdated={lastUpdatedOn} onCreated={refreshDevices} />

      <Devices
        currentPage={pagination.currentPage}
        perPage={pagination.perPage}
        setPagination={setPagination}
        setLastUpdated={setLastUpdatedOn}
        refreshTrigger={refreshTrigger}
        isTagged={isTagged}
        setIsTagged={setIsTagged}
        setEditModalOpen={setEditModalOpen}
        setSelectedDevice={setSelectedDevice}
      />

      <Row className="mb-3">
        <Col sm={12}>
          <div className="d-flex justify-content-center">
            <Pagination className="pagination-boxed mb-sm-0 d-flex align-items-center gap-2">
              <Button
                disabled={pagination.currentPage === 1}
                onClick={() => handlePageClick(pagination.currentPage - 1)}
              >
                <IconifyIcon icon="lsicon:arrow-left-filled" className="fs-3" /> Previous
              </Button>

              {[...Array(pagination.totalPages)].map((_, index) => {
                const isActive = pagination.currentPage === index + 1;
                return (
                  <Button
                    key={index}
                    onClick={() => handlePageClick(index + 1)}
                    className={`ms-0 ${isActive ? 'active-page' : 'inactive-page'}`}
                  >
                    {index + 1}
                  </Button>
                );
              })}

              <Button
                disabled={pagination.currentPage === pagination.totalPages}
                onClick={() => handlePageClick(pagination.currentPage + 1)}
              >
                Next <IconifyIcon icon="lsicon:arrow-right-filled" className="fs-3" />
              </Button>
            </Pagination>
          </div>
        </Col>
      </Row>
      <EditDeviceModal
        show={editModalOpen}
        onHide={() => {
          setEditModalOpen(false);
          setSelectedDevice(null);
        }}
        device={selectedDevice}
        onSuccess={() => {
          setEditModalOpen(false);
          setSelectedDevice(null);
          refreshDevices();
        }}
      />
    </>
  );
};

export default DevicesPage;
