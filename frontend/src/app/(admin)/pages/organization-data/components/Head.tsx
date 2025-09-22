import React from 'react';
import { Button, Card, CardHeader, Col, Row } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon'; // Assuming this path is correct
import { Link } from 'react-router-dom';

interface HeadProps {
  organizationName?: string; // Optional prop to display the organization's name
  last_updated_at?: string | Date; // Added this to match your usage
}

const Head: React.FC<HeadProps> = ({ organizationName, last_updated_at }) => {
  console.log(last_updated_at);

  return (
    <div>
      <Row>
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                  <Link to='/apps/organizations'>Organizations</Link> /
                <h3 className='mb-0 fs-4'>{" "} {organizationName}</h3>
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
                    icon="tabler:hierarchy"
                    className="fs-1 orgIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Organizations</h3>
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
    </div>
  );
};

export default Head;
