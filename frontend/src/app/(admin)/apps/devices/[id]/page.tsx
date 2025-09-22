import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import {
  Card,
  Col,
  Row,
  Spinner,
  Alert,
  Container,
  Table,
  Button,
  Dropdown,
  Form,
  Nav,
  CardHeader,
  Badge,
} from "react-bootstrap";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import {
  fetchDeviceInfo,
  fetchDeviceData,
  fetchDeviceHistory,
  exportDeviceDetails,
  getDeviceGraphData,
} from "@/api/adminApi";
import ReactApexChart from "react-apexcharts";
import IconifyIcon from "@/components/wrappers/IconifyIcon"; // Assuming this path is correct
import io from "socket.io-client";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { ApexOptions } from "apexcharts";
import { deviceIdHide } from "@/helpers/helper";
import { Pagination } from "react-bootstrap";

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
  protocol_name: string | null;
  status_name: string | null;
  organization_name: string | null;
  facility_name: string | null;
  region_name: string | null;
  city_name: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  variant_name: string | null;
  device_mode_name: string | null;
  mode_id: number | null;
}

export interface DeviceMetricData {
  ph: string;
  chlorine: string;
  tds: string;
  temperature: string;
  conductivity: string;
  created_at: string;
  avg_ph_today: string;
  avg_chlorine_today: string;
  avg_tds_today: string;
  avg_temperature_today: string;
  avg_conductivity_today: string;
}

// New interface for mode_id 1 data
export interface Mode1MetricData {
  data_id: string;
  device_id: string;
  r11: string;
  r12: string;
  r13: string;
  r14: string;
  r21: string;
  r22: string;
  r23: string;
  r24: string;
  r31: string;
  r32: string;
  r33: string;
  r34: string;
  t1: string;
  t2: string;
  c1: string;
  c2: string;
  r11_2w: string;
  r12_2w: string;
  r33_2w: string;
  r34_2w: string;
  chlorine: string;
  conductivity: string;
  tds: string;
  ph: string;
  temperature: string;
  created_at: string;
}

/* ------------------------------------------------------------------
   Base ApexChart Options (defined once)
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
  colors: [
    "#5b69bc", // Example color 1
    "#35b8e0", // Example color 2
    "#f9c851", // Example color 3
    "#ff5b5b", // Example color 4
    "#10c469", // Example color 5
  ],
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
      enabled: false, // Tooltip position is relative to series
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
   SplineArea Chart Component (Self-contained)
------------------------------------------------------------------ */
interface SplineAreaProps {
  deviceId: string | undefined;
  setHistory: React.Dispatch<
    React.SetStateAction<(DeviceMetricData | Mode1MetricData)[]>
  >;
  historyPagination: {
    page: number;
    limit: number;
    total: number;
  };
  setHistoryPagination: React.Dispatch<
    React.SetStateAction<{
      page: number;
      limit: number;
      total: number;
    }>
  >;
  setLoadingHistory: React.Dispatch<React.SetStateAction<boolean>>;
}

const handleExportData = async (id: any) => {
  if (!id) {
    showErrorToast("Error", "Device ID not found for export.");
    return;
  }
  try {
    const response = await exportDeviceDetails(id);

    const contentDisposition = response.headers["content-disposition"];
    let filename = `device_details_${id}.csv`;
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="([^"]+)"/);
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1];
      }
    }

    const url = window.URL.createObjectURL(new Blob([response.data]));
    console.log("url", url);
    const link = document.createElement("a");
    console.log("link", link);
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

let historyQueryParams;

