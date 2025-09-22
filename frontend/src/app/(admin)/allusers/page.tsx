import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Button, Col, Pagination, Row } from 'react-bootstrap';
import Head from './components/Head';
import Users from './components/Users';

const DevicesPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 6,
  });

  const [isTagged, setIsTagged] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Get URL search params
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const roleNameParam = searchParams.get('roleName');

  // State to pass initial role filter to Users component
  const [initialRoleFilter, setInitialRoleFilter] = useState<{
    roleId: number | null;
    roleName: string | null;
  }>({
    roleId: null,
    roleName: null
  });

  // Check for role filter in URL params on component mount
  useEffect(() => {
    if (roleParam && roleNameParam) {
      setInitialRoleFilter({
        roleId: parseInt(roleParam),
        roleName: decodeURIComponent(roleNameParam)
      });
    }
  }, [roleParam, roleNameParam]);

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: page }));
    }
  };

  const refreshDevices = () => setRefreshTrigger(prev => prev + 1);

  return (
    <>
      <PageBreadcrumb title="Users" />
      <Head onCreated={refreshDevices} />

      <Users
        currentPage={pagination.currentPage}
        perPage={pagination.perPage}
        setPagination={setPagination}
        refreshTrigger={refreshTrigger}
        isTagged={isTagged}
        setIsTagged={setIsTagged}
        initialRoleFilter={initialRoleFilter}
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

              {[...Array(pagination.totalPages)].map((_, index) => (
                <Button
                  key={index}
                  active={pagination.currentPage === index + 1}
                  onClick={() => handlePageClick(index + 1)}
                  className="ms-0"
                >
                  {index + 1}
                </Button>
              ))}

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
    </>
  );
};

export default DevicesPage;
