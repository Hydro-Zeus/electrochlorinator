import { exportDevices, fetchAllDevices } from "@/api/adminApi";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { useAuth } from "@/context/AuthContext";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Row,
  Spinner,
  Table,
} from "react-bootstrap";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

interface DevicesProps {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number;
  isTagged: boolean;
  setIsTagged: (v: boolean) => void;
  setEditModalOpen: any;
  setSelectedDevice: any
  setLastUpdated: (date: string | null) => void;
}

const Devices: React.FC<DevicesProps> = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  isTagged,
  setIsTagged,
  setEditModalOpen,
  setSelectedDevice,
  setLastUpdated
}) => {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredTotalCount, setFilteredTotalCount] = useState<number>(0); // Add filtered count state
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { getEntityStats, fetchAllEntity } = useAuth();

  const variantId = searchParams.get('variant_id');
  const categoryId = searchParams.get('category_id');
  const status = searchParams.get('status');
  const role_id = searchParams.get('role_id');

  // Check if any filters are active
  const hasActiveFilters = Boolean(variantId || categoryId || status || searchQuery || role_id);

  const getDevices = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllDevices(
        page,
        perPage,
        isTagged,
        searchQuery,
        variantId,
        categoryId,
        status,
        role_id
      );
      setDevices(res.data.devices || []);
      setLastUpdated(res.data.last_updated_on || null);
      
      // Set filtered total count from API response
      setFilteredTotalCount(res.data.pagination?.totalItems || 0);
      
      setPagination(
        res.data.pagination || {
          totalItems: 0,
          currentPage: 1,
          totalPages: 1,
          perPage,
        },
      );
    } catch (err) {
      console.error("Fetch Devices Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const maskDeviceId = (deviceId: string) => {
    if (!deviceId) return "";
    const visible = 5;
    return (
      "*".repeat(Math.max(deviceId.length - visible, 0)) +
      deviceId.slice(-visible)
    );
  };

  useEffect(() => {
    getDevices(currentPage);
    fetchAllEntity();
  }, [currentPage, perPage, refreshTrigger, isTagged, searchQuery, variantId, categoryId, status]);

  // Dynamic title based on filters
  const getPageTitle = () => {
    if (variantId && status) {
      return `${status === 'active' ? 'Active' : 'Inactive'} Devices - Variant Filter`;
    } else if (variantId) {
      return 'All Devices - Variant Filter';
    } else if (categoryId) {
      return 'All Devices - Category Filter';
    }
    return 'Device List';
  };

  // Get correct total count based on filters
  const getTotalCount = () => {
    if (hasActiveFilters) {
      return filteredTotalCount; // Use API response count when filters are active
    } else {
      return isTagged ? getEntityStats?.totaltagged : getEntityStats?.totalNontagged; // Use global stats when no filters
    }
  };

  const exportPdf = () => alert("Export PDF clicked");
  const exportExcel = async () => {
    try {
      const response = await exportDevices();
      const contentDisposition = response.headers["content-disposition"];
      let filename = "devices_data.xlsx";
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
      showSuccessToast("Success", "Devices data exported successfully!");
    } catch (err) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export devices data."
      );
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <Card.Body>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
              <div>
                <h4 className="header-title">
                  {getPageTitle()} ({getTotalCount()}) {/* Use dynamic count function */}
                </h4>
                <p className="text-muted">
                  Track and manage all devices in real time
                  {(variantId || categoryId) && (
                    <span className="badge bg-info ms-2">
                      {variantId && 'Variant Filter'} {categoryId && 'Category Filter'} {status && `• ${status}`}
                    </span>
                  )}
                </p>
              </div>

              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className={`btn ${isTagged
                      ? "btn-primary"
                      : "btn-outline-primary"
                      }`}
                    onClick={() => setIsTagged(true)}>
                    Tagged
                  </button>
                  <button
                    type="button"
                    className={`btn ${!isTagged
                      ? "btn-primary"
                      : "btn-outline-primary"
                      }`}
                    onClick={() => setIsTagged(false)}>
                    Not Tagged
                  </button>
                </div>
              </div>

              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={exportPdf}>
                  <IconifyIcon
                    icon="rivet-icons:filter"
                    className="me-2"
                  />{" "}
                  Filter
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={exportExcel}>
                  Export{" "}
                  <IconifyIcon
                    icon="flowbite:download-solid"
                    className="ms-2"
                  />
                </button>
              </div>
            </div>

            {/* ---------- Table ---------- */}
            <div className="table-responsive-sm">
              <Table className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Device ID</th>
                    <th>Status</th>
                    <th>Mode</th>
                    <th>Region</th>
                    <th>City</th>
                    <th>Organization</th>
                    <th>Facility</th>
                    <th>
                      {isTagged
                        ? "Tagged On"
                        : "Registered On"}
                    </th>
                    <th>Last update on</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {/* Loading row */}
                  {loading && (
                    <tr>
                      <td
                        colSpan={10}
                        className="text-center py-4">
                        <Spinner
                          animation="border"
                          variant="primary"
                        />
                      </td>
                    </tr>
                  )}

                  {/* Empty row */}
                  {!loading && devices.length === 0 && (
                    <tr>
                      <td
                        colSpan={10}
                        className="text-center py-4 text-muted">
                        No Devices Found
                      </td>
                    </tr>
                  )}

                  {/* Data rows */}
                  {!loading &&
                    devices.map((record, idx) => (
                      <tr key={idx}>
                        <td>{record.hardware_id}</td>
                        <td
                          className={
                            record.status_name === "Active"
                              ? "device-active"
                              : "device-inactive"
                          }>
                          {record.status_name}
                        </td>
                        <td>{record.mode_name || "-"}</td>
                        <td>{record.region_name || "-"}</td>
                        <td>{record.city_name || "-"}</td>
                        <td>
                          {record.organization_name || "-"}
                        </td>
                        <td>
                          {record.facility_name || "-"}
                        </td>
                        <td>
                          {isTagged
                            ? formatDate(record.tagged_at) || "-"
                            : formatDate(record.created_at) || "-"}
                        </td>
                        <td>
                          {formatDate(record.last_updated_at) || "-"}
                        </td>
                        <td className="text-center">
                          <div className="d-flex gap-2">
                            <Link
                              to={`/apps/device/${record.device_id}`}
                              className="btn btn-outline-primary btn-sm">
                              View Device
                            </Link>
                            <Button
                              className="link-reset fs-20 p-1 btn btn-link"
                              onClick={() => {
                                setSelectedDevice(record);
                                setEditModalOpen(true);
                              }}
                            >
                              <IconifyIcon icon="lucide:edit" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default Devices;
