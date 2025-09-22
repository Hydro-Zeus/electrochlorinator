import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import { Spinner, Alert } from 'react-bootstrap';
import { fetchCityDetails } from '@/api/adminApi'; // Import the new API call for city details
import Head from './components/Head';
import CityData from './components/CityData';

// Define interface for City Detail data based on your API response
export interface CityDetailData {
  city_id: string;
  city_name: string;
  region_name: string;
  total_facilities: string;
  total_device: string;
  total_organizations: string;
  created_at: string | null;
  last_updated_at: string | null;
  latitude?: string;
  longitude?: string;
  devices?: CityDevice[];
}
export interface CityDevice {
  device_id: string;
  latitude: string;
  longitude: string;
}

const CityDataPage = () => {
  // Use 'cityslug' as the URL parameter for city ID
  const { cityslug: cityId } = useParams<{ cityslug: string }>();
  const [cityDetail, setCityDetail] = useState<CityDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!cityId) {
      setError("City ID not found in URL.");
      setLoading(false);
      return;
    }

    const getCityDetail = async () => {
      setLoading(true);
      try {
        const res = await fetchCityDetails(cityId);
        setCityDetail(res.data); // Access res.data.data as per your response structure
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch city details:", err);
        setError(err?.response?.data?.message || "Failed to load city details.");
      } finally {
        setLoading(false);
      }
    };

    getCityDetail();
  }, [cityId]); // Depend on cityId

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

  if (!cityDetail) {
    return (
      <div className="mt-4">
        <Alert variant="info">No city data available.</Alert>
      </div>
    );
  }
  console.log('cityDetail=>',cityDetail)

  return (
    <>
      <PageBreadcrumb title="City Data" />
      {/* Pass city name to Head component */}
      <Head cityName={cityDetail.city_name} last_updated_at={cityDetail.last_updated_at} />
      {/* Pass cityDetail and cityId to CityData component */}
      <CityData cityDetail={cityDetail} cityId={cityId} />
    </>
  );
};

export default CityDataPage;