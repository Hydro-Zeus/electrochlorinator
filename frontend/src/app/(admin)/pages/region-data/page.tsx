import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import Head from './components/Head';
import RegionData from './components/RegionData';
import { Spinner, Alert } from 'react-bootstrap';
import { fetchRegionDetails } from '@/api/adminApi';

// Define interface for Region Detail data based on your API response
export interface RegionDetailData {
  region_name: string;
  region_id: string;
  created_at: string | null;
  last_updated_at: string | null;
  total_devices: string;
  total_organization: string;
  total_cities: string;
  total_facility: string;
  latitude?: string;
  longitude?: string;
  devices?: RegionDevice[];
}

export interface RegionDevice {
  device_id: string;
  latitude: string;
  longitude: string;
}

const RegionDataPage = () => {
  // Use 'regionslug' as the URL parameter for region ID
  const { regionslug: regionId } = useParams<{ regionslug: string }>();
  const [regionDetail, setRegionDetail] = useState<RegionDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!regionId) {
      setError("Region ID not found in URL.");
      setLoading(false);
      return;
    }

    const getRegionDetail = async () => {
      setLoading(true);
      try {
        const res = await fetchRegionDetails(regionId);
        setRegionDetail(res.data); // Access res.data.data as per your response structure
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch region details:", err);
        setError(err?.response?.data?.message || "Failed to load region details.");
      } finally {
        setLoading(false);
      }
    };

    getRegionDetail();
  }, [regionId]); // Depend on regionId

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

  if (!regionDetail) {
    return (
      <div className="mt-4">
        <Alert variant="info">No region data available.</Alert>
      </div>
    );
  }

  console.log(regionDetail)

  return (
    <>
      <PageBreadcrumb title="Region Data" />
      {/* Pass region name to Head component */}
      <Head regionName={regionDetail.region_name} lastUpdatedAt={regionDetail.last_updated_at}/>
      {/* Pass regionDetail and regionId to RegionData component */}
      <RegionData regionDetail={regionDetail} regionId={regionId} />
    </>
  );
};

export default RegionDataPage;