import React from "react";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { Card, CardBody, Col, Row, Table, Spinner } from "react-bootstrap";
import ComponentContainerCard from "@/components/ComponentContainerCard";
import avatar2 from "@/assets/images/users/avatar-2.jpg";
import avatar3 from "@/assets/images/users/avatar-3.jpg";
import avatar4 from "@/assets/images/users/avatar-4.jpg";
import avatar5 from "@/assets/images/users/avatar-5.jpg";
import { TableRecord } from "../../tables/types";
import { Link, useNavigate } from "react-router-dom";
import ReactApexChart from "react-apexcharts";
import { basicRadialBarChartOpts } from "../../charts/radialBar/data";
import { timeSeriesChartOpts } from "../../charts/area/data";
import Select from "react-select";
import { options } from "@/components/form/data";

// Define props for BorderedTable
interface BorderedTableProps {
  stats: any | null;
  loadingStats: boolean;
}

const BorderedTable: React.FC<BorderedTableProps> = ({
  stats,
  loadingStats,
}) => {
  const navigate = useNavigate();

  const addDevice = () => {
    console.log("Device Added");
  };

  // Handle user type click - redirect to users page with role filter
  const handleUserTypeClick = (userType: string) => {
    // Map user types to role IDs (adjust these IDs based on your actual role IDs from the API)
    const roleMapping: { [key: string]: number } = {
      "Super Admins": 1, // Adjust these IDs based on your actual role system
      Admins: 2,
      Technicians: 3,
      Analysts: 4,
    };

    const roleId = roleMapping[userType];
    if (roleId) {
      // Navigate to users page with role filter as query parameter
      navigate(
        `/users?role=${roleId}&roleName=${encodeURIComponent(userType)}`
      );
    } else {
      // If no specific role mapping, just navigate to users page
      navigate("/users");
    }
  };

  // Dynamically create records based on fetched stats
  const userRecords = stats
    ? [
        {
          id: 1,
          name: "Super Admins",
          count: stats.totalSuperadmin || 0,
          devices: stats.totalDevicesSuperadmin || 0,
          icon: "ri:shield-user-line",
        },
        {
          id: 2,
          name: "Admins",
          count: stats.totalAdmins || 0,
          devices: stats.totalDevicesAdmins || 0,
          icon: "ri:user-settings-fill",
        },
        {
          id: 3,
          name: "Technicians",
          count: stats.totalTechnicians || 0,
          devices: stats.totalDevicesTechnicians || 0,
          icon: "ri:tools-fill",
        },
        {
          id: 4,
          name: "Analysts",
          count: stats.totalAnalysts || 0,
          devices: stats.totalDevicesAnalysts || 0,
          icon: "ix:analyze",
        },
      ]
    : [];

  return (
    <ComponentContainerCard
      title="User Types & Counts"
      buttonContent={
        <Link to="" className="fs-4 font-bold">
          <IconifyIcon icon="ri:add-fill" /> Add
        </Link>
      }
    >
      {loadingStats ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="primary" />
          <p>Loading user data...</p>
        </div>
      ) : (
        <div className="table-responsive-sm">
          <Table className="table-bordered mb-0">
            <thead>
              <tr>
                <th>Users</th>
                <th>Count</th>
                <th>Devices</th>
              </tr>
            </thead>
            <tbody className="dashboardUsersTable">
              {userRecords.map((record, idx) => {
                return (
                  <tr key={record.id}>
                    <td className="table-user">
                      <IconifyIcon icon={`${record.icon}`} />
                      <span>{record.name}</span>
                    </td>
                    <td>
                      <span
                        onClick={() => handleUserTypeClick(record.name)}
                        style={{
                          cursor: "pointer",
                          color: "#007bff",
                          textDecoration: "underline",
                          fontWeight: "bold",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = "#0056b3";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = "#007bff";
                        }}
                      >
                        {record.count}
                      </span>
                    </td>
                    <td
                      onClick={() =>
                        navigate(`/apps/devices?role_id=${record.id}`)
                      }
                    >
                      <span>{record.devices}</span>
                    </td>
                  </tr>
                );
              })}
              {userRecords.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center">
                    No user data available.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      )}
    </ComponentContainerCard>
  );
};

const TimeSeriesChart = () => {
  return (
    <ComponentContainerCard
      title="Irregular TimeSeries"
      buttonContent={[
        <Select
          key="select1"
          className=" select2"
          placeholder="All"
          options={options}
          isMulti={false}
        />,
        <Select
          key="select2"
          className=" select2"
          placeholder="Monthly"
          options={options}
          isMulti={false}
        />,
      ]}
    >
      <div dir="ltr">
        <ReactApexChart
          height={300}
          options={timeSeriesChartOpts}
          series={timeSeriesChartOpts.series}
          type="area"
          className="apex-charts"
        />
      </div>
    </ComponentContainerCard>
  );
};

// Define props for DashboardDeviceManage
interface DashboardDeviceManageProps {
  stats: any | null;
  loadingStats: boolean;
}

const DashboardDeviceManage: React.FC<DashboardDeviceManageProps> = ({
  stats,
  loadingStats,
}) => {
  return (
    <Row className="row-cols-md-2 row-cols-1">
      <Col xl={6}>
        <BorderedTable stats={stats} loadingStats={loadingStats} />
      </Col>
      <Col xl={6}>
        <TimeSeriesChart />
      </Col>
    </Row>
  );
};

export default DashboardDeviceManage;
