import { OrganizationDetailData } from '@/app/(admin)/pages/organization-data/page';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import React from 'react';
import { Card } from 'react-bootstrap';

interface OrganizationInformationProps {
  organizationDetail: OrganizationDetailData;
}

const OrganizationInformation: React.FC<OrganizationInformationProps> = ({ organizationDetail }) => {
  // Helper to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Decide the text color based on status
  const statusClass =
    organizationDetail.status_name?.toLowerCase() === 'inactive'
      ? 'text-danger'
      : 'text-success';

  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="text-center deviceInfoCard">
        <h4 className="deviceInfoTitle">Organization Information</h4>
        <div className="card-body">
          <p className="text-muted fs-13 mb-4">
            Organization Status:{' '}
            <span className={`fw-bold ${statusClass}`}>
              {organizationDetail.status_name?.toUpperCase() || '—'}
            </span>
          </p>
          <div className="text-start">
            <p className="text-muted fs-13">
              <strong>Organization Name :</strong>
              <span className="ms-2">{organizationDetail.name || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Organization ID :</strong>
              <span className="ms-2">{organizationDetail.id || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Region :</strong>
              <span className="ms-2">{organizationDetail.region_name || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>City :</strong>
              <span className="ms-2">{organizationDetail.city_name || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Address :</strong>
              <span className="ms-2">{organizationDetail.address || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Phone Number :</strong>
              <span className="ms-2">{organizationDetail.phone_number || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Email :</strong>
              <span className="ms-2">{organizationDetail.email || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Website :</strong>
              <span className="ms-2">{organizationDetail.website || '—'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Facilities :</strong>
              <span className="ms-2">{organizationDetail.total_facilities || '0'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Devices :</strong>
              <span className="ms-2">{organizationDetail.total_devices || '0'}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Created On :</strong>
              <span className="ms-2">{formatDate(organizationDetail.created_at)}</span>
            </p>
            <p className="text-muted fs-13">
              <strong>Last Updated On :</strong>
              <span className="ms-2">{formatDate(organizationDetail.last_updated_at)}</span>
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default OrganizationInformation;
