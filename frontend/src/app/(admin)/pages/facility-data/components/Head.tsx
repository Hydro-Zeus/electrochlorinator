import IconifyIcon from '@/components/wrappers/IconifyIcon';
import * as React from 'react';
import { Card, CardHeader, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

interface HeadProps {
  facilityName?: string;
  last_updated_at?: string | Date | null;
}

const Head: React.FC<HeadProps> = ({ facilityName, last_updated_at }) => {
  const title = facilityName ? `Facility Data / ${facilityName}` : 'Facility Details';

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon icon='tabler:buildings' className="fs-3" /> / */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <Link to='/apps/facilities'>Facilities</Link> /
                <h3 className='mb-0 fs-4'>{facilityName}</h3>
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
                    icon="tabler:buildings"
                    className="fs-1 facilityIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Facility</h3>
                  <h5 className="mb-0 fs-5">Last Updated On:
                    {last_updated_at
                      ? new Date(last_updated_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                      : 'N/A'}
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
