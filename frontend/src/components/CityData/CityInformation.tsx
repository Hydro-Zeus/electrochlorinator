import { CityDetailData } from '@/app/(admin)/pages/city-data/page'; // Corrected import path
import IconifyIcon from '@/components/wrappers/IconifyIcon'; // Assuming this component exists
import React from 'react';
import { Card } from 'react-bootstrap';

interface CityInformationProps {
  cityDetail: CityDetailData;
}

const CityInformation: React.FC<CityInformationProps> = ({ cityDetail }) => {
  // Helper to format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Card className="shadow-sm border-0 rounded-3">
      <div className="text-center deviceInfoCard">
        <h4 className='deviceInfoTitle'>City Information</h4>
        <div className='card-body'>
          {/* City Status is not in API, so removed or adapted */}
          <div className="text-start">
            <p className="text-muted fs-13"><strong>City Name :</strong> <span className="ms-2">{cityDetail.city_name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>City ID :</strong> <span className="ms-2">{cityDetail.city_id || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Region Name :</strong> <span className="ms-2">{cityDetail.region_name || '—'}</span></p>
            <p className="text-muted fs-13"><strong>Total Organizations :</strong> <span className="ms-2">{cityDetail.total_organizations || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Total Facilities :</strong> <span className="ms-2">{cityDetail.total_facilities || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Total Devices :</strong> <span className="ms-2">{cityDetail.total_device || '0'}</span></p>
            <p className="text-muted fs-13"><strong>Created On :</strong> <span className="ms-2">{formatDate(cityDetail.created_at)}</span></p>
            <p className="text-muted fs-13"><strong>Last Updated On :</strong> <span className="ms-2">{formatDate(cityDetail.last_updated_at)}</span></p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CityInformation;