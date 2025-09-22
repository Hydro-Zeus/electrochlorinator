import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import Head from './components/Head'; // Assuming Head component is generic or can be adapted
import FacilityData from './components/FacilityData'; // This will contain the main layout
import { Spinner, Alert } from 'react-bootstrap';
import { fetchFacilityDetail } from '@/api/adminApi'; // Import the new API call

// Define interface for Facility Detail data based on your API response
export interface FacilityDetailData {
  name: string;
  facility_id: string; // Renamed from 'id' to 'facility_id' as per API
  address: string | null;
  email: string | null;
  point_of_contact: string | null;
  phone_number: string | null;
  created_at: string | null;
  last_updated_at: string | null;
  status_name: string | null;
  organization_name: string | null;
  region_name: string | null;
  city_name: string | null;
  total_devices: string; // Comes as string, can be number
  // Add latitude and longitude if your facility detail API provides it.
  // Assuming it does, based on the organization example for map.
  latitude?: string; // Optional, add if provided by API
  longitude?: string; // Optional, add if provided by API
  devices?: facilityDevice[];
}

export interface facilityDevice {
  device_id: string;
  latitude: string;
  longitude: string;
}

const FacilityDataPage = () => {
  // Use 'facilityslug' as per the expected URL parameter
  const { facilityslug: facilityId } = useParams<{ facilityslug: string }>();
  const [facilityDetail, setFacilityDetail] = useState<FacilityDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!facilityId) {
      setError("Facility ID not found in URL.");
      setLoading(false);
      return;
    }

    const getFacilityDetail = async () => {
      setLoading(true);
      try {
        const res = await fetchFacilityDetail(facilityId);
        setFacilityDetail(res.data.data); // Access res.data.data as per your response structure
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch facility details:", err);
        setError(err?.response?.data?.message || "Failed to load facility details.");
      } finally {
        setLoading(false);
      }
    };

    getFacilityDetail();
  }, [facilityId]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </div>
    );
  }

  if (!facilityDetail) {
    return (
      <div className="mt-4">
        <Alert variant="info">No facility data available.</Alert>
      </div>
    );
  }


  return (
    <>
      <PageBreadcrumb title="Facility Data" />
      {/* Pass facility name to Head component */}
      <Head
        facilityName={facilityDetail.name}
        last_updated_at={facilityDetail.last_updated_at}
      />

      {/* Pass facilityDetail and facilityId to FacilityData component */}
      <FacilityData facilityDetail={facilityDetail} facilityId={facilityId} />
    </>
  );
};

export default FacilityDataPage;