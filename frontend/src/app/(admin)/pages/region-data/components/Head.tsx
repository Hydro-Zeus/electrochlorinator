import IconifyIcon from '@/components/wrappers/IconifyIcon';
import * as React from 'react';
import { Card, CardHeader, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

// Define props for the Head component to accept a dynamic title part
interface HeadProps {
  organizationName?: string; // For organization detail page
  facilityName?: string;    // For facility detail page
  regionName?: string;      // For region detail page (NEW)
  lastUpdatedAt?: string;
}

const Head: React.FC<HeadProps> = ({ organizationName, facilityName, regionName, lastUpdatedAt }) => {
  // Determine the title based on the props provided
  const title = organizationName
    ? `Organization Data (${organizationName})`
    : facilityName
      ? `Facility Data (${facilityName})`
      : regionName
        ? `Region Data / ${regionName}` // NEW: Region title
        : 'Details'; // Default title if neither is provided

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon icon='tabler:world' className="fs-3" /> / */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <Link to='/apps/regions'>Regions</Link> /
                <h3 className='mb-0 fs-4'>{regionName}</h3>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <div>
                  <IconifyIcon
                    icon="tabler:world"
                    className="fs-1 regionIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Region Data</h3>
                  <h5 className="mb-0 fs-5">Last Updated On:
                    {lastUpdatedAt
                      ? new Date(lastUpdatedAt).toLocaleString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })
                      : "N/A"}
                  </h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Head;