import { exportUsers, fetchAllUsers, getUserRoles } from "@/api/adminApi";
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
  Dropdown,
  Form,
} from "react-bootstrap";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

interface Role {
  role_id: number;
  name: string;
  description: string | null;
  created_at: string;
}

interface UsersProps {
  currentPage: number;
  perPage: number;
  setPagination: (pagination: any) => void;
  refreshTrigger: number;
  isTagged: boolean;
  setIsTagged: (v: boolean) => void;
  initialRoleFilter?: {
    roleId: number | null;
    roleName: string | null;
  };
}

const Users: React.FC<UsersProps> = ({
  currentPage,
  perPage,
  setPagination,
  refreshTrigger,
  isTagged,
  setIsTagged,
  initialRoleFilter
}) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [rolesLoading, setRolesLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Fetch all roles
  const fetchRoles = async () => {
    setRolesLoading(true);
    try {
      const response = await getUserRoles();
      setRoles(response.data || []);
    } catch (err) {
      console.error("Fetch Roles Error:", err);
      showErrorToast("Error", "Failed to fetch roles");
    } finally {
      setRolesLoading(false);
    }
  };

  // Fetch users with optional role filter
  const getUsers = async (page = 1, roleId?: number | null) => {
    setLoading(true);
    try {
      const res = await fetchAllUsers(page, perPage, roleId || undefined);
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
      console.error("Fetch Users Error:", err);
      showErrorToast("Error", "Failed to fetch users");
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

  // Handle role selection
  const handleRoleChange = (roleId: number | null) => {
    setSelectedRoleId(roleId);
    getUsers(1, roleId); // Reset to page 1 when changing role filter
    
    // Clear URL params when user manually changes filter
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('role');
    newSearchParams.delete('roleName');
    setSearchParams(newSearchParams);
  };

  // Get selected role name for display
  const getSelectedRoleName = () => {
    if (!selectedRoleId) return "All Users";
    const role = roles.find(r => r.role_id === selectedRoleId);
    return role ? role.name : "All Users";
  };

  // Apply initial role filter from URL params
  useEffect(() => {
    if (initialRoleFilter && initialRoleFilter.roleId && roles.length > 0) {
      // Verify that the role exists in our roles list
      const roleExists = roles.find(r => r.role_id === initialRoleFilter.roleId);
      if (roleExists) {
        setSelectedRoleId(initialRoleFilter.roleId);
        getUsers(1, initialRoleFilter.roleId);
      }
    }
  }, [initialRoleFilter, roles]);

  // Initial data fetch
  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    // Only fetch if we don't have an initial role filter to apply
    if (!initialRoleFilter || !initialRoleFilter.roleId) {
      getUsers(currentPage, selectedRoleId);
    }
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
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export Users data."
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
                  Users List ({users.length})
                </h4>
                {initialRoleFilter && initialRoleFilter.roleName && (
                  <small className="text-muted">
                    Filtered from Dashboard: {initialRoleFilter.roleName}
                  </small>
                )}
              </div>

              <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0">
                {/* Role Filter Dropdown */}
                <Dropdown>
                  <Dropdown.Toggle variant="outline-secondary" id="dropdown-role-filter">
                    <IconifyIcon icon="lucide:users" className="me-2" />
                    {getSelectedRoleName()}
                  </Dropdown.Toggle>

                  <Dropdown.Menu style={{ minWidth: "200px" }}>
                    <Dropdown.Header>Filter by Role</Dropdown.Header>
                    <Dropdown.Item
                      active={selectedRoleId === null}
                      onClick={() => handleRoleChange(null)}
                    >
                      All Users
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    {rolesLoading ? (
                      <Dropdown.Item disabled>
                        <Spinner size="sm" className="me-2" />
                        Loading roles...
                      </Dropdown.Item>
                    ) : (
                      roles.map((role) => (
                        <Dropdown.Item
                          key={role.role_id}
                          active={selectedRoleId === role.role_id}
                          onClick={() => handleRoleChange(role.role_id)}
                        >
                          {role.name}
                        </Dropdown.Item>
                      ))
                    )}
                  </Dropdown.Menu>
                </Dropdown>

                <input
                  type="search"
                  className="form-control"
                  placeholder="Search..."
                />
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
                        colSpan={7}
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
                        colSpan={7}
                        className="text-center py-4 text-muted">
                        {selectedRoleId ? 
                          `No users found for ${getSelectedRoleName()}` : 
                          "No Users Found"
                        }
                      </td>
                    </tr>
                  )}

                  {/* Data rows */}
                  {!loading &&
                    users.map((record, idx) => (
                      <tr key={idx}>
                        <td>{record.username}</td>
                        <td>{record.first_name} {record.last_name}</td>
                        <td
                          className={record.status_name === "Active" ? 'device-active' : "device-inactive"}>
                          {record.status_name}
                        </td>
                        <td>{record.role_name || "-"}</td>
                        <td>
                          {formatDate(record.created_at)}
                        </td>
                        <td>
                          {formatDate(record.last_updated_at)}
                        </td>
                        <td className="text-center">
                          <div className="d-flex gap-2">
                            <Link
                              to={`/user/${record.user_id}`}
                              className="btn btn-outline-primary btn-sm">
                              View User
                            </Link>
                            {/* <Link
                              to={`/apps/users/edit/${record.id}`}
                              className="btn btn-outline-secondary btn-sm">
                              <IconifyIcon icon="lucide:edit" />
                            </Link> */}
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

export default Users;
