import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Col, Row, Spinner, Alert, Container } from 'react-bootstrap';
import { showErrorToast } from '@/helpers/showToast';
import { fetchDeviceDetails } from '@/api/adminApi';
import ComponentContainerCard from '@/components/ComponentContainerCard';
import ReactApexChart from 'react-apexcharts';
import { dateTimeChartChartOpts, splineChartOpts } from './data';

interface DeviceDetailData {
  _id: string;
  name: string;
  deviceId: string;
  description: string;
  regionId: { name: string };
  facilityId: { name: string };
  locationId: { name: string };
  categoryId: { name: string };
  subcategoryId: { name: string };
}

const SplineArea = () => (
  <Card className="mb-4 shadow-sm border-0">
    <Card.Header className="bg-light fw-semibold">Spline Area Chart</Card.Header>
    <Card.Body>
      <ReactApexChart
        height={360}
        options={splineChartOpts}
        series={splineChartOpts.series}
        type="area"
        className="apex-charts"
      />
    </Card.Body>
  </Card>
);

const DatetimeChart = () => (
  <Card className="shadow-sm border-0">
    <Card.Header className="bg-light d-flex justify-content-between align-items-center fw-semibold">
      <span>Area Chart – Datetime X-axis</span>
      <div className="d-flex gap-2">
        <button className="btn btn-sm btn-outline-secondary">1M</button>
        <button className="btn btn-sm btn-outline-secondary">6M</button>
        <button className="btn btn-sm btn-outline-secondary active">1Y</button>
        <button className="btn btn-sm btn-outline-secondary">YTD</button>
        <button className="btn btn-sm btn-outline-secondary">ALL</button>
      </div>
    </Card.Header>
    <Card.Body>
      <ReactApexChart
        height={350}
        options={dateTimeChartChartOpts}
        series={dateTimeChartChartOpts.series}
        type="area"
        className="apex-charts"
      />
    </Card.Body>
  </Card>
);

const DeviceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [device, setDevice] = useState<DeviceDetailData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchDeviceDetail = async () => {
      try {
        const response = await fetchDeviceDetails(id);
        setDevice(response.data);
      } catch (err: any) {
        setError('Failed to fetch device details');
        showErrorToast('Error', err?.response?.data?.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDeviceDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="mt-4">
        <Alert variant="danger">{error || 'Device not found.'}</Alert>
      </div>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="g-4">
        {/* Device Info */}
        <Col md={4}>
          <Card className="shadow-sm border-0 rounded-3">
            <Card.Header className="bg-primary text-white fw-semibold">Device Details</Card.Header>
            <Card.Body className="small">
              <p><strong>Name:</strong> {device.name}</p>
              <p><strong>Device ID:</strong> {device.deviceId}</p>
              <p><strong>Region:</strong> {device.regionId?.name}</p>
              <p><strong>Facility:</strong> {device.facilityId?.name}</p>
              <p><strong>Location:</strong> {device.locationId?.name}</p>
              <p><strong>Category:</strong> {device.categoryId?.name}</p>
              <p><strong>Subcategory:</strong> {device.subcategoryId?.name}</p>
              <p><strong>Description:</strong><br />{device.description}</p>
            </Card.Body>
          </Card>
        </Col>

        {/* Charts */}
        <Col md={8}>
          <SplineArea />
          <DatetimeChart />
        </Col>
      </Row>
    </Container>
  );
};

export default DeviceDetail;
