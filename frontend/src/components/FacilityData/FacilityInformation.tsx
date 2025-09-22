import { FacilityDetailData } from '@/app/(admin)/pages/facility-data/page'; // Corrected import path
import IconifyIcon from '@/components/wrappers/IconifyIcon'; // Assuming this component exists
import React from 'react';
import { Card } from 'react-bootstrap';

interface FacilityInformationProps {
  facilityDetail: FacilityDetailData;
}

const FacilityInformation: React.FC<FacilityInformationProps> = ({ facilityDetail }) => {
  // Helper to format date
  console.log(facilityDetail)
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="text-center deviceInfoCard">
        <h4 className='deviceInfoTitle'>Facility Information</h4>
        <div className='card-body'>
          <p className="text-muted fs-13 mb-4">
            Facility Status: <span className={`fw-bold ${facilityDetail.status_name === "Inactive" ? "text-danger" : "text-success"}`}>{facilityDetail.status_name ? facilityDetail.status_name.toUpperCase() : '—'}</span>
          </p>
          <div className="text-start">
            <p className="text-muted fs-13"><strong>Facility Name :</strong> <span className="ms-2">{facilityDetail.name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Facility ID :</strong> <span className="ms-2">{facilityDetail.facility_id || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Organization :</strong> <span className="ms-2">{facilityDetail.organization_name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Region :</strong> <span className="ms-2">{facilityDetail.region_name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>City :</strong> <span className="ms-2">{facilityDetail.city_name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Address :</strong> <span className="ms-2">{facilityDetail.address || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Phone Number :</strong> <span className="ms-2">{facilityDetail.phone_number || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Email :</strong> <span className="ms-2">{facilityDetail.email || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Point of Contact :</strong> <span className="ms-2">{facilityDetail.point_of_contact || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Total Devices :</strong> <span className="ms-2">{facilityDetail.total_devices || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Created On :</strong> <span className="ms-2">{formatDate(facilityDetail.created_at)}</span></p>
            <p className="text-muted fs-13"><strong>Last Updated On :</strong> <span className="ms-2">{formatDate(facilityDetail.last_updated_at)}</span></p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default FacilityInformation;