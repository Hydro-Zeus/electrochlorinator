'use client'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import React from 'react' // Removed useEffect, useState
import ReactApexChart from 'react-apexcharts'
import { Button, Card, CardBody, Col, Row, Spinner } from 'react-bootstrap' // Import Spinner
// Removed axiosInstance import as it's no longer needed here
import ComponentContainerCard from '@/components/ComponentContainerCard'
import { basicChartOpts } from '../../charts/area/data'

// Update props interface
interface StatProps {
  handleScreenshotProp: () => void;
  isExporting: boolean;
  stats: any | null; // Now receives stats as a prop
  loadingStats: boolean; // Now receives loading state as a prop
}

const Stat: React.FC<StatProps> = ({ handleScreenshotProp, isExporting, stats, loadingStats }) => {
  // No local state or useEffect for fetching here anymore

  const BasicAreaChart = () => {
    return (
      <div dir="ltr">
        <ReactApexChart height={250} options={basicChartOpts} series={basicChartOpts.series} type="area" className="apex-charts" />
      </div>
    )
  }

  return (
    <>
      <Row className='my-3'>
        <Col>
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <IconifyIcon icon='ri:organization-chart' className="fs-1" style={{ backgroundColor: "#A3DDFF", padding: 4, borderRadius: 4 }} />
            <h3 className='mb-0'>Dashboard</h3>
          </div>
        </Col>
        <Col>
          <div className="d-flex flex-wrap gap-2 justify-content-end">
            <button type="button" className="btn btn-primary" onClick={handleScreenshotProp} disabled={isExporting}>
              {isExporting ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              ) : (
                <IconifyIcon icon='tabler:download' className="fs-3 me-2" />
              )}
              {isExporting ? 'Exporting...' : 'Export'}
            </button>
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
          {/* Devices */}
          <Col lg={2}>
            <h4 className='fs-1'>
              Total Devices
              <br />
              {stats?.totActiveDevices ? `${stats.totActiveDevices}` : 'N/A'}
            </h4>
          </Col>
          <Col lg={3}>
            <Card>
              <BasicAreaChart />
            </Card>
          </Col>

          {/* Categories (Chart is static placeholder) */}
          <Col lg={3}>
            <Card>
              <BasicAreaChart />
            </Card>
          </Col>

          {/* Categories, Sub Categories, Variants */}
          <Col lg={4}>
            <Row className='d-flex h-100 gap-2'>
              <Col className='dashboardTotalColums'>
                <div className='dashboardTotalLable'>
                  <IconifyIcon icon='tabler:category' className="fs-1" />
                  <h3>Total Categories</h3>
                </div>
                <div className='dashboardTotalCount'>
                  {stats?.totalCategory || '0'}
                </div>
              </Col>
              <Col className='dashboardTotalColums'>
                <div className='dashboardTotalLable'>
                  <IconifyIcon icon='tabler:category' className="fs-1" />
                  <h3>Total Sub Categories</h3>
                </div>
                <div className='dashboardTotalCount'>
                  {stats?.totalSubCategory || '0'}
                </div>
              </Col>
              <Col className='dashboardTotalColums'>
                <div className='dashboardTotalLable'>
                  <IconifyIcon icon='tabler:category' className="fs-1" />
                  <h3>Total Variants</h3>
                </div>
                <div className='dashboardTotalCount'>
                  {stats?.totalVariant || '0'}
                </div>
              </Col>
            </Row>
          </Col>
        </Row>
      )}
    </>
  )
}

export default Stat;