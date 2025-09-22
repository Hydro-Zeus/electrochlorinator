import React from 'react';
import {
  Card,
  Col,
  Row,
  Container,
  Table,
  Button,
  Nav,
  Form,
  InputGroup,
  Dropdown,
} from 'react-bootstrap';
import ReactApexChart from 'react-apexcharts';
import {
  Icon
} from '@iconify/react';
// import mapImage from './map_placeholder.png'; // No longer needed if using an embedded map

// --- Helper Functions ---

/**
 * Displays a value or a dash if the value is null, empty string, or undefined.
 * @param {any} value - The value to display.
 * @returns {string} The string representation of the value or '—'.
 */
const showValue = (value) => (value === null || value === '' || typeof value === 'undefined' ? '—' : String(value));

/**
 * Hides part of a device ID for display purposes.
 * @param {string} id - The full device ID.
 * @returns {string} The masked device ID.
 */
const maskDeviceId = (id) => {
  if (!id || id.length < 9) return id; // Return as is if too short to mask meaningfully
  return `${id.substring(0, 5)}*****${id.substring(id.length - 4)}`;
};

// --- Static Data ---

const deviceInfo = {
  printed_by: 'USER@EMAIL.COM',
  device_id: 'RGHXN54GHXN54',
  organization_name: 'Kyndryl Corp',
  facility_name: 'RG_NORTH',
  region_name: 'RIO-NORTH',
  city_name: 'MUMBAI',
  created_at: '01-01-2023 12:00',
  last_updated_at: '01-01-2023 15:30',
  latitude: '23.567N',
  longitude: '72.345E',
  model: 'Ecolab',
  brand: 'ZORA',
};

