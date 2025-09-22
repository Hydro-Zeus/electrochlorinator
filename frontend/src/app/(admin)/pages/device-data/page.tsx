
import { useState } from 'react';
import { Col, Pagination, Row } from 'react-bootstrap';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import Head from './components/Head';
import DeviceData from './components/DeviceData';

const DeviceDataPage = () => {
  const [pagination, setPagination] = useState({
    totalItems: 0,
    currentPage: 1,
    totalPages: 1,
    perPage: 6,
    currentCount: 0,
  });

  return (
    <>
      <PageBreadcrumb title="Device Data" />
      <Head/>
      <DeviceData/>
    </>
  );
};

export default DeviceDataPage;