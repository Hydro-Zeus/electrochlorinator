import React, { useEffect, useState } from 'react';
import { Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { exportSubCategory, fetchAllSubCategories, getSubCategoryGraphData } from '@/api/adminApi';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';

// InfoCard component
interface InfoCardProps {
    title: string;
    value: string | number;
    link: string;
    growth: string;
    icon?: string;
}

const InfoCard = ({ title, value, icon, link, growth }: InfoCardProps) => (
    <Card className="bg-light-subtle h-100">
        <CardBody>
            <div className="d-flex align-items-center gap-1">
                <IconifyIcon icon="tabler:map-pin" className="fs-3 text-primary" />
                <span className="mb-0 fs-4">{title}</span>
            </div>
            <div className="d-flex align-items-center justify-content-center gap-3 mt-3">
                <h5 className="mb-0 fs-4">{value}</h5>
            </div>
        </CardBody>
    </Card>
);

// GradientDonutChart component
const GradientDonutChart = ({ subcategoryId, graphDataMap, graphLoadingMap, colorPalette }: { subcategoryId: string, graphDataMap: any, graphLoadingMap: any, colorPalette: string[] }) => {
    const chartData = graphDataMap[subcategoryId] || [];
    const isLoading = graphLoadingMap[subcategoryId] || false;

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: 320 }}>
                <Spinner animation="border" variant="primary" size="sm" />
            </div>
        );
    }

    if (chartData.length === 0) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: 320 }}>
                <p className="text-muted mb-0">No data available</p>
            </div>
        );
    }

    const series = chartData.map(item => item.value);
    const labels = chartData.map(item => item.label);
    const colors = series.map((_, idx) => colorPalette[idx % colorPalette.length]);

    const chartOpts: ApexOptions = {
        series: series,
        labels: labels,
        chart: {
            height: 320,
            type: 'donut',
            foreColor: '#536474',
        },
        legend: {
            show: false,
        },
        dataLabels: {
            enabled: false,
        },
        colors: colors,
        responsive: [
            {
                breakpoint: 480,
                options: {
                    chart: {
                        width: 200,
                    },
                    legend: {
                        position: 'bottom',
                    },
                },
            },
        ],
    };

    return (
        <div dir="ltr">
            <ReactApexChart
                height={320}
                options={chartOpts}
                series={series}
                type="donut"
                className="apex-charts"
            />
        </div>
    );
};