const historicalData = [{
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, {
  created_at: '2025-07-21 00:00 AM',
  'Device ID': maskDeviceId('BGD123456789'),
  S11: '0.2',
  S12: '0.2',
  S13: '0.2',
  S14: '0.2',
  S15: '0.2',
  S16: '0.2',
  S17: '0.2',
  S18: '0.2',
  S19: '0.2',
  R1: '0.2',
  R2: '0.2',
  R3: '0.2',
  R4: '0.2',
  R5: '0.2',
  R6: '0.2',
  R7: '0.2',
  R8: '0.2',
  P_D_GW: '0.2',
  P_D_SW: '0.2',
  RS_GW: '0.2',
  RS_SW: '0.2',
  T1: '0.2',
  T2: '0.2',
  CO: '0.2',
}, ];

// --- SplineArea Chart Component ---

const SplineAreaChart = () => {
  const chartSeries = [{
    name: 'Metric 1',
    data: [31, 40, 28, 51, 42, 109, 100, 110, 90, 80, 120, 130]
  }, {
    name: 'Metric 2',
    data: [11, 32, 45, 32, 34, 52, 41, 55, 60, 48, 65, 70]
  }, {
    name: 'Metric 3',
    data: [20, 25, 30, 40, 35, 50, 45, 38, 42, 58, 62, 55]
  }, {
    name: 'Metric 4',
    data: [5, 15, 20, 25, 30, 35, 40, 30, 25, 20, 15, 10]
  }, {
    name: 'Metric 5',
    data: [10, 8, 12, 18, 22, 28, 25, 30, 35, 40, 45, 50]
  }, ];

  const chartOptions = {
    chart: {
      height: 350,
      type: 'area',
      toolbar: {
        show: false
      },
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: 'smooth'
    },
    xaxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    tooltip: {
      x: {
        format: 'dd/MM/yy HH:mm'
      },
    },
    colors: ['#88B04B', '#FF6F61', '#4D4D4D', '#C06C84', '#6C5B7B'],
  };

  return (
    <Card className="mb-4 shadow-sm border-0">
      <Card.Header className="bg-light fw-semibold d-flex justify-content-between align-items-center">
        <h5 className="mb-0">RAW DATA VISUALIZATION</h5>
        <div className="d-flex gap-2">
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" id="dropdown-all" size="sm">
              All
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item href="#/action-1">Option 1</Dropdown.Item>
              <Dropdown.Item href="#/action-2">Option 2</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" id="dropdown-all-charts" size="sm">
              All Charts
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item href="#/chart-a">Chart A</Dropdown.Item>
              <Dropdown.Item href="#/chart-b">Chart B</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          <Button variant="outline-secondary" size="sm">Real Time</Button>
          <Button variant="secondary" size="sm">Historical</Button>
          <Button variant="primary" size="sm">Export Chart</Button>
        </div>
      </Card.Header>
      <Card.Body>
        <ReactApexChart height={350} options={chartOptions} series={chartSeries} type="area" />
      </Card.Body>
    </Card>
  );
};

// --- Main DeviceAnalytics Component ---

export default function DeviceAnalytics() {
  return (
    <Container fluid className="py-4">
      {/* Top Header and Navigation */}
      <Row className="mb-4 align-items-center">
        <Col xs={12}>
          <Card className="bg-transparent border-0">
            <Card.Header className="d-flex justify-content-between align-items-center bg-white border-bottom py-3 px-4">
              <Nav className="gap-2 align-items-center">
                <Nav.Link href="#dashboard" className="text-dark fw-bold fs-6 p-0">
                  Dashboard
                </Nav.Link>
                <span className="text-muted">/</span>
                <Nav.Link href="#devices" className="text-dark fw-bold fs-6 p-0">
                  Device
                </Nav.Link>
                <span className="text-muted">/</span>
                <Nav.Link href="#live-data" className="text-primary fw-bold fs-6 p-0">
                  Device Live Data
                </Nav.Link>
              </Nav>
            </Card.Header>
          </Card>
        </Col>
      </Row>

      {/* Device Analytics Header - Moved above the main content rows */}
      <Row className="mb-4">
        <Col xs={12}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-light d-flex justify-content-between align-items-center py-3">
              <div>
                <h4 className="mb-0 fw-bold">Device Analytics</h4>
                <p className="mb-0 text-muted small">Last Updated On {deviceInfo.last_updated_at}</p>
              </div>
              <div className="d-flex align-items-center gap-3">
                <Button variant="outline-primary" className="d-flex align-items-center gap-1 px-3 py-2">
                  <Icon icon="tabler:filter" className="fs-5" /> Filter
                </Button>
                <Button variant="primary" className="d-flex align-items-center gap-1 px-3 py-2">
                  <Icon icon="tabler:download" className="fs-5" /> Export Code
                </Button>
              </div>
            </Card.Header>
          </Card>
        </Col>
      </Row>

      {/* Main Content Layout */}
      <Row className="g-4">
        {/* Left Column: Device Information and Map - Now full width for information */}
        <Col lg={4}> {/* Changed from Col lg={4} to Col lg={6} */}
          {/* Device Information Card */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-light fw-semibold py-3">Device Information</Card.Header>
            <Card.Body className="p-0">
              <Table responsive className="mb-0 small">
                <tbody>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Printed By</td>
                    <td className="py-2">
                      {showValue(deviceInfo.printed_by)}
                      <Button variant="success" size="sm" className="ms-2 py-0 px-2 fw-bold">
                        Valid
                      </Button>
                    </td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Device ID</td>
                    <td className="py-2">{showValue(deviceInfo.device_id)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Organization</td>
                    <td className="py-2">{showValue(deviceInfo.organization_name)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Facility</td>
                    <td className="py-2">{showValue(deviceInfo.facility_name)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Region</td>
                    <td className="py-2">{showValue(deviceInfo.region_name)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">City</td>
                    <td className="py-2">{showValue(deviceInfo.city_name)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Created On</td>
                    <td className="py-2">{showValue(deviceInfo.created_at)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Last Updated On</td>
                    <td className="py-2">{showValue(deviceInfo.last_updated_at)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Latitude</td>
                    <td className="py-2">{showValue(deviceInfo.latitude)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Longitude</td>
                    <td className="py-2">{showValue(deviceInfo.longitude)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Model</td>
                    <td className="py-2">{showValue(deviceInfo.model)}</td>
                  </tr>
                  <tr>
                    <td className="fw-semibold ps-4 py-2">Brand</td>
                    <td className="py-2">{showValue(deviceInfo.brand)}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        {/* Right Column: Chart - Now takes up the other half */}
        <Col lg={8}> {/* Changed from Col lg={8} to Col lg={6} */}
          {/* RAW DATA VISUALIZATION Chart */}
          <SplineAreaChart />
        </Col>
      </Row>

      {/* Map and Historical Data - New Row for a better layout */}
      <Row className="g-4 mt-4"> {/* Added mt-4 for spacing */}
        {/* Map Placeholder - Now takes up col-6 (half width) */}
        <Col lg={4}>
          <Card className="shadow-sm border-0 h-100"> {/* Added h-100 to make it fill height */}
            <Card.Body className="p-0 d-flex flex-column"> {/* flex-column for map content */}
              <div className="p-3">
                <p className="mb-1 text-muted small">Drag and drop to change the location</p>
              </div>
              {/* This is where you'd embed a real map component like react-google-maps or leaflet */}
              <div style={{ flexGrow: 1, height: '300px', backgroundColor: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: '#666' }}>
                {/* For a real map, replace this div with your map library's component */}
                <Icon icon="tabler:map-pin" className="fs-3 me-2" />
                <span>Embedded Map Area</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* The full-width table as seen in the screenshot */}
      <Row className="mt-4">
        <Col>
          <Card className="shadow-sm border-0 h-100"> {/* Added h-100 to make it fill height */}
            <Card.Header className="bg-light fw-semibold py-3 d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-3">
                <Button variant="outline-primary" className="d-flex align-items-center gap-1 px-3 py-2">
                  <Icon icon="tabler:filter" className="fs-5" /> Filter
                </Button>
              </div>
              <div className="d-flex gap-2">
                <Button variant="outline-secondary" size="sm">Real Time</Button>
                <Button variant="secondary" size="sm">Historical</Button>
                <Button variant="primary" size="sm">Export Data</Button>
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive striped hover className="mb-0 small text-center">
                <thead className="table-light">
                  <tr>
                    <th>Date & Time</th>
                    {Object.keys(historicalData[0])
                      .filter((key) => key !== 'created_at')
                      .map((key) => (
                        <th key={key}>{key.replace(/_/g, ' ')}</th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {historicalData.map((row, index) => (
                    <tr key={index}>
                      <td>{row.created_at}</td>
                      {Object.keys(row)
                        .filter((key) => key !== 'created_at')
                        .map((key) => (
                          <td key={key}>{row[key]}</td>
                        ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}