import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import { Link, useParams } from "react-router-dom";
import {
  Card,
  Col,
  Row,
  Spinner,
  Alert,
  Container,
  Table,
  CardHeader,
  Button,
  Dropdown,
  Form,
  Nav,
  Pagination,
} from "react-bootstrap";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import {
  fetchDeviceInfo,
  fetchDeviceData,
  fetchDeviceHistory,
  fetchDeviceDataHistory,
  getParamCurrentValue,
  getParamStats,
  getDeviceGraphData,
  exportDeviceDetails,
  exportDeviceVariantDetails,
} from "@/api/adminApi";
import ReactApexChart from "react-apexcharts";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { deviceIdHide } from "@/helpers/helper";
import { ApexOptions } from "apexcharts";
import { io } from "socket.io-client";
import { fetchECDeviceInfo, getECDeviceGraphData } from "@/api/ecApi";

/* ------------------------------------------------------------------
   Types that exactly mirror our API payloads
------------------------------------------------------------------ */
export interface DeviceDetailData {
  device_id: string;
  longitude: string | null;
  latitude: string | null;
  comments: string | null;
  created_at: string;
  tagged_at: string | null;
  last_updated_at: string;
  tag_name: string | null;
  status_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  region_name: string | null;
  city_name: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  variant_name: string | null;
  mode_id: number | null;
}

export interface DeviceMetricData {
  ph: string;
  chlorine: string;
  tds: string;
  temperature: string;
  conductivity: string;
  device_id: string;
  status_name: string;
  change: string;
  created_at: string;
  last_updated_at: string;
}

// Add pagination interface
export interface PaginationData {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

/* ------------------------------------------------------------------
   Base ApexChart Options
------------------------------------------------------------------ */
const baseSplineChartOptions: ApexOptions = {
  chart: {
    height: 380,
    type: "area",
    toolbar: {
      show: true,
      tools: {
        download: false,
        selection: true,
        zoom: true,
        zoomin: true,
        zoomout: true,
        pan: true,
        reset: true,
      },
    },
    zoom: {
      enabled: true, // Enable zoom functionality
      type: "x", // 'x', 'y', or 'xy' for zoom direction
      autoScaleYaxis: true, // Auto-scale Y-axis when zooming X-axis
      zoomedArea: {
        fill: {
          color: "#90CAF9",
          opacity: 0.4,
        },
        stroke: {
          color: "#0D47A1",
          opacity: 0.4,
          width: 1,
        },
      },
    },
  },
  dataLabels: {
    enabled: false,
  },
  stroke: {
    width: 3,
    curve: "smooth",
  },
  colors: ["#5b69bc", "#35b8e0", "#f9c851", "#ff5b5b", "#10c469"],
  xaxis: {
    type: "datetime",
    labels: {
      datetimeFormatter: {
        year: "yyyy",
        month: "MMM yy",
        day: "dd MMM",
        hour: "HH:mm",
      },
    },
    title: {
      text: "Time",
    },
  },
  yaxis: {
    title: {
      text: "Reading",
    },
  },
  tooltip: {
    x: {
      format: "dd MMM yyyy HH:mm",
    },
    fixed: {
      enabled: false,
      position: "topRight",
    },
  },
  grid: {
    row: {
      colors: ["transparent", "transparent"],
      opacity: 0.2,
    },
    borderColor: "#f1f3fa",
    padding: {
      bottom: 5,
    },
  },
  legend: {
    offsetY: 5,
  },
};

/* ------------------------------------------------------------------
   SplineArea Chart Component with Different Layouts
------------------------------------------------------------------ */
interface SplineAreaProps {
  deviceId: string | undefined;
  deviceVariantParam: string | undefined;
  currentParamValue: string | null;
  paramStats: {
    min_param: string;
    max_param: string;
    avg_param: string;
  } | null;
  metric: DeviceMetricData | null;
  setParamStats: (
    stats: { min_param: string; max_param: string; avg_param: string } | null
  ) => void;
  history: DeviceMetricData[];
  setHistory: (history: DeviceMetricData[]) => void;
  pagination: PaginationData | null;
  setPagination: (pagination: PaginationData | null) => void;
  // Add ref to expose the fetch function
  onFetchDataRef?: React.MutableRefObject<
    ((page?: number, limit?: number) => Promise<void>) | null
  >;
}

const SplineArea: React.FC<SplineAreaProps> = ({
  deviceId,
  deviceVariantParam,
  currentParamValue,
  paramStats,
  metric,
  setParamStats,
  history,
  setHistory,
  pagination,
  setPagination,
  onFetchDataRef,
}) => {
  const [activeChartTab, setActiveChartTab] = useState<
    "realTime" | "historical"
  >("realTime");
  const [realTimeIntervalSelection, setRealTimeIntervalSelection] =
    useState("15");
  const [historicalSubTab, setHistoricalSubTab] = useState<"last" | "range">(
    "last"
  );
  const [lastHistoricalIntervalSelection, setLastHistoricalIntervalSelection] =
    useState("15");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [chartSeriesData, setChartSeriesData] = useState<ApexAxisChartSeries>(
    []
  );
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState<string | null>(null);

  const show = (v: unknown) => (v === null || v === "" ? "—" : String(v));

  // Set initial dates to today
  useEffect(() => {
    const todayDate = new Date();
    const formattedDate = todayDate.toISOString().split("T")[0];
    setStartDate(formattedDate);
    setEndDate(formattedDate);
  }, []);

  // Helper function to format date for display
  const formatDateForDisplay = (dateString: string): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    return date.toLocaleDateString("en-GB", options);
  };

  // Helper function to get interval display text
  const getIntervalDisplayText = (interval: string): string => {
    const intervalMap: { [key: string]: string } = {
      "15": "15 minutes",
      "30": "30 minutes",
      "60": "1 hour",
      "180": "3 hours",
      "360": "6 hours",
      "720": "12 hours",
      "1440": "1 day",
      "4320": "3 days",
      "10080": "7 days",
    };
    return intervalMap[interval] || interval;
  };

  // Function to get summary date range text
  const getSummaryDateRange = (): string => {
    const currentDate = new Date();

    if (activeChartTab === "realTime") {
      const intervalMinutes = parseInt(realTimeIntervalSelection);
      const startTime = new Date(
        currentDate.getTime() - intervalMinutes * 60 * 1000
      );
      return `${formatDateForDisplay(
        startTime.toISOString()
      )} - ${formatDateForDisplay(currentDate.toISOString())}`;
    } else {
      if (historicalSubTab === "last") {
        const intervalMinutes = parseInt(lastHistoricalIntervalSelection);
        const startTime = new Date(
          currentDate.getTime() - intervalMinutes * 60 * 1000
        );
        return `${formatDateForDisplay(
          startTime.toISOString()
        )} - ${formatDateForDisplay(currentDate.toISOString())}`;
      } else {
        if (startDate && endDate) {
          const startDateTime = new Date(startDate);
          const endDateTime = new Date(endDate);
          endDateTime.setHours(23, 59, 59, 999);
          return `${formatDateForDisplay(
            startDateTime.toISOString()
          )} - ${formatDateForDisplay(endDateTime.toISOString())}`;
        } else {
          return "Select date range";
        }
      }
    }
  };

  // Function to fetch both graph and history data with pagination
  const fetchGraphAndHistoryData = useCallback(
    async (page = 1, limit = 10) => {
      if (!deviceId || !deviceVariantParam) {
        setChartError(
          "Device ID or parameter variant is missing for chart data."
        );
        setChartSeriesData([]);
        setChartLoading(false);
        return;
      }

      setChartLoading(true);
      setChartError(null);
      let queryParams = "";

      if (activeChartTab === "realTime") {
        queryParams = `?paramType=${deviceVariantParam}&lastInterval=${realTimeIntervalSelection}&alltype=all`;
      } else {
        if (historicalSubTab === "last") {
          queryParams = `?paramType=${deviceVariantParam}&lastInterval=${lastHistoricalIntervalSelection}&alltype=all`;
        } else {
          if (!startDate || !endDate) {
            setChartError(
              "Please select both start and end dates for the range."
            );
            setChartLoading(false);
            setChartSeriesData([]);
            return;
          }
          queryParams = `?paramType=${deviceVariantParam}&rangeFrom=${startDate}&rangeTo=${endDate}&alltype=all`;
        }
      }

      try {
        // Fetch graph data
        const graphResponse = await getECDeviceGraphData(deviceId, queryParams);
        console.log("Graph response data:", graphResponse?.data);

        if (graphResponse?.data) {
          setChartSeriesData(graphResponse.data.finalResponse || []);
          setParamStats(graphResponse.data.minmaxdata || null);
        }

        // Fetch history data with same parameters and pagination
        let historyQueryParams = "";
        if (activeChartTab === "realTime") {
          // For real-time, just get latest data without specific range
          historyQueryParams = `?page=${page}&limit=${limit}`;
        } else {
          if (historicalSubTab === "last") {
            historyQueryParams = `?lastInterval=${lastHistoricalIntervalSelection}&page=${page}&limit=${limit}`;
          } else {
            // For range selection, apply the same date range to history
            historyQueryParams = `?rangeFrom=${startDate}&rangeTo=${endDate}&page=${page}&limit=${limit}`;
          }
        }

        const historyResponse = await fetchDeviceDataHistory(
          deviceId,
          deviceVariantParam,
          historyQueryParams
        );

        setHistory(historyResponse.data?.data || []);
        setPagination(historyResponse.data?.pagination || null);
      } catch (error: any) {
        console.error("Error fetching graph and history data:", error);
        setChartError(
          error?.response?.data?.message ||
            "Failed to load chart and history data."
        );
        setChartSeriesData([]);
      } finally {
        setChartLoading(false);
      }
    },
    [
      deviceId,
      deviceVariantParam,
      activeChartTab,
      realTimeIntervalSelection,
      historicalSubTab,
      lastHistoricalIntervalSelection,
      startDate,
      endDate,
    ]
  );

  // Expose the fetch function through ref
  useEffect(() => {
    if (onFetchDataRef) {
      onFetchDataRef.current = fetchGraphAndHistoryData;
    }
  }, [fetchGraphAndHistoryData, onFetchDataRef]);

  // Effect to fetch chart and history data whenever selection changes
  useEffect(() => {
    fetchGraphAndHistoryData();
  }, [fetchGraphAndHistoryData]);

