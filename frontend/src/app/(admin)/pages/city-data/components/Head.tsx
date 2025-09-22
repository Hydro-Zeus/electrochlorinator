import IconifyIcon from '@/components/wrappers/IconifyIcon';
import * as React from 'react';
import { Card, CardHeader, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

interface HeadProps {
  cityName?: string;
  last_updated_at?: string | Date | null;
}

const Head: React.FC<HeadProps> = ({ cityName, last_updated_at }) => {
  const title = cityName ? `City Data / ${cityName}` : 'City Details';

  return (
    <>

      < Row >
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon icon='tabler:category' className="fs-3" /> / */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <Link to='/apps/city'>Cities</Link> /
                <h3 className='mb-0 fs-4'>{cityName}</h3>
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
                    icon="tabler:category"
                    className="fs-1 cityIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">City Data</h3>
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
