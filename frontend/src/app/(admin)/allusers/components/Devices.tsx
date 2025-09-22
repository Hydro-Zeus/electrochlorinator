import { exportUsers, fetchAllDevices, fetchAllUsers } from "@/api/adminApi";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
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
import { Link, useNavigate } from "react-router-dom";

interface DevicesProps {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number;
  isTagged: boolean;
  setIsTagged: (v: boolean) => void;
}

const Devices: React.FC<DevicesProps> = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  isTagged,
  setIsTagged,
}) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // eslint-disable-line
  const getDevices = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllUsers(
        page,
        perPage,
      );
      setUsers(res.data.users || []);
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
  }, [currentPage, perPage, refreshTrigger, isTagged]);

  const exportExcel = async () => {
    try {
      const response = await exportUsers();

      // Try to extract filename from headers, fallback to default
      const contentDisposition = response.headers["content-disposition"];
      let filename = "users_data.xlsx";
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }

      // Create a blob URL and download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Optional: success toast
      showSuccessToast("Success", "Users data exported successfully!");
    } catch (err) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export Users data."
      );
    }
  };

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <Card.Body>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
              <div>
                <h4 className="header-title">
                  Users List ({users.length})
                </h4>
              </div>

              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search..."
                />
                {/* <div className="d-flex gap-2">
                  <button
                    type="button"
                    className={`btn ${
                      isTagged
                        ? "btn-primary"
                        : "btn-outline-primary"
                    }`}
                    onClick={() => setIsTagged(true)}>
                    Tagged
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      !isTagged
                        ? "btn-primary"
                        : "btn-outline-primary"
                    }`}
                    onClick={() => setIsTagged(false)}>
                    Not Tagged
                  </button>
                </div> */}
              </div>

              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                <button
                  type="button"
                  className="btn btn-outline-primary">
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
                    <th>Username</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Role</th>
                    <th>Created on</th>
                    <th>Last Updated on</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {/* Loading row */}
                  {loading && (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-4">
                        <Spinner
                          animation="border"
                          variant="primary"
                        />
                      </td>
                    </tr>
                  )}

                  {/* Empty row */}
                  {!loading && users.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-4 text-muted">
                        No Devices Found
                      </td>
                    </tr>
                  )}

                  {/* Data rows */}
                  {!loading &&
                    users.map((record, idx) => (
                      <tr key={idx}>
                        <td>{record.username}</td>
                        <td>{record.role_name}</td>
                        <td
                          className={record.status_name === "Active" ? 'device-active' : "device-inactive"}>
                          {record.status_name}
                        </td>
                        <td>{record.role_name || "-"}</td>
                        <td>
                          {record.created_at?.slice(
                            0,
                            10,
                          ) || "-"}
                        </td>
                        <td>
                          {record.last_updated_at?.slice(
                            0,
                            10,
                          ) || "-"}
                        </td>
                        <td className="text-center">
                          <div className="d-flex gap-2">
                            {/* <button className="btn btn-primary btn-sm">
                              View Device
                            </button> */}
                            <Link
                              to={`/user/${record.user_id}`}
                              className="btn btn-outline-primary btn-sm">
                              View User
                            </Link>
                            <Link
                              to={`/apps/users/edit/${record.id}`}
                              className="btn btn-outline-secondary btn-sm">
                              <IconifyIcon icon="lucide:edit" />
                            </Link>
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
