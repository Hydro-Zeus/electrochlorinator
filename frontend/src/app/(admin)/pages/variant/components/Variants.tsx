import { exportVariants, fetchAllVariants, fetchDeviceCountPerMonth } from '@/api/adminApi';
import React, { useEffect, useState } from 'react';
import { Card, CardBody, Col, Row, Spinner, Form, Button } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { useNavigate, useParams } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';

// Define an interface for a single variant object
interface VariantData {
  id: string;
  name: string;
  comments: string;
  sub_category_id: string;
  created_at: string | null;
  last_updated_at: string | null;
  subcategory_name: string;
  category_name: string;
  total_devices: string;
  total_active_devices: string;
  total_inactive_devices: string;
  total_facilities: string;
  total_orgs: string;
  total_cities: string;
  total_regions: string;
}

const Variants = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  onEdit,
  setLastUpdated,
  setVariantData
}: {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number;
  onEdit: any,
  setLastUpdated: (date: string | null) => void;
  setVariantData: any
}) => {
  const [variants, setVariants] = useState<VariantData[]>([]);
  const [totalVariants, setTotalVariants] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Common card style
  const cardStyle: React.CSSProperties = {
    backgroundColor: "#1F4991",
    color: "#fff"
  };

  const VariantCardWithChart = ({ variant }: { variant: VariantData }) => {
    const [chartData, setChartData] = useState<number[]>([]);
    const [chartLoading, setChartLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
      const getChartData = async () => {
        setChartLoading(true);
        try {
          const response = await fetchDeviceCountPerMonth(selectedYear, variant.id);
          const numericData = response.data.data.map(Number);
          setChartData(numericData);
        } catch (err) {
          console.error('Failed to fetch chart data:', err);
          setChartData([]);
        } finally {
          setChartLoading(false);
        }
      };

      if (variant.id) {
        getChartData();
      }
    }, [selectedYear, variant.id]);

    // Main bar chart options for devices added
    const barChartOptions: ApexOptions = {
      chart: {
        type: 'bar',
        height: 160,
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          columnWidth: '50%',
          borderRadius: 2
        }
      },
      dataLabels: { enabled: false },
      colors: ['#ffffff'],
      xaxis: {
        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        labels: {
          style: {
            fontSize: '10px',
            colors: '#ffffff'
          }
        },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: { show: false }
      },
      grid: {
        show: true,
        borderColor: '#ffffff33',
        strokeDashArray: 3,
        yaxis: { lines: { show: true } },
        xaxis: { lines: { show: false } }
      },
      tooltip: {
        y: {
          formatter: function (val) {
            return val + " devices"
          }
        }
      }
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    return (
      <div className="mb-4">
        {/* Single Row with 4 Cards */}
        <Row className="g-2 shadow-lg py-4 " style={{ backgroundColor: "#fff" }}>
          {/* Active Devices Card */}
          {/* Parent column taking md=6 */}
          <Col md={6} className="d-flex flex-column">
            {/* Inner row to align child cards */}
            {/* Variant Title */}
            <div className="d-flex gap-4 align-items-center">
              <h4 className="mb-0 " style={{ fontSize: "32px" }}>{variant.name}</h4>
              <Button
                className="btn-outline-primary btn"
                variant="outline-light"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(variant);
                }}
              >
                <IconifyIcon icon="mdi:pencil" className="me-1" />
                Edit
              </Button>
            </div>
            <Row>
              {/* Active Devices Card */}
              <Col
                xl={4}
                lg={6}
                md={6}
                style={{ paddingTop: window.innerWidth >= 772 ? "120px" : "20px" }}
                onClick={() => navigate(`/apps/devices?variant_id=${variant.id}&status=active`)}
              >
                <Card style={cardStyle}>
                  <CardBody>
                    <h6
                      className="text-uppercase mb-2"
                      style={{ fontSize: "12px", fontWeight: "500", color: "#e0e0e0" }}
                    >
                      Active Devices
                    </h6>
                    <h2 className="mb-1">{variant.total_active_devices}</h2>
                  </CardBody>
                </Card>
              </Col>
              {/* Inactive Devices Card */}
              <Col
                xl={4}
                lg={6}
                md={6}
                style={{ paddingTop: window.innerWidth >= 772 ? "120px" : "20px" }}
                onClick={() => navigate(`/apps/devices?variant_id=${variant.id}&status=inactive`)}
              >
                <Card style={cardStyle}>
                  <CardBody>
                    <h6
                      className="text-uppercase mb-2"
                      style={{ fontSize: "12px", fontWeight: "500", color: "#e0e0e0" }}
                    >
                      Inactive Devices
                    </h6>
                    <h2 className="mb-1">{variant.total_inactive_devices}</h2>
                  </CardBody>
                </Card>
              </Col>
              {/* Total Devices Card */}
              <Col
                xl={4}
                lg={6}
                md={6}
                style={{ paddingTop: window.innerWidth >= 772 ? "120px" : "20px" }}
                onClick={() => navigate(`/apps/devices?variant_id=${variant.id}`)}
              >
                <Card style={cardStyle}>
                  <CardBody>
                    <h6
                      className="text-uppercase mb-2"
                      style={{ fontSize: "12px", fontWeight: "500", color: "#e0e0e0" }}
                    >
                      Total Devices
                    </h6>
                    <h2 className="mb-1">{variant.total_devices}</h2>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </Col>
          {/* Devices Added Card */}
          <Col xl={6} lg={6} md={6}>
            <Card style={cardStyle}>
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="card-title mb-0">Devices Added</h6>
                    <small>In this Year</small>
                  </div>
                  <Form.Select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    size="sm"
                    style={{ width: '70px', fontSize: '11px' }}
                  >
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </Form.Select>
                </div>
                {chartLoading ? (
                  <div className="d-flex justify-content-center align-items-center" style={{ height: '140px' }}>
                    <Spinner size="sm" />
                  </div>
                ) : (
                  <ReactApexChart
                    options={barChartOptions}
                    series={[{
                      name: 'Devices',
                      data: chartData.length > 0 ? chartData : [10, 40, 30, 60, 90, 70, 40, 50, 80, 60, 30, 20]
                    }]}
                    type="bar"
                    height={160}
                  />
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  const { variantid } = useParams();

  const fetchVariants = async () => {
    setLoading(true);
    try {
      const res = await fetchAllVariants(variantid, currentPage, perPage);
      console.log(res);
      const fetched = res?.data?.variants || [];
      setVariants(fetched);
      setVariantData(fetched[0]);
      setTotalVariants(res?.data?.pagination?.totalItems || 0);
      setPagination({
        ...res.data.pagination,
        currentCount: fetched.length,
      });
      setLastUpdated(res.data.last_updated_on || null);
    } catch (err) {
      console.error('Fetch Variants Error:', err);
      setVariants([]);
      setPagination({
        totalItems: 0,
        totalPages: 1,
        currentPage: 1,
        perPage,
        currentCount: 0,
      });
      setLastUpdated(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVariants();
    // Removed fetchAllEntity() call as requested
  }, [currentPage, perPage, refreshTrigger]);

  const exportVariantExcel = async () => {
    try {
      const response = await exportVariants();
      const contentDisposition = response.headers["content-disposition"];
      let filename = "variant_data.xlsx";
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccessToast("Success", "Variant data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export variant data."
      );
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!variants.length) {
    return (
      <div className="text-center my-5">
        <p className="text-muted">No Variants Found</p>
      </div>
    );
  }

  return (
    <>
      {/* Main Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 p-3">
        <div>
          <h4 className="header-title">Variant List ({totalVariants})</h4>
          <p>Track and manage all variants in real time</p>
        </div>
        <div className='d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0'>
          <div>
            <input type="search" className="form-control" placeholder='Search....' />
          </div>
          <button type="button" className="btn btn-outline-primary w-100 w-md-auto">
            <IconifyIcon icon="rivet-icons:filter" className='me-2' /> Filter
          </button>
        </div>
        <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
          <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={exportVariantExcel}>
            Export <IconifyIcon icon="flowbite:download-solid" className='ms-2' />
          </button>
        </div>
      </div>

      {/* Variants List */}
      {variants.map((variant, index) => (
        <div key={variant.id} className={index > 0 ? 'mt-4' : ''}>
          <VariantCardWithChart variant={variant} />
        </div>
      ))}
    </>
  );
};

export default Variants;
