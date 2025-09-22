import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import Head from './components/Head';
import OrganizationData from './components/OrganizationData';
import { Spinner, Alert } from 'react-bootstrap';
import { fetchOrganizationDetail } from '@/api/adminApi';

// Define interface for Organization Detail data
export interface OrganizationDetailData {
  id: string;
  name: string;
  address: string | null;
  email: string | null;
  phone_number: string | null;
  website: string | null;
  type_id: string;
  status_id: number;
  comments: string | null;
  created_at: string | null;
  last_updated_at: string | null;
  city_name: string | null;
  region_name: string | null;
  type_name: string;
  status_name: string;
  total_devices: string;
  total_facilities: string;
  latitude: string;
  longitude: string;
  devices?: organizationDevice[];
}

export interface organizationDevice {
  device_id: string;
  latitude: string;
  longitude: string;
}

const OrganizationDataPage = () => {
  const { organizationslug: organizationId } = useParams<{ organizationslug: string }>();
  const [organizationDetail, setOrganizationDetail] = useState<OrganizationDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!organizationId) {
      setError("Organization ID not found in URL.");
      setLoading(false);
      return;
    }

    const getOrganizationDetail = async () => {
      setLoading(true);
      try {
        const res = await fetchOrganizationDetail(organizationId);
        setOrganizationDetail(res.data);
        setError(null);
      } catch (err: any) {
        console.error("Failed to fetch organization details:", err);
        setError(err?.response?.data?.message || "Failed to load organization details.");
      } finally {
        setLoading(false);
      }
    };

    getOrganizationDetail();
  }, [organizationId]);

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

  if (!organizationDetail) {
    return (
      <div className="mt-4">
        <Alert variant="info">No organization data available.</Alert>
      </div>
    );
  }

  return (
    <>
      <PageBreadcrumb title="Organization Data" />
      {/* Pass organization name to Head component */}
      <Head organizationName={organizationDetail.name} last_updated_at={organizationDetail.last_updated_at} />
      {/* Pass organizationDetail and organizationId to OrganizationData component */}
      <OrganizationData organizationDetail={organizationDetail} organizationId={organizationId} />
    </>
  );
};

export default OrganizationDataPage;
