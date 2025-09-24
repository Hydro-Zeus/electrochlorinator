"use client";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import {
  Button,
  Card,
  CardBody,
  Col,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  ProgressBar,
  Row,
  Spinner,
} from "react-bootstrap";
import ComponentContainerCard from "@/components/ComponentContainerCard";
import { basicChartOpts } from "../../charts/area/data";
import { Link } from "react-router-dom";
import { exportDashboardData } from "@/api/adminApi"; // Add this import
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";

interface StatProps {
  handleScreenshotProp: () => void;
  isExporting: boolean;
  stats: any | null;
  loadingStats: boolean;
}

const Stat: React.FC<StatProps> = ({
  handleScreenshotProp,
  isExporting,
  stats,
  loadingStats,
}) => {
  const [isExportingXlsx, setIsExportingXlsx] = useState(false);

  const BasicAreaChart = () => {
    return (
      <div dir="ltr">
        <ReactApexChart
          height={250}
          options={basicChartOpts}
          series={basicChartOpts.series}
          type="area"
          className="apex-charts"
        />
      </div>
    );
  };

  const handleExportXlsx = async () => {
    try {
      setIsExportingXlsx(true);
      const response = await exportDashboardData();

      const contentDisposition = response.headers["content-disposition"];
      let filename = `dashboard_data.xlsx`; // Default filename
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

      showSuccessToast("Success", "Dashboard data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export dashboard data."
      );
    } finally {
      setIsExportingXlsx(false);
    }
  };

  return (
    <>
      <Row className="my-3">
        <Col>
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <IconifyIcon
              icon="ri:organization-chart"
              className="fs-1"
              style={{
                backgroundColor: "#A3DDFF",
                padding: 4,
                borderRadius: 4,
              }}
            />
            <h3 className="mb-0">Dashboard</h3>
          </div>
        </Col>
        <Col>
          <div className="d-flex flex-wrap gap-2 justify-content-end">
            <Dropdown>
              <DropdownToggle
                variant="primary"
                id="export-dropdown"
                disabled={isExporting || isExportingXlsx}
              >
                {isExporting || isExportingXlsx ? (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                ) : (
                  <IconifyIcon icon="tabler:download" className="fs-3 me-2" />
                )}
                {isExporting
                  ? "Exporting Screenshot..."
                  : isExportingXlsx
                  ? "Exporting XLSX..."
                  : "Export"}
              </DropdownToggle>

              <DropdownMenu>
                <DropdownItem
                  onClick={handleScreenshotProp}
                  disabled={isExporting || isExportingXlsx}
                >
                  <IconifyIcon icon="tabler:camera" className="me-2" />
                  Screenshot (PNG)
                </DropdownItem>
                <DropdownItem
                  onClick={handleExportXlsx}
                  disabled={isExporting || isExportingXlsx}
                >
                  <IconifyIcon
                    icon="tabler:file-spreadsheet"
                    className="me-2"
                  />
                  Export XLSX
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </Col>
      </Row>

      {loadingStats ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="primary" />
          <p>Loading dashboard stats...</p>
        </div>
      ) : (
        <Row className="">
          {/* Total Devices */}
          <Col lg={1}>
            <h4 className="fs-4">
              Total Devices
              <br />
              {5}
            </h4>
          </Col>

          {/* Active Devices */}
          <Col lg={3}>
            <Card>
              <Link
                to="/apps/ecdevices?status=1"
                className="text-decoration-none"
              >
                <div className="d-flex card-header justify-content-between align-items-center">
                  <div>
                    <h4 className="header-title">Active Devices</h4>
                  </div>
                </div>
                <CardBody className="pt-0">
                  <div className="d-flex align-items-center gap-2 justify-content-between">
                    <span className={`badge bg-success rounded-pill fs-13`}>
                      {stats?.totalActiveDevicesLast24h ?? 0} In 24H{" "}
                    </span>
                    <div className="text-end">
                      <h3 className="fw-semibold">{3}</h3>
                    </div>
                  </div>
                </CardBody>
              </Link>
            </Card>
          </Col>

          {/* Inactive Devices */}
          <Col lg={3}>
            <Card>
              <Link
                to="/apps/ecdevices?status=2"
                className="text-decoration-none"
              >
                <div className="d-flex card-header justify-content-between align-items-center">
                  <div>
                    <h4 className="header-title">InActive Devices</h4>
                  </div>
                </div>
                <CardBody className="pt-0">
                  <div className="d-flex align-items-center gap-2 justify-content-between">
                    <span className={`badge bg-danger rounded-pill fs-13`}>
                      {stats?.totalInactiveDevicesLast24h ?? 0} In 24H
                    </span>
                    <div className="text-end">
                      <h3 className="fw-semibold">{2}</h3>
                    </div>
                  </div>
                </CardBody>
              </Link>
            </Card>
          </Col>

          {/* Categories, Sub Categories, Variants - Now in single row */}
          <Col lg={5}>
            <Row className="g-2 h-100">
              {/* Total Categories */}
              <Col xs={12} sm={4} className="dashboardTotalColums">
                <Link to="/apps/categories" className="text-decoration-none">
                  <div className="dashboardTotalLable">
                    <IconifyIcon icon="tabler:category" className="fs-3" />
                    <h3>Categories</h3>
                  </div>
                  <div className="dashboardTotalCount">
                    {stats?.totalCategory || "0"}
                  </div>
                </Link>
              </Col>

              {/* Total Sub Categories */}
              <Col xs={12} sm={4} className="dashboardTotalColums">
                <Link to="/apps/categories" className="text-decoration-none">
                  <div className="dashboardTotalLable">
                    <IconifyIcon icon="tabler:category" className="fs-3" />
                    <h3>Sub-Categories</h3>
                  </div>
                  <div className="dashboardTotalCount">
                    {stats?.totalSubCategory || "0"}
                  </div>
                </Link>
              </Col>

              {/* Total Variants */}
              <Col xs={12} sm={4} className="dashboardTotalColums">
                <Link to="/apps/categories" className="text-decoration-none">
                  <div className="dashboardTotalLable">
                    <IconifyIcon icon="tabler:category" className="fs-3" />
                    <h3>Variants</h3>
                  </div>
                  <div className="dashboardTotalCount">
                    {stats?.totalVariant || "0"}
                  </div>
                </Link>
              </Col>
            </Row>
          </Col>
        </Row>
      )}
    </>
  );
};

export default Stat;