// SubCategories main component
const SubCategories = ({
    currentPage,
    perPage,
    setPagination,
    refreshTrigger,
    onEdit,
    setLastUpdated,
    setSubcategoryData
}: {
    currentPage: number;
    perPage: number;
    setPagination: (pagination: any) => void;
    refreshTrigger: number;
    onEdit: any;
    setLastUpdated: (date: string | null) => void;
    setSubcategoryData: any
}) => {
    const [subcategories, setSubcategories] = useState<any[]>([]);
    const [totalSubCategories, setTotalSubCategories] = useState<number>(0);
    const [graphDataMap, setGraphDataMap] = useState<{ [key: string]: any[] }>({});
    const [loading, setLoading] = useState(true);
    const [graphLoadingMap, setGraphLoadingMap] = useState<{ [key: string]: boolean }>({});
    const { subcategory } = useParams();

    const getSubCategories = async () => {
        setLoading(true);
        try {
            const res = await fetchAllSubCategories(currentPage, perPage, subcategory);
            console.log(res);
            const fetched = res?.data?.subcategories || [];
            setSubcategories(fetched);
            setTotalSubCategories(res?.data?.pagination?.totalItems || 0);
            setSubcategoryData(fetched[0])
            setPagination({
                ...res.data.pagination,
                currentCount: fetched.length,
            });
            setLastUpdated(res.data.last_updated_on || null);

            if (fetched.length > 0) {
                fetchAllGraphData(fetched);
            }
        } catch (err) {
            console.error('Fetch SubCategories Error:', err);
            setSubcategories([]);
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

    const fetchAllGraphData = async (subcategoriesList: any[]) => {
        const initialLoadingState: { [key: string]: boolean } = {};
        subcategoriesList.forEach(sub => {
            initialLoadingState[sub.id] = true;
        });
        setGraphLoadingMap(initialLoadingState);

        const graphDataPromises = subcategoriesList.map(async (sub) => {
            try {
                const res = await getSubCategoryGraphData(sub.id);
                const fetchedGraphData = res?.data?.data || [];
                return { id: sub.id, data: fetchedGraphData };
            } catch (err) {
                console.error(`Fetch Graph Data Error for ${sub.id}:`, err);
                return { id: sub.id, data: [] };
            }
        });

        try {
            const results = await Promise.all(graphDataPromises);
            const newGraphDataMap: { [key: string]: any[] } = {};
            const newLoadingMap: { [key: string]: boolean } = {};

            results.forEach(result => {
                newGraphDataMap[result.id] = result.data;
                newLoadingMap[result.id] = false;
            });

            setGraphDataMap(newGraphDataMap);
            setGraphLoadingMap(newLoadingMap);
        } catch (err) {
            console.error('Error fetching all graph data:', err);
            const errorLoadingMap: { [key: string]: boolean } = {};
            subcategoriesList.forEach(sub => {
                errorLoadingMap[sub.id] = false;
            });
            setGraphLoadingMap(errorLoadingMap);
        }
    };

    useEffect(() => {
        getSubCategories();
        // Removed fetchAllEntity() call as requested
    }, [currentPage, perPage, refreshTrigger, subcategory]);

    const exportSubCategoryExcel = async () => {
        try {
            const response = await exportSubCategory();
            const contentDisposition = response.headers["content-disposition"];
            let filename = "sub_category_data.xlsx";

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
            showSuccessToast("Success", "Sub-Category data exported successfully!");
        } catch (err: any) {
            console.error("Export error:", err);
            showErrorToast(
                "Error",
                err?.response?.data?.message || "Failed to export Sub-Category data."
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

    if (!subcategories.length) {
        return (
            <div className="text-center my-5">
                <p className="text-muted">No Sub Categories Found</p>
            </div>
        );
    }

    const colorPalette = ['#3e60d5', '#47ad77', '#fa5c7c', '#ffbc00', '#727cf5', '#00bcd4', '#e91e63', '#9c27b0'];

    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Body>
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 p-3">
                            <div>
                                <h4 className="header-title">Sub Categories List ({totalSubCategories})</h4>
                                <p>Track and manage all sub-categories in real time</p>
                            </div>
                            <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                                <input type="search" className="form-control" placeholder="Search...." />
                            </div>
                            <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                                <button type="button" className="btn btn-primary w-100 w-md-auto" onClick={exportSubCategoryExcel}>
                                    Export <IconifyIcon icon="flowbite:download-solid" className="ms-2" />
                                </button>
                            </div>
                        </div>
                        <Row className="g-3">
                            {subcategories.map((sub) => (
                                <Col lg={12} key={sub.id}>
                                    <Card className="shadow-musm">
                                        <CardBody className="bg-primary">
                                            <Row className="align-items-center">
                                                {/* Subcategory Name and Edit button */}
                                                <Col md={4} className="mb-3 mb-md-0">
                                                    <div className="d-flex align-items-center gap-3 flex-wrap">
                                                        <IconifyIcon
                                                            icon="icon-park-outline:waves"
                                                            className="fs-3 text-white"
                                                        />
                                                        <Link
                                                            to={`/apps/variant/${sub.id}`}
                                                            className="text-decoration-none fw-bold h3 mb-0 text-white"
                                                        >
                                                            {sub.name || 'Multi Parametric Sensor'}
                                                        </Link>

                                                        <button
                                                            className="btn btn-outline-light btn-sm"
                                                            style={{ color: 'white' }}
                                                            onMouseEnter={(e) => (e.currentTarget.style.color = 'black')}
                                                            onMouseLeave={(e) => (e.currentTarget.style.color = 'white')}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                onEdit(sub);
                                                            }}
                                                        >
                                                            <IconifyIcon icon="mdi:pencil" className="me-1" /> Edit
                                                        </button>
                                                    </div>
                                                </Col>
                                                {/* Info Cards Section */}
                                                <Col md={5} className="mb-3 mb-md-0">
                                                    <Row className="g-2">
                                                        <Col sm={6} className="h-100">
                                                            <Link to="/apps/city">
                                                                <InfoCard
                                                                    title="Cities"
                                                                    value={sub.total_cities}
                                                                    link="#!"
                                                                    growth="30%"
                                                                />
                                                            </Link>
                                                        </Col>
                                                        <Col sm={6} className="h-100">
                                                            <Link to="/apps/organizations">
                                                                <InfoCard
                                                                    title="Organizations"
                                                                    value={sub.total_orgs}
                                                                    link="#!"
                                                                    growth="10%"
                                                                />
                                                            </Link>
                                                        </Col>
                                                        <Col sm={6} className="h-100">
                                                            <Link to="/apps/facilities">
                                                                <InfoCard
                                                                    title="Facilities"
                                                                    value={sub.total_facilities}
                                                                    link="#!"
                                                                    growth="34%"
                                                                />
                                                            </Link>
                                                        </Col>
                                                        <Col sm={6} className="h-100">
                                                            <Link to="/apps/devices">
                                                                <InfoCard
                                                                    title="Devices"
                                                                    value={sub.total_devices}
                                                                    link="#!"
                                                                    growth="18%"
                                                                />
                                                            </Link>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                {/* Variant Chart Section with number inside */}
                                                <Col md={3}>
                                                    <Card className="bg-light-subtle h-100">
                                                        <CardBody className="d-flex align-items-center justify-content-center position-relative">
                                                            <div className="position-relative w-100">
                                                                <GradientDonutChart
                                                                    subcategoryId={sub.id}
                                                                    graphDataMap={graphDataMap}
                                                                    graphLoadingMap={graphLoadingMap}
                                                                    colorPalette={colorPalette}
                                                                />
                                                                {/* Number positioned in the center of donut chart */}
                                                                <div className="position-absolute top-50 start-50 translate-middle text-center">
                                                                    <h3 className="fw-bold mb-0 text-dark">
                                                                        {sub.total_variant}
                                                                    </h3>
                                                                    <small className="text-muted">Variants</small>
                                                                </div>
                                                            </div>
                                                        </CardBody>
                                                    </Card>
                                                </Col>
                                            </Row>
                                        </CardBody>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default SubCategories;