  const handleRealTimeSelectChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setRealTimeIntervalSelection(e.target.value);
    },
    []
  );

  const handleLastHistoricalSelectChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLastHistoricalIntervalSelection(e.target.value);
    },
    []
  );

  const handleRangeUpdate = useCallback(() => {
    // This will trigger the useEffect to fetch new data
    fetchGraphAndHistoryData();
  }, [fetchGraphAndHistoryData]);

  // Memoize chart options for performance
  const memoizedChartOptions: ApexOptions = useMemo(() => {
    return {
      ...baseSplineChartOptions,
      series: chartSeriesData,
    };
  }, [chartSeriesData]);

  // Real Time Layout - Two boxes on LEFT, Chart on RIGHT
  if (activeChartTab === "realTime") {
    return (
      <Card className="mb-4 shadow-sm border-0">
        <Card.Header className="bg-light fw-semibold p-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0">{deviceVariantParam?.toUpperCase()}</h5>
          <div className="d-flex align-items-center gap-2">
            <Button
              variant="primary"
              className="d-flex align-items-center gap-2"
              onClick={() => setActiveChartTab("realTime")}
            >
              Real Time
            </Button>
            <Button
              variant="outline-secondary"
              onClick={() => setActiveChartTab("historical")}
            >
              Historical
            </Button>
            <Dropdown>
              <Dropdown.Toggle variant="outline-primary" size="sm">
                Filter
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <div className="p-3" style={{ minWidth: "200px" }}>
                  <div className="fw-semibold mb-2">Time window</div>
                  <Form.Select
                    value={realTimeIntervalSelection}
                    onChange={handleRealTimeSelectChange}
                    size="sm"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="180">3 hours</option>
                    <option value="360">6 hours</option>
                    <option value="720">12 hours</option>
                    <option value="1440">1 day</option>
                    <option value="4320">3 days</option>
                    <option value="10080">7 days</option>
                  </Form.Select>
                </div>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Card.Header>
        <Card.Body>
          <Row>
            {/* LEFT COLUMN - Two boxes stacked vertically */}
            <Col xs={12} md={4}>
              {/* Box 1: Current Value */}
              <Card className="mb-3 shadow-sm border-0">
                <Card.Body>
                  <div className="d-flex align-items-center mb-3">
                    <IconifyIcon
                      icon="tabler:droplet"
                      className="fs-1 text-primary me-2"
                    />
                    <div>
                      <h5 className="mb-0 text-primary">
                        {deviceVariantParam?.charAt(0).toUpperCase() +
                          deviceVariantParam?.slice(1)}
                      </h5>
                      <small className="text-muted">Current Value</small>
                    </div>
                  </div>
                  <h2 className="display-4 fw-bold mb-0">
                    {currentParamValue !== null
                      ? Number(currentParamValue)
                      : show("")}{" "}
                    <small className="text-muted fs-5">ppm</small>
                  </h2>

                  <small className="text-muted">
                    Last Updated:{" "}
                    {show(
                      metric?.last_updated_at
                        ? new Date(metric.last_updated_at).toLocaleTimeString()
                        : ""
                    )}
                  </small>
                </Card.Body>
              </Card>

              {/* Box 2: Daily Stats */}
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <div className="d-flex align-items-center mb-3">
                    <IconifyIcon
                      icon="tabler:chart-area-line"
                      className="fs-1 text-success me-2"
                    />
                    <div>
                      <h5 className="mb-0 text-success">
                        Stats (
                        {getIntervalDisplayText(realTimeIntervalSelection)})
                      </h5>
                      <small className="text-muted">Min, Avg, Max</small>
                    </div>
                  </div>
                  <Row>
                    <Col xs={4} className="text-center">
                      <h4 className="mb-0 text-danger">
                        {paramStats?.min_param
                          ? parseFloat(paramStats.min_param).toFixed(2)
                          : show("")}
                      </h4>
                      <small className="text-muted">Min</small>
                    </Col>
                    <Col xs={4} className="text-center">
                      <h4 className="mb-0 text-info">
                        {paramStats?.avg_param
                          ? parseFloat(paramStats.avg_param).toFixed(2)
                          : show("")}
                      </h4>
                      <small className="text-muted">Avg</small>
                    </Col>
                    <Col xs={4} className="text-center">
                      <h4 className="mb-0 text-warning">
                        {paramStats?.max_param
                          ? parseFloat(paramStats.max_param).toFixed(2)
                          : show("")}
                      </h4>
                      <small className="text-muted">Max</small>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>

            {/* RIGHT COLUMN - Chart */}
            <Col xs={12} md={8}>
              {chartLoading ? (
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ height: "360px" }}
                >
                  <Spinner animation="border" variant="primary" />
                </div>
              ) : chartError ? (
                <Alert variant="danger" className="text-center m-3">
                  {chartError}
                </Alert>
              ) : chartSeriesData && chartSeriesData.length > 0 ? (
                <ReactApexChart
                  height={360}
                  options={memoizedChartOptions}
                  series={chartSeriesData}
                  type="area"
                />
              ) : (
                <Alert variant="info" className="text-center m-3">
                  No chart data available for the selected period and parameter.
                </Alert>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>
    );
  }

  // Historical Layout - One box ABOVE, Chart BELOW
  return (
    <div>
      {/* Historical Header with controls */}
      <Card className="mb-3 shadow-sm border-0">
        <Card.Header className="bg-light fw-semibold p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">{deviceVariantParam?.toUpperCase()}</h5>
            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-secondary"
                onClick={() => setActiveChartTab("realTime")}
              >
                Real Time
              </Button>
              <Button
                variant="primary"
                className="d-flex align-items-center gap-2"
                onClick={() => setActiveChartTab("historical")}
              >
                Historical
              </Button>
            </div>
          </div>

          {/* Historical Sub-navigation */}
          <div className="row">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">Last</span>
                  {historicalSubTab === "last" && paramStats && (
                    <div className="d-flex align-items-center gap-2">
                      <span className="small">Min</span>
                      <span className="badge bg-light text-dark">
                        {parseFloat(paramStats.min_param).toFixed(1)} ppm
                      </span>
                      <span className="small">Max</span>
                      <span className="badge bg-light text-dark">
                        {parseFloat(paramStats.max_param).toFixed(1)} ppm
                      </span>
                      <span className="small">Avg</span>
                      <span className="badge bg-light text-dark">
                        {parseFloat(paramStats.avg_param).toFixed(1)} ppm
                      </span>
                    </div>
                  )}
                </div>
                <div className="card-body">
                  <Form.Select
                    value={lastHistoricalIntervalSelection}
                    onChange={handleLastHistoricalSelectChange}
                    onClick={() => setHistoricalSubTab("last")}
                    className={
                      historicalSubTab === "last" ? "border-primary" : ""
                    }
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="180">3 hours</option>
                    <option value="360">6 hours</option>
                    <option value="720">12 hours</option>
                    <option value="1440">1 day</option>
                    <option value="4320">3 days</option>
                    <option value="10080">7 days</option>
                  </Form.Select>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-outline-primary d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">Range</span>
                  {historicalSubTab === "range" && paramStats && (
                    <div className="d-flex align-items-center gap-2">
                      <span className="small">Min</span>
                      <span className="badge bg-light text-dark">
                        {parseFloat(paramStats.min_param).toFixed(1)} ppm
                      </span>
                      <span className="small">Max</span>
                      <span className="badge bg-light text-dark">
                        {parseFloat(paramStats.max_param).toFixed(1)} ppm
                      </span>
                      <span className="small">Avg</span>
                      <span className="badge bg-light text-dark">
                        {parseFloat(paramStats.avg_param).toFixed(1)} ppm
                      </span>
                    </div>
                  )}
                </div>
                <div className="card-body">
                  <div className="row g-2">
                    <div className="col-5">
                      <Form.Control
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        onClick={() => setHistoricalSubTab("range")}
                        size="sm"
                        className={
                          historicalSubTab === "range" ? "border-primary" : ""
                        }
                      />
                    </div>
                    <div className="col-2 text-center d-flex align-items-center justify-content-center">
                      <small>to</small>
                    </div>
                    <div className="col-5">
                      <Form.Control
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        onClick={() => setHistoricalSubTab("range")}
                        size="sm"
                        className={
                          historicalSubTab === "range" ? "border-primary" : ""
                        }
                      />
                    </div>
                  </div>
                  <div className="d-flex gap-2 mt-2">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={handleRangeUpdate}
                    >
                      Update
                    </Button>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => {
                        const todayDate = new Date()
                          .toISOString()
                          .split("T")[0];
                        setStartDate(todayDate);
                        setEndDate(todayDate);
                      }}
                    >
                      Reset to Today
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card.Header>
      </Card>

      {/* Stats box above the chart with dynamic date range */}
      <Card className="mb-3 shadow-sm border-0">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h6 className="mb-0">Summary</h6>
              <small className="text-muted">{getSummaryDateRange()}</small>
            </div>
            <div className="d-flex align-items-center gap-4">
              <div className="text-center">
                <div className="fw-bold text-danger">Minimum</div>
                <div className="h5 mb-0">
                  {paramStats?.min_param
                    ? parseFloat(paramStats.min_param).toFixed(1)
                    : "—"}{" "}
                  ppm
                </div>
              </div>
              <div className="text-center">
                <div className="fw-bold text-success">Average</div>
                <div className="h5 mb-0">
                  {paramStats?.avg_param
                    ? parseFloat(paramStats.avg_param).toFixed(1)
                    : "—"}{" "}
                  ppm
                </div>
              </div>
              <div className="text-center">
                <div className="fw-bold text-warning">Maximum</div>
                <div className="h5 mb-0">
                  {paramStats?.max_param
                    ? parseFloat(paramStats.max_param).toFixed(1)
                    : "—"}{" "}
                  ppm
                </div>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Chart below the stats */}
      <Card className="shadow-sm border-0">
        <Card.Body>
          {chartLoading ? (
            <div
              className="d-flex justify-content-center align-items-center"
              style={{ height: "360px" }}
            >
              <Spinner animation="border" variant="primary" />
            </div>
          ) : chartError ? (
            <Alert variant="danger" className="text-center m-3">
              {chartError}
            </Alert>
          ) : chartSeriesData && chartSeriesData.length > 0 ? (
            <ReactApexChart
              height={360}
              options={memoizedChartOptions}
              series={chartSeriesData}
              type="area"
            />
          ) : (
            <Alert variant="info" className="text-center m-3">
              No chart data available for the selected period and parameter.
            </Alert>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

/* ------------------------------------------------------------------
   Pagination Component
------------------------------------------------------------------ */
interface ReadingsTablePaginationProps {
  pagination: PaginationData | null;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

const ReadingsTablePagination: React.FC<ReadingsTablePaginationProps> = ({
  pagination,
  onPageChange,
  onLimitChange,
}) => {
  if (!pagination) return null;

  const { currentPage, totalPages, totalItems, limit } = pagination;

  // Generate page numbers array
  const generatePageNumbers = () => {
    const pages = [];
    const showPages = 5; // Number of pages to show
    let startPage = Math.max(1, currentPage - Math.floor(showPages / 2));
    let endPage = Math.min(totalPages, startPage + showPages - 1);

    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < showPages) {
      startPage = Math.max(1, endPage - showPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  const pageNumbers = generatePageNumbers();

  return (
    <div className="d-flex justify-content-between align-items-center p-3 border-top">
      {/* Left side - Items info and limit selector */}
      <div className="d-flex align-items-center gap-3">
        <div className="text-muted small">
          Showing <strong>{(currentPage - 1) * limit + 1}</strong> to{" "}
          <strong>{Math.min(currentPage * limit, totalItems)}</strong> of{" "}
          <strong>{totalItems}</strong> entries
        </div>
        <div className="d-flex align-items-center gap-2">
          <label className="text-muted small mb-0">Show:</label>
          <Form.Select
            size="sm"
            style={{ width: "80px" }}
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </Form.Select>
        </div>
      </div>

      {/* Right side - Pagination controls */}
      <div className="d-flex align-items-center gap-2">
        {totalPages > 1 && (
          <Pagination className="mb-0">
            {/* First Page */}
            {currentPage > 1 && (
              <>
                <Pagination.First
                  onClick={() => onPageChange(1)}
                  title="First Page"
                />
                <Pagination.Prev
                  onClick={() => onPageChange(currentPage - 1)}
                  title="Previous Page"
                />
              </>
            )}

            {/* Show ellipsis if there are pages before the visible range */}
            {pageNumbers[0] > 1 && (
              <>
                <Pagination.Item onClick={() => onPageChange(1)}>
                  1
                </Pagination.Item>
                {pageNumbers[0] > 2 && <Pagination.Ellipsis disabled />}
              </>
            )}

            {/* Page Numbers */}
            {pageNumbers.map((page) => (
              <Pagination.Item
                key={page}
                active={page === currentPage}
                onClick={() => onPageChange(page)}
              >
                {page}
              </Pagination.Item>
            ))}

            {/* Show ellipsis if there are pages after the visible range */}
            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <>
                {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                  <Pagination.Ellipsis disabled />
                )}
                <Pagination.Item onClick={() => onPageChange(totalPages)}>
                  {totalPages}
                </Pagination.Item>
              </>
            )}

            {/* Last Page */}
            {currentPage < totalPages && (
              <>
                <Pagination.Next
                  onClick={() => onPageChange(currentPage + 1)}
                  title="Next Page"
                />
                <Pagination.Last
                  onClick={() => onPageChange(totalPages)}
                  title="Last Page"
                />
              </>
            )}
          </Pagination>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------
   Main page component
------------------------------------------------------------------ */
export default function DeviceDetailPage() {
  const { id, devicevariant } = useParams<{
    id: string;
    devicevariant: string;
  }>();

  const [device, setDevice] = useState<DeviceDetailData | null>(null);
  const [metric, setMetric] = useState<DeviceMetricData | null>(null);
  const [history, setHistory] = useState<DeviceMetricData[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hardwareId, setHardwareId] = useState();

  const [currentParamValue, setCurrentParamValue] = useState<string | null>(
    null
  );
  const [paramStats, setParamStats] = useState<{
    min_param: string;
    max_param: string;
    avg_param: string;
  } | null>(null);

  // Create a ref to get the fetch function from SplineArea
  const fetchDataRef = useRef<
    ((page?: number, limit?: number) => Promise<void>) | null
  >(null);

  /* Helper to render empty values */
  const show = (v: unknown) => (v === null || v === "" ? "—" : String(v));

  // Pagination handlers
  const handlePageChange = (page: number) => {
    if (pagination && page !== pagination.currentPage && fetchDataRef.current) {
      fetchDataRef.current(page, pagination.limit);
    }
  };

  const handleLimitChange = (limit: number) => {
    if (pagination && limit !== pagination.limit && fetchDataRef.current) {
      fetchDataRef.current(1, limit); // Reset to first page when changing limit
    }
  };

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetchECDeviceInfo(id);
        setDevice(res.data);
      } catch (err: any) {
        setError("Failed to fetch device details");
        showErrorToast(
          "Error",
          err?.response?.data?.message ||
            "Something went wrong fetching device info"
        );
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const socket = io("http://localhost:5000");
    console.log("Connecting socket for device:", id);

    socket.on(`new_data_${id}`, (newMetric: DeviceMetricData) => {
      console.log("Real-time metric update:", newMetric);
      setCurrentParamValue(
        newMetric[devicevariant as keyof DeviceMetricData] as string
      );
      setMetric(newMetric);
    });

    socket.on("connect_error", (err: any) => {
      console.error("Socket connection error:", err);
      showErrorToast("Socket Error", "Real-time updates unavailable.");
    });

    return () => {
      console.log("Disconnecting socket for device:", id);
      socket.disconnect();
    };
  }, [id, devicevariant]);

  /* Fetch latest telemetry row for the specific parameter */
  useEffect(() => {
    if (!id || !devicevariant) return;
    (async () => {
      try {
        const res = await getParamCurrentValue(id, devicevariant);
        setCurrentParamValue(res.data);
      } catch (err: any) {
        showErrorToast(
          "Error",
          err?.response?.data?.message ||
            "Unable to load current parameter value"
        );
      }
    })();
  }, [id, devicevariant]);

  /* Initial fetch for stats only - history will be managed by SplineArea component */
  useEffect(() => {
    if (!id || !devicevariant) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");

    (async () => {
      try {
        const statsRes = await getParamStats(id, devicevariant);
        setParamStats(statsRes.data);

        // Get initial history data to set hardwareId
        const initialHistoryRes = await fetchDeviceDataHistory(
          id,
          devicevariant
        );
        if (initialHistoryRes.data && initialHistoryRes.data.length > 0) {
          setHardwareId(initialHistoryRes.data[0].device_id);
        }
      } catch (err: any) {
        setError("Failed to fetch device data or parameter details.");
        showErrorToast(
          "Error",
          err?.response?.data?.message ||
            "Something went wrong fetching data for this parameter."
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [id, devicevariant]);

  // Handle Export Data click
  const handleExportData = async () => {
    if (!id) {
      showErrorToast("Error", "Device ID not found for export.");
      return;
    }
    try {
      const response = await exportDeviceVariantDetails(id, devicevariant);

      const contentDisposition = response.headers["content-disposition"];
      let filename = `device_details_${id}.csv`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="([^"]+)"/);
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
      showSuccessToast("Success", "Device data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export device data."
      );
    }
  };

  // Helper functions for date/time formatting
  function formatUtcDateShort(dateStr: string | undefined): string {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    const year = String(date.getUTCFullYear()).slice(2);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatUtcTimeShort(dateStr: string | undefined): string {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    let hours = date.getUTCHours();
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedHours = String(hours).padStart(2, "0");
    return `${formattedHours}:${minutes} ${ampm}`;
  }

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error || !device || !devicevariant)
    return (
      <div className="mt-4">
        <Alert variant="danger">
          {error || "Device or parameter not found."}
        </Alert>
      </div>
    );

  return (
    <Container fluid>
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <Link to="/dashboard">
                  <IconifyIcon icon="tabler:home" className="fs-3" />
                </Link>{" "}
                /<Link to="/apps/devices">Devices</Link> /
                <Link to={`/apps/device/${id}`}>
                  {deviceIdHide(hardwareId)}
                </Link>{" "}
                /
                <h3 className="mb-0 fs-4">
                  {devicevariant.charAt(0).toUpperCase() +
                    devicevariant.slice(1)}
                </h3>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col className="d-flex gap-3">
          <IconifyIcon
            className="fs-2"
            icon="tabler:device-desktop-analytics"
          />
          <div>
            <h3>Device Analytics</h3>
            <p>
              Last Updated:{" "}
              {device?.last_updated_at
                ? `${formatUtcDateShort(
                    device.last_updated_at
                  )} ${formatUtcTimeShort(device.last_updated_at)}`
                : "—"}
            </p>
          </div>
        </Col>
      </Row>

      <Row className="mt-3">
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="">
                <b className="mb-0 fs-3">Device</b>
                <h3 className="mb-0 fs-4">{deviceIdHide(hardwareId)}</h3>
              </div>

              <div className="text-center">
                <h3>
                  {devicevariant.charAt(0).toUpperCase() +
                    devicevariant.slice(1)}
                </h3>
                <p>Disinfectant level in water</p>
              </div>

              <div>
                <Button
                  variant="primary"
                  className="btn mb-sm-0 mb-2"
                  onClick={handleExportData}
                >
                  <IconifyIcon icon="tabler:plus" className="fs-20 me-2" />{" "}
                  Export Data
                </Button>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      {/* Chart Component - Now handles its own layout based on tab */}
      <Row className="mt-3">
        <Col xs={12}>
          <SplineArea
            deviceId={id}
            deviceVariantParam={devicevariant}
            currentParamValue={currentParamValue}
            paramStats={paramStats}
            metric={metric}
            setParamStats={setParamStats}
            history={history}
            setHistory={setHistory}
            pagination={pagination}
            setPagination={setPagination}
            onFetchDataRef={fetchDataRef}
          />
        </Col>
      </Row>

      <Row className="mt-3">
        <Col>
          {/* History table with pagination */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-light fw-semibold d-flex justify-content-between align-items-center">
              <span>
                {devicevariant.charAt(0).toUpperCase() + devicevariant.slice(1)}{" "}
                Readings
              </span>
              {pagination && (
                <div className="d-flex align-items-center gap-2 text-muted small">
                  <IconifyIcon icon="tabler:database" className="me-1" />
                  Total: {pagination.totalItems} records
                </div>
              )}
            </Card.Header>
            <Card.Body className="p-0">
              <Table
                responsive
                striped
                hover
                className="mb-0 small text-center"
              >
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Device ID</th>
                    <th>
                      {devicevariant.charAt(0).toUpperCase() +
                        devicevariant.slice(1)}{" "}
                      (ppm)
                    </th>
                    <th>Temperature (°C)</th>
                    <th>Status</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-4">
                        <div className="d-flex flex-column align-items-center gap-2">
                          <IconifyIcon
                            icon="tabler:database-off"
                            className="fs-1 text-muted"
                          />
                          <span className="text-muted">
                            No data available for the selected criteria
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    history.map((row, index) => (
                      <tr key={row.created_at + row.device_id + index}>
                        <td>{formatUtcDateShort(row.created_at)}</td>
                        <td>{formatUtcTimeShort(row.created_at)}</td>
                        <td>
                          <code className="small text-primary">
                            {show(deviceIdHide(row.device_id))}
                          </code>
                        </td>
                        <td>
                          <span
                            className={
                              row.status_name === "SAFE"
                                ? "text-success fw-bold"
                                : row.status_name === "HIGH"
                                ? "text-warning fw-bold"
                                : row.status_name === "LOW"
                                ? "text-danger fw-bold"
                                : ""
                            }
                          >
                            {show(row[devicevariant as keyof DeviceMetricData])}
                          </span>
                        </td>
                        <td>
                          <span
                            className={
                              Number(row.temperature) > 25
                                ? "text-warning"
                                : Number(row.temperature) === 25
                                ? "text-success"
                                : "text-info"
                            }
                          >
                            {show(row.temperature)}
                          </span>
                        </td>
                        <td>
                          <span
                            className={
                              Number(row.temperature) > 25
                                ? "badge bg-warning text-dark"
                                : Number(row.temperature) === 25
                                ? "badge bg-success"
                                : "badge bg-info"
                            }
                          >
                            {Number(row.temperature) > 25
                              ? "HIGH"
                              : Number(row.temperature) === 25
                              ? "SAFE"
                              : "NORMAL"}
                          </span>
                        </td>
                        <td>
                          <span
                            className={
                              Number(row.change) > 0
                                ? "text-success"
                                : Number(row.change) < 0
                                ? "text-danger"
                                : "text-muted"
                            }
                          >
                            {Number(row.change) > 0 && "+"}
                            {show(row.change)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>

            {/* Pagination Component */}
            <ReadingsTablePagination
              pagination={pagination}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
