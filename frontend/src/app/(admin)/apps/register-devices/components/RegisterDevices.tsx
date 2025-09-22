import { fetchAllDevices } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Row, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

const Devices = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number;
}) => {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const getDevices = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllDevices(page, perPage);
      console.log("res ===>", res);

      setDevices(res.data.devices || []);
      const pagination = res.data.pagination || {
        totalItems: 0,
        currentPage: 1,
        totalPages: 1,
        perPage
      };
      setPagination(pagination);
    } catch (err) {
      console.error("Fetch Devices Error:", err);
      setDevices([]);
      setPagination({
        totalItems: 0,
        currentPage: 1,
        totalPages: 1,
        perPage
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDevices(currentPage);
  }, [currentPage, perPage, refreshTrigger]);

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!devices.length) {
    return (
      <div className="text-center my-5">
        <p className="text-muted">No Devices Found</p>
      </div>
    );
  }

  const exportPdf = () => {
    alert("Export PDF clicked");
  };

  const exportExcel = () => {
    alert("Export Excel clicked");
  };

  return (
    <>
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Body>
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
                <div>
                  <h4 className="header-title">Device List ({devices.length})</h4>
                  <p className="text-muted">Track and manage all devices in real time</p>
                </div>
                <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
                  <input type="search" className="form-control" placeholder="Search..." />
                  <div className='d-flex gap-2'>
                    <button type="button" className="btn btn-primary">Tagged</button>
                    <button type="button" className="btn btn-outline-primary">Not Tagged</button>
                  </div>
                </div>
                <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                  <button type="button" className="btn btn-outline-primary" onClick={exportPdf}>
                    <IconifyIcon icon="rivet-icons:filter" className="me-2" /> Filter
                  </button>
                  <button type="button" className="btn btn-primary" onClick={exportExcel}>
                    Export <IconifyIcon icon="flowbite:download-solid" className="ms-2" />
                  </button>
                </div>
              </div>

              <div className="table-responsive-sm">
                <Table className="mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Device ID</th>
                      <th>Status</th>
                      <th>Region</th>
                      <th>City</th>
                      <th>Organization</th>
                      <th>Facility</th>
                      <th>Tagged On</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices.map((record, idx) => (
                      <tr key={idx}>
                        <td>{record.device_id}</td>
                        <td className="device-active">Active</td> {/* Update if dynamic status available */}
                        <td>{record.region_name || "-"}</td>
                        <td>{record.city_name || "-"}</td>
                        <td>{record.organization_name || "-"}</td>
                        <td>{record.facility_name || "-"}</td>
                        <td>{record.updated_at?.slice(0, 10) || "-"}</td>
                        <td className="text-center">
                          <div className="d-flex gap-2">
                            <button className="btn btn-primary btn-sm" onClick={exportPdf}>
                              View Device
                            </button>
                            <Link to={`/apps/devices/edit/${record.id}`} className="btn btn-outline-secondary btn-sm">
                              <IconifyIcon icon="lucide:edit" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Devices;