const SplineArea: React.FC<SplineAreaProps> = ({
  deviceId,
  setHistory,
  historyPagination,
  setHistoryPagination,
  setLoadingHistory,
}) => {
  const [showRealTimeDropdown, setShowRealTimeDropdown] = useState(false);
  const [showHistoricalDropdown, setShowHistoricalDropdown] = useState(false);

  const [activeChartTab, setActiveChartTab] = useState<
    "realTime" | "historical"
  >("realTime");
  const [realTimeIntervalSelection, setRealTimeIntervalSelection] =
    useState("15"); // Value in minutes
  const [historicalSubTab, setHistoricalSubTab] = useState<"last" | "range">(
    "last"
  );
  const [lastHistoricalIntervalSelection, setLastHistoricalIntervalSelection] =
    useState("15"); // Value in minutes/seconds for history
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [chartSeriesData, setChartSeriesData] = useState<ApexAxisChartSeries>(
    []
  );
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedParameters, setSelectedParameters] = useState<string[]>([
    "all",
  ]);
  const [showParameterDropdown, setShowParameterDropdown] = useState(false);

  const parameterOptions = [
    { id: "all", label: "ALL" },
    { id: "ph", label: "pH" },
    { id: "chlorine", label: "Chlorine" },
    { id: "tds", label: "TDS" },
    { id: "conductivity", label: "Conductivity" },
    { id: "temperature", label: "Temperature" },
  ];

  const handleParameterChange = useCallback((parameterId: string) => {
    if (parameterId === "all") {
      setSelectedParameters(["all"]);
    } else {
      setSelectedParameters((prev) => {
        const filtered = prev.filter((p) => p !== "all");
        if (filtered.includes(parameterId)) {
          const newParams = filtered.filter((p) => p !== parameterId);
          return newParams.length === 0 ? ["all"] : newParams;
        } else {
          return [...filtered, parameterId];
        }
      });
    }
  }, []);

  // Refs for managing clicks outside the dropdowns to close them
  const realTimeDropdownRef = useRef<HTMLDivElement>(null);
  const historicalDropdownRef = useRef<HTMLDivElement>(null);
  const { id } = useParams<{ id: string }>();

  // Set initial dates to today
  useEffect(() => {
    const todayDate = new Date();
    const formattedDate = todayDate.toISOString().split("T")[0];
    setStartDate(formattedDate);
    setEndDate(formattedDate);
  }, []); // Run only once on mount

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        realTimeDropdownRef.current &&
        !realTimeDropdownRef.current.contains(event.target as Node)
      ) {
        setShowRealTimeDropdown(false);
      }
      if (
        historicalDropdownRef.current &&
        !historicalDropdownRef.current.contains(event.target as Node)
      ) {
        setShowHistoricalDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Effect to fetch chart data whenever selection changes
  // Effect to fetch chart data whenever selection changes
  useEffect(() => {
    if (!deviceId) {
      setChartError("Device ID is missing for chart data.");
      setChartSeriesData([]);
      setChartLoading(false);
      return;
    }

    // ✅ Only fetch data for Real Time mode automatically
    // ✅ For Historical mode, only fetch when specific conditions are met
    const shouldFetchData = () => {
      if (activeChartTab === "realTime") {
        return true; // Always fetch for real-time
      }

      if (activeChartTab === "historical") {
        if (historicalSubTab === "last") {
          // Only fetch when lastHistoricalIntervalSelection changes (not when just switching to 'last' tab)
          return true;
        }

        if (historicalSubTab === "range") {
          // For range, we'll handle this separately via handleRangeUpdate
          return false;
        }
      }

      return false;
    };

    if (!shouldFetchData()) {
      return; // Don't fetch data
    }

    const fetchGraphData = async () => {
      setChartLoading(true);
      setChartError(null);
      let queryParams = "";

      // Determine alltype parameter
      const alltypeParam = selectedParameters.includes("all")
        ? "all"
        : selectedParameters.join(",");

      if (activeChartTab === "realTime") {
        // Real-time chart data
        queryParams = `?paramType=all&lastInterval=${realTimeIntervalSelection}&alltype=${alltypeParam}`;
      } else if (
        activeChartTab === "historical" &&
        historicalSubTab === "last"
      ) {
        // Historical Last N interval
        queryParams = `?paramType=all&lastInterval=${lastHistoricalIntervalSelection}&alltype=${alltypeParam}`;
      }

      try {
        const response = await getDeviceGraphData(deviceId, queryParams);

        historyQueryParams =
          queryParams +
          `&page=${historyPagination.page}&limit=${historyPagination.limit}`;

        setLoadingHistory(true);

        const historyRes = await fetchDeviceHistory(
          deviceId,
          historyQueryParams
        );

        setHistory(historyRes.data.rows || []);
        setHistoryPagination((prev) => ({
          ...prev,
          page: historyRes.data.pagination?.page || prev.page,
          limit: historyRes.data.pagination?.limit || prev.limit,
          total: historyRes.data.pagination?.total || 0,
          totalPages: historyRes.data.pagination?.totalPages || 0,
        }));

        const formattedSeries = (response?.data?.finalResponse || []).map(
          (series: any) => ({
            ...series,
            data: series.data.map((point: any) => {
              let y = point.y;

              if (!isNaN(Number(y))) {
                const num = Number(y);

                // Check if it's in exponential form or extremely large
                if (num.toString().includes("e") || Math.abs(num) > 1e10) {
                  // Keep only first 3 characters of the full number string
                  y = num.toString().replace(/e.*$/, ""); // remove exponent
                  y = y.replace(".", ""); // remove dot if present
                  y = y.slice(0, 3); // take first 3 digits
                  if (num < 0) y = "-" + y.replace("-", ""); // keep negative sign
                } else {
                  // Normal decimal -> keep 3 decimals
                  y = num.toFixed(3);
                }
              }

              return { ...point, y };
            }),
          })
        );

        setChartSeriesData(response?.data?.finalResponse || []);
      } catch (error: any) {
        console.error("Error fetching graph data:", error);
        setChartError(
          error?.response?.data?.message || "Failed to load chart data."
        );
        setChartSeriesData([]);
      } finally {
        setChartLoading(false);
        setLoadingHistory(false);
      }
    };

    fetchGraphData();
  }, [
    deviceId,
    // Remove activeChartTab from dependencies to prevent auto-calls when switching
    // Remove historicalSubTab from dependencies to prevent auto-calls when switching tabs
    realTimeIntervalSelection, // Keep for real-time updates
    lastHistoricalIntervalSelection, // Keep for historical last interval updates
    // Remove startDate, endDate from dependencies - we'll handle range updates manually
    historyPagination.page,
    historyPagination.limit,
    selectedParameters,
  ]);

  // Add this new useEffect for auto-refresh graph data (similar to history refresh)
  useEffect(() => {
    if (!deviceId) return;

    let intervalId: NodeJS.Timeout;

    // Function to refresh graph data
    const refreshGraphData = async () => {
      // Only auto-refresh if we're in Real Time mode
      if (activeChartTab !== "realTime") {
        return;
      }

      try {
        const alltypeParam = selectedParameters.includes("all")
          ? "all"
          : selectedParameters.join(",");
        const queryParams = `?paramType=all&lastInterval=${realTimeIntervalSelection}&alltype=${alltypeParam}`;

        const response = await getDeviceGraphData(deviceId, queryParams);

        console.log(
          "Auto-refreshed graph data:",
          response?.data?.finalResponse
        );

        // Format the series data
        const formattedSeries = (response?.data?.finalResponse || []).map(
          (series: any) => ({
            ...series,
            data: series.data.map((point: any) => {
              let y = point.y;

              if (!isNaN(Number(y))) {
                const num = Number(y);

                // Check if it's in exponential form or extremely large
                if (num.toString().includes("e") || Math.abs(num) > 1e10) {
                  // Keep only first 3 characters of the full number string
                  y = num.toString().replace(/e.*$/, ""); // remove exponent
                  y = y.replace(".", ""); // remove dot if present
                  y = y.slice(0, 3); // take first 3 digits
                  if (num < 0) y = "-" + y.replace("-", ""); // keep negative sign
                } else {
                  // Normal decimal -> keep 3 decimals
                  y = num.toFixed(3);
                }
              }

              return { ...point, y };
            }),
          })
        );

        setChartSeriesData(formattedSeries);
        setChartError(null); // Clear any previous errors
      } catch (error: any) {
        console.error("Error auto-refreshing graph data:", error);
        // Don't set error state for auto-refresh failures to avoid disrupting user experience
      }
    };

    // Set up interval for auto-refresh (every 1 minute)
    intervalId = setInterval(refreshGraphData, 60000); // 60000ms = 1 minute

    // Clean up interval
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [deviceId, activeChartTab, realTimeIntervalSelection, selectedParameters]); // Dependencies for auto-refresh

  const handleRealTimeToggle = () => {
    setShowRealTimeDropdown(!showRealTimeDropdown);
    setShowHistoricalDropdown(false); // Close historical if real time is opened
    setActiveChartTab("realTime"); // Ensure Real Time tab is active
  };

  const handleHistoricalToggle = () => {
    setShowHistoricalDropdown(!showHistoricalDropdown);
    setShowRealTimeDropdown(false); // Close real time if historical is opened
    setActiveChartTab("historical"); // Ensure Historical tab is active
  };

  const handleRealTimeSelectChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setRealTimeIntervalSelection(e.target.value);
      // Optionally close dropdown after selection: setShowRealTimeDropdown(false);
    },
    []
  );

  const handleLastHistoricalSelectChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLastHistoricalIntervalSelection(e.target.value);
      // Optionally close dropdown after selection: setShowHistoricalDropdown(false);
    },
    []
  );

  const handleRangeUpdate = useCallback(async () => {
    if (!deviceId) {
      setChartError("Device ID is missing for chart data.");
      return;
    }

    if (!startDate || !endDate) {
      setChartError("Please select both start and end dates.");
      setChartLoading(false);
      setChartSeriesData([]);
      return;
    }

    setChartLoading(true);
    setChartError(null);

    // Determine alltype parameter
    const alltypeParam = selectedParameters.includes("all")
      ? "all"
      : selectedParameters.join(",");

    // Historical Range query
    const queryParams = `?rangeFrom=${startDate}&rangeTo=${endDate}&paramType=all&alltype=${alltypeParam}`;

    try {
      const response = await getDeviceGraphData(deviceId, queryParams);

      const historyQueryParams =
        queryParams +
        `&page=${historyPagination.page}&limit=${historyPagination.limit}`;

      setLoadingHistory(true);

      const historyRes = await fetchDeviceHistory(deviceId, historyQueryParams);

      setHistory(historyRes.data.rows || []);
      setHistoryPagination((prev) => ({
        ...prev,
        page: historyRes.data.pagination?.page || prev.page,
        limit: historyRes.data.pagination?.limit || prev.limit,
        total: historyRes.data.pagination?.total || 0,
        totalPages: historyRes.data.pagination?.totalPages || 0,
      }));

      const formattedSeries = (response?.data?.finalResponse || []).map(
        (series: any) => ({
          ...series,
          data: series.data.map((point: any) => {
            let y = point.y;

            if (!isNaN(Number(y))) {
              const num = Number(y);

              // Check if it's in exponential form or extremely large
              if (num.toString().includes("e") || Math.abs(num) > 1e10) {
                // Keep only first 3 characters of the full number string
                y = num.toString().replace(/e.*$/, ""); // remove exponent
                y = y.replace(".", ""); // remove dot if present
                y = y.slice(0, 3); // take first 3 digits
                if (num < 0) y = "-" + y.replace("-", ""); // keep negative sign
              } else {
                // Normal decimal -> keep 3 decimals
                y = num.toFixed(3);
              }
            }

            return { ...point, y };
          }),
        })
      );

      setChartSeriesData(formattedSeries);
    } catch (error: any) {
      console.error("Error fetching graph data:", error);
      setChartError(
        error?.response?.data?.message || "Failed to load chart data."
      );
      setChartSeriesData([]);
    } finally {
      setChartLoading(false);
      setLoadingHistory(false);
    }
  }, [
    deviceId,
    startDate,
    endDate,
    selectedParameters,
    historyPagination.page,
    historyPagination.limit,
  ]); // Add dependencies for range update

  // Memoize chart options for performance
  const memoizedChartOptions: ApexOptions = useMemo(() => {
    return {
      ...baseSplineChartOptions,
      series: chartSeriesData,
    };
  }, [chartSeriesData]);

  return (
    <Card className="mb-4 shadow-sm border-0">
      <Card.Header className="bg-light fw-semibold p-3 d-flex justify-content-between align-items-center">
        <h5 className="mb-0">All Charts</h5>
        <div className="d-flex align-items-center">
          <Dropdown
            show={showParameterDropdown}
            onToggle={() => setShowParameterDropdown(!showParameterDropdown)}
            as={Nav.Item}
            className="me-2"
          >
            <Dropdown.Toggle
              as={Button}
              variant="secondary"
              id="dropdown-parameters"
            >
              {selectedParameters.length === 0
                ? "Select Parameter"
                : parameterOptions.find(
                    (opt) => opt.id === selectedParameters[0]
                  )?.label}
            </Dropdown.Toggle>

            <Dropdown.Menu className="p-2" style={{ minWidth: "180px" }}>
              {parameterOptions.map((option) => (
                <Form.Check
                  key={option.id}
                  type="radio"
                  id={option.id}
                  name="parameter"
                  label={option.label}
                  checked={selectedParameters.includes(option.id)}
                  onChange={() => setSelectedParameters([option.id])} // <-- single selection
                  className="mb-2"
                />
              ))}
            </Dropdown.Menu>
          </Dropdown>

          {/* Real Time Dropdown */}
          <Dropdown
            show={showRealTimeDropdown}
            onToggle={handleRealTimeToggle}
            as={Nav.Item}
            className="me-2"
            ref={realTimeDropdownRef}
          >
            <Dropdown.Toggle
              as={Button}
              variant={activeChartTab === "realTime" ? "primary" : "secondary"}
              id="dropdown-realtime"
            >
              Real Time
            </Dropdown.Toggle>

            <Dropdown.Menu className="p-3" style={{ minWidth: "200px" }}>
              <div className="fw-semibold mb-1" style={{ fontSize: "0.9rem" }}>
                Time window
              </div>
              <Form.Select
                value={realTimeIntervalSelection}
                onChange={handleRealTimeSelectChange}
                style={{ minWidth: "150px" }} // Added minWidth for consistency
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
            </Dropdown.Menu>
          </Dropdown>

          {/* Historical Dropdown */}
          <Dropdown
            show={showHistoricalDropdown}
            onToggle={handleHistoricalToggle}
            as={Nav.Item}
            ref={historicalDropdownRef}
          >
            <Dropdown.Toggle
              as={Button}
              variant={
                activeChartTab === "historical" ? "primary" : "secondary"
              }
              id="dropdown-historical"
            >
              Historical
            </Dropdown.Toggle>

            <Dropdown.Menu className="p-3" style={{ minWidth: "400px" }}>
              {/* Last/Range Sub-tabs inside Historical Dropdown */}
              <Nav
                variant="pills"
                defaultActiveKey="last"
                onSelect={(selectedKey) =>
                  setHistoricalSubTab(selectedKey as "last" | "range")
                }
                className="mb-3"
              >
                <Nav.Item>
                  <Nav.Link eventKey="last">Last</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="range">Range</Nav.Link>
                </Nav.Item>
              </Nav>

              {/* Content based on Historical Sub-tab */}
              {historicalSubTab === "last" && (
                <div className="d-flex flex-column align-items-start">
                  <div
                    className="fw-semibold mb-1"
                    style={{ fontSize: "0.9rem" }}
                  >
                    Time window
                  </div>
                  <Form.Select
                    value={lastHistoricalIntervalSelection}
                    onChange={handleLastHistoricalSelectChange}
                    style={{ minWidth: "150px" }}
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
              )}

              {historicalSubTab === "range" && (
                <div className="d-flex flex-column align-items-start">
                  <div
                    className="fw-semibold mb-1"
                    style={{ fontSize: "0.9rem" }}
                  >
                    Time window
                  </div>
                  <div className="d-flex flex-wrap align-items-center">
                    <Form.Control
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      placeholder="Start Date"
                      className="me-2 mb-2"
                      style={{ width: "150px" }}
                    />
                    <span className="me-2 mb-2">To</span>
                    <Form.Control
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      placeholder="End Date"
                      className="me-3 mb-2"
                      style={{ width: "150px" }}
                    />
                    <div className="d-flex gap-2">
                      <Button variant="primary" onClick={handleRangeUpdate}>
                        Update
                      </Button>
                      <Button
                        variant="outline-secondary"
                        onClick={() => {
                          setStartDate("");
                          setEndDate("");
                        }}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Dropdown.Menu>
          </Dropdown>

          {/* Export Chart Button (if specific to chart, otherwise keep outside) */}
          <Button
            variant="primary"
            className="ms-3"
            onClick={() => handleExportData(id)}
          >
            Export Chart <i className="bi bi-download"></i>
          </Button>
        </div>
      </Card.Header>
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
            series={chartSeriesData} // Ensure this is only the series data
            type="area"
          />
        ) : (
          <Alert variant="info" className="text-center m-3">
            No chart data available for the selected period.
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
};

// --- DeviceDetail Main Component ---
export default function DeviceDetail() {
  const { id } = useParams<{ id: string }>();

  const [device, setDevice] = useState<DeviceDetailData | null>(null);
  const [metric, setMetric] = useState<DeviceMetricData | null>(null);
  const [history, setHistory] = useState<
    (DeviceMetricData | Mode1MetricData)[]
  >([]);
  const [historyPagination, setHistoryPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  console.log(metric);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showAllDeviceDetails, setShowAllDeviceDetails] = useState(false);

  useEffect(() => {
    if (!id) return;

    const socket = io("http://localhost:3002");

    socket.on(`new_data_${id}`, (newMetric: DeviceMetricData) => {
      console.log("Real-time metric update:", newMetric);

      setMetric(newMetric);
    });

    socket.on("connect_error", (err: any) => {
      console.error("Socket connection error:", err);
      showErrorToast("Socket Error", "Real-time updates unavailable.");
    });

    // Clean up on component unmount or id change
    return () => {
      console.log("Disconnecting socket for device:", id);
      socket.disconnect();
    };
  }, [id]); // Reconnect socket if ID changes

  /* Helper to render empty values */
  const show = (v: unknown) => (v === null || v === "" ? "—" : String(v));

  /* Fetch static device metadata */
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetchDeviceInfo(id);
        setDevice(res.data);
      } catch (err: any) {
        setError("Failed to fetch device details");
        showErrorToast(
          "Error",
          err?.response?.data?.message || "Something went wrong"
        );
      }
    })();
  }, [id]);

  /* Fetch latest telemetry row */
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetchDeviceData(id);

        setMetric(res.data);
      } catch (err: any) {
        // showErrorToast(
        //   "Error",
        //   err?.response?.data?.message || "Unable to load latest telemetry",
        // );
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const PaginationComponent = () => {
    const { page, totalPages, total, limit } = historyPagination;

    if (totalPages <= 1) return null;

    const startRecord = (page - 1) * limit + 1;
    const endRecord = Math.min(page * limit, total);
    console.log(metric);
    return (
      <Card className="shadow-sm border-0 mt-3">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <div className="d-flex align-items-center gap-3">
                <span className="text-muted">
                  Showing {startRecord} to {endRecord} of {total} entries
                </span>
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted">Show:</span>
                  <Form.Select
                    value={limit}
                    onChange={(e) => handleLimitChange(Number(e.target.value))}
                    style={{ width: "auto" }}
                    size="sm"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </Form.Select>
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="d-flex justify-content-end">
                <Pagination className="mb-0">
                  <Pagination.First
                    disabled={page === 1}
                    onClick={() => handlePageChange(1)}
                  />
                  <Pagination.Prev
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                  />

                  {/* Show page numbers */}
                  {(() => {
                    const pages = [];
                    const maxVisiblePages = 5;
                    let startPage = Math.max(
                      1,
                      page - Math.floor(maxVisiblePages / 2)
                    );
                    let endPage = Math.min(
                      totalPages,
                      startPage + maxVisiblePages - 1
                    );

                    if (endPage - startPage + 1 < maxVisiblePages) {
                      startPage = Math.max(1, endPage - maxVisiblePages + 1);
                    }

                    for (let i = startPage; i <= endPage; i++) {
                      pages.push(
                        <Pagination.Item
                          key={i}
                          active={i === page}
                          onClick={() => handlePageChange(i)}
                        >
                          {i}
                        </Pagination.Item>
                      );
                    }

                    return pages;
                  })()}

                  <Pagination.Next
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                  />
                  <Pagination.Last
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(totalPages)}
                  />
                </Pagination>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    );
  };

  useEffect(() => {
    if (!id) return;

    if (!historyQueryParams) {
      return;
    }

    const fetchHistoryData = async () => {
      try {
        const res = await fetchDeviceHistory(id, historyQueryParams);

        setHistory(res.data.rows || []);
      } catch (err: any) {
        showErrorToast(
          "Error",
          err?.response?.data?.message || "Unable to load history"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistoryData(); // Initial fetch

    // ✅ Refresh every 1 min
    const historyIntervalId = setInterval(fetchHistoryData, 60000);

    return () => clearInterval(historyIntervalId);
  }, [id, historyQueryParams]);

  const handlePageChange = useCallback((newPage: number) => {
    setHistoryPagination((prev) => ({
      ...prev,
      page: newPage,
    }));
  }, []);

  const handleLimitChange = useCallback((newLimit: number) => {
    setHistoryPagination((prev) => ({
      ...prev,
      limit: newLimit,
      page: 1, // Reset to first page when limit changes
    }));
  }, []);

  // Common position for map (you might want to use device.latitude/longitude if available and valid)
  const mapPosition: [number, number] =
    device?.latitude && device?.longitude
      ? [parseFloat(device.latitude), parseFloat(device.longitude)]
      : [26.9124, 75.7873]; // Default to Jaipur if coords are null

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
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedHours = String(hours).padStart(2, "0");
    return `${formattedHours}:${minutes} ${ampm}`;
  }

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error || !device)
    return (
      <div className="mt-4">
        <Alert variant="danger">{error || "Device not found."}</Alert>
      </div>
    );

  return (
    <Container fluid className="py-4">
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <Link to="/dashboard">
                  <IconifyIcon icon="tabler:home" className="fs-3" />
                </Link>{" "}
                /<Link to="/apps/devices">Devices</Link> /
                <h3 className="mb-0 fs-4">{deviceIdHide(device.device_id)}</h3>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <div>
                  <IconifyIcon
                    icon="tabler:devices"
                    className="fs-1 bg-primary text-white p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Device Analytics</h3>
                  <h5 className="mb-0 fs-5">
                    Last Updated On:{" "}
                    {device.last_updated_at
                      ? new Date(device.last_updated_at).toLocaleString(
                          undefined,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )
                      : "N/A"}
                  </h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>
      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 rounded-3">
            <Card.Header className="bg-primary text-white fw-semibold">
              Device Details
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive borderless hover className="mb-0 small">
                <tbody>
                  {/* Create an array of all device detail rows */}
                  {(() => {
                    const allRows = [
                      { label: "Device ID", value: device.device_id },
                      {
                        label: "Status",
                        value: (
                          <Badge
                            bg={
                              device.status_name === "Active"
                                ? "success"
                                : device.status_name === "Inactive"
                                ? "secondary"
                                : device.status_name === "Error"
                                ? "danger"
                                : "info"
                            }
                            className="fs-6 px-2 py-1"
                          >
                            {show(device.status_name)}
                          </Badge>
                        ),
                      },
                      { label: "Tag", value: show(device.tag_name) },
                      { label: "Protocol", value: show(device.protocol_name) },
                      { label: "Latitude", value: show(device.latitude) },
                      { label: "Longitude", value: show(device.longitude) },
                      {
                        label: "Organization",
                        value: show(device.organization_name),
                      },
                      { label: "Facility", value: show(device.facility_name) },
                      { label: "Region", value: show(device.region_name) },
                      { label: "City", value: show(device.city_name) },
                      { label: "Category", value: show(device.category_name) },
                      {
                        label: "Subcategory",
                        value: show(device.subcategory_name),
                      },
                      { label: "Variant", value: show(device.variant_name) },
                      {
                        label: "Mode name",
                        value: show(device.device_mode_name),
                      },
                      {
                        label: "Created At",
                        value: new Date(device.created_at).toLocaleString(),
                      },
                      {
                        label: "Tagged At",
                        value: show(
                          device.tagged_at
                            ? new Date(device.tagged_at).toLocaleString()
                            : null
                        ),
                      },
                      {
                        label: "Last Updated",
                        value: new Date(
                          device.last_updated_at
                        ).toLocaleString(),
                      },
                      { label: "Comments", value: show(device.comments) },
                    ];

                    // Show first 10 rows, or all rows if showAllDeviceDetails is true
                    const rowsToShow = showAllDeviceDetails
                      ? allRows
                      : allRows.slice(0, 10);

                    return rowsToShow.map((row, index) => (
                      <tr key={index}>
                        <th>{row.label}</th>
                        <td>{row.value}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </Table>

              {/* View More/View Less Button - only show if more than 10 rows */}
              {(() => {
                const totalRows = 17; // Total number of device detail rows

                if (totalRows > 10) {
                  return (
                    <div className="p-3 text-center border-top">
                      <Button
                        variant="link"
                        className="text-decoration-none p-0"
                        onClick={() =>
                          setShowAllDeviceDetails(!showAllDeviceDetails)
                        }
                      >
                        {showAllDeviceDetails ? (
                          <>
                            <IconifyIcon
                              icon="tabler:chevron-up"
                              className="me-1"
                            />
                            View Less
                          </>
                        ) : (
                          <>
                            <IconifyIcon
                              icon="tabler:chevron-down"
                              className="me-1"
                            />
                            View More ({totalRows - 10} more items)
                          </>
                        )}
                      </Button>
                    </div>
                  );
                }
                return null;
              })()}
            </Card.Body>
          </Card>

          <Card className="mt-3 shadow-sm border-0 rounded-3">
            {" "}
            {/* Added margin top */}
            <Card.Body>
              <MapContainer
                center={mapPosition}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: "200px", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={mapPosition}>
                  <Popup>
                    A pretty CSS3 popup. <br /> Easily customizable.
                  </Popup>
                </Marker>
              </MapContainer>
            </Card.Body>
          </Card>
        </Col>

        {/* RIGHT COLUMN – Metrics, history, charts */}
        <Col md={8}>
          {/* Action Buttons */}
          <Row className="mb-3">
            <Col className="d-flex justify-content-end gap-2">
              {/* <Button
                variant="outline-secondary"
                onClick={() => alert("Filter options will open here!")}>
                <IconifyIcon icon="tabler:filter" className="me-2" /> Filter
              </Button> */}
              <Button
                variant="btn btn-primary"
                onClick={() => handleExportData(id)}
              >
                Export{" "}
                <IconifyIcon icon="flowbite:download-solid" className="ms-2" />
              </Button>
            </Col>
          </Row>

          {/* Metric boxes */}
          <Row className="g-3 mb-3">
            {[
              {
                label: "Chlorine",
                key: "chlorine",
                unit: "ppm",
                unitkey: "avg_chlorine_today",
              },
              {
                label: "Conductivity",
                key: "conductivity",
                unit: "µS/cm",
                unitkey: "avg_conductivity_today",
              },
              { label: "pH", key: "ph", unit: "", unitkey: "avg_ph_today" },
              {
                label: "TDS",
                key: "tds",
                unit: "ppm",
                unitkey: "avg_tds_today",
              },
              {
                label: "Temperature",
                key: "temperature",
                unit: "°C",
                unitkey: "avg_temperature_today",
              },
            ].map(({ label, key, unit, unitkey }) => (
              <Col sm={6} md={6} lg={6} key={label}>
                <Card className="shadow-sm border-0 text-center h-100 position-relative">
                  <NavLink to={key}>
                    <Card.Body className="p-3">
                      <h6 className="text-muted fw-semibold mb-2">{label}</h6>
                      <h3 className="fw-bold mb-3">
                        {metric
                          ? `${metric[key as keyof DeviceMetricData]} ${unit}`
                          : `0 ${unit}`}
                      </h3>

                      {/* Small blue box for average daily value */}
                      <div
                        className="position-absolute"
                        style={{
                          bottom: "0px",
                          left: "0px",
                          backgroundColor: "#4f73df",
                          color: "white",
                          padding: "6px 10px",
                          borderTopRightRadius: "5px",
                          fontSize: "0.75rem",
                          fontWeight: "600",
                        }}
                      >
                        <div style={{ fontSize: "0.65rem", opacity: "0.9" }}>
                          Avg. {label} Daily
                        </div>
                        <div style={{ fontSize: "0.8rem", fontWeight: "700" }}>
                          {metric
                            ? `${
                                metric[unitkey as keyof DeviceMetricData]
                              } ${unit}`
                            : `0 ${unit}`}
                        </div>
                      </div>
                    </Card.Body>
                  </NavLink>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>
      {/* Spline Area Chart Component */}
      <Row>
        <Col>
          <SplineArea
            deviceId={id}
            setHistory={setHistory}
            historyPagination={historyPagination}
            setHistoryPagination={setHistoryPagination}
            setLoadingHistory={setLoadingHistory}
          />
        </Col>
      </Row>

      <Row className="mt-3">
        <Col>
          {/* Conditional rendering of tables based on mode_id */}
          {device.mode_id === 1 ? (
            <Card className="shadow-sm border-0 mb-4">
              <Card.Header className="bg-light fw-semibold">
                Device Readings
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
                      <th>R11</th>
                      <th>R12</th>
                      <th>R13</th>
                      <th>R14</th>
                      <th>R21</th>
                      <th>R22</th>
                      <th>R23</th>
                      <th>R24</th>
                      <th>R31</th>
                      <th>R32</th>
                      <th>R33</th>
                      <th>R34</th>
                      <th>T1</th>
                      <th>T2</th>
                      <th>C1</th>
                      <th>C2</th>
                      <th>R11_2W</th>
                      <th>R12_2W</th>
                      <th>R33_2W</th>
                      <th>R34_2W</th>
                      <th>Chlorine</th>
                      <th>Conductivity</th>
                      <th>pH</th>
                      <th>TDS</th>
                      <th>Temperature</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={22}>No data for Mode ID 1</td>
                      </tr>
                    ) : (
                      (history as Mode1MetricData[]).map((row, index) => (
                        <tr key={row.data_id || `${row.created_at}-${index}`}>
                          {" "}
                          {/* Use index as fallback key */}
                          <td>
                            {row.created_at
                              ? new Date(row.created_at).toLocaleDateString()
                              : "-"}
                          </td>
                          <td>
                            {row.created_at
                              ? new Date(row.created_at).toLocaleTimeString()
                              : "-"}
                          </td>
                          <td>{show(row.r11)}</td>
                          <td>{show(row.r12)}</td>
                          <td>{show(row.r13)}</td>
                          <td>{show(row.r14)}</td>
                          <td>{show(row.r21)}</td>
                          <td>{show(row.r22)}</td>
                          <td>{show(row.r23)}</td>
                          <td>{show(row.r24)}</td>
                          <td>{show(row.r31)}</td>
                          <td>{show(row.r32)}</td>
                          <td>{show(row.r33)}</td>
                          <td>{show(row.r34)}</td>
                          <td>{show(row.t1)}</td>
                          <td>{show(row.t2)}</td>
                          <td>{show(row.c1)}</td>
                          <td>{show(row.c2)}</td>
                          <td>{show(row.r11_2w)}</td>
                          <td>{show(row.r12_2w)}</td>
                          <td>{show(row.r33_2w)}</td>
                          <td>{show(row.r34_2w)}</td>
                          <td>{show(row.chlorine)}</td>
                          <td>{show(row.conductivity)}</td>
                          <td>{show(row.ph)}</td>
                          <td>{show(row.tds)}</td>
                          <td>{show(row.temperature)}</td>
                          <td>
                            {row.temperature !== undefined &&
                            row.temperature !== null &&
                            row.temperature !== "" ? (
                              Number(row.temperature) > 25 ? (
                                <span className="text-danger fw-bold">
                                  Un-safe
                                </span>
                              ) : (
                                <span className="text-success fw-bold">
                                  Safe
                                </span>
                              )
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          ) : (
            <Card className="shadow-sm border-0 mb-4">
              <Card.Header className="bg-light fw-semibold">
                Last 10 Readings (Default/Other Modes)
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
                      <th>Date & Time</th>
                      <th>pH</th>
                      <th>Chlorine</th>
                      <th>TDS</th>
                      <th>Temp</th>
                      <th>Conductivity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={7}>No data</td>
                      </tr>
                    ) : (
                      (history as DeviceMetricData[]).map((row, index) => (
                        <tr key={row.created_at + row.ph + index}>
                          {" "}
                          {/* Added index to key for better uniqueness */}
                          <td>
                            {row.created_at
                              ? new Date(row.created_at).toLocaleString()
                              : "-"}
                          </td>
                          <td>{show(row.ph)}</td>
                          <td>{show(row.chlorine)}</td>
                          <td>{show(row.tds)}</td>
                          <td>{show(row.temperature)}</td>
                          <td>{show(row.conductivity)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
      <Row className="mt-3">
        <Col>
          <PaginationComponent />
        </Col>
      </Row>
    </Container>
  );
}
