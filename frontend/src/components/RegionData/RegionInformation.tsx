import { RegionDetailData } from '@/app/(admin)/pages/region-data/page'; // Corrected import path
import IconifyIcon from '@/components/wrappers/IconifyIcon'; // Assuming this component exists
import React from 'react';
import { Card } from 'react-bootstrap';

interface RegionInformationProps {
  regionDetail: RegionDetailData;
}

const RegionInformation: React.FC<RegionInformationProps> = ({ regionDetail }) => {
  // Helper to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="text-center deviceInfoCard">
        <h4 className='deviceInfoTitle'>Region Information</h4>
        <div className='card-body'>
          {/* Region Status is not in API, so removed or adapted */}
          {/* <p className="text-muted fs-13 mb-4">
            Region Status: <span className="fw-bold text-success">{regionDetail.status_name ? regionDetail.status_name.toUpperCase() : '—'}</span>
          </p> */}
          <div className="text-start">
            <p className="text-muted fs-13"><strong>Region Name :</strong> <span className="ms-2">{regionDetail.region_name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Region ID :</strong> <span className="ms-2">{regionDetail.region_id || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Total Organizations :</strong> <span className="ms-2">{regionDetail.total_organization || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Total Cities :</strong> <span className="ms-2">{regionDetail.total_cities || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Total Facilities :</strong> <span className="ms-2">{regionDetail.total_facility || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Total Devices :</strong> <span className="ms-2">{regionDetail.total_devices || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Created On :</strong> <span className="ms-2">{formatDate(regionDetail.created_at)}</span></p>
            <p className="text-muted fs-13"><strong>Last Updated On :</strong> <span className="ms-2">{formatDate(regionDetail.last_updated_at)}</span></p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default RegionInformation;