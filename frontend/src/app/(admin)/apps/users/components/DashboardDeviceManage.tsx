import React from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Card, CardBody, Col, Row, Table, Spinner } from 'react-bootstrap' // Import Spinner
import ComponentContainerCard from '@/components/ComponentContainerCard'
import avatar2 from '@/assets/images/users/avatar-2.jpg' // Keeping unused imports as per original
import avatar3 from '@/assets/images/users/avatar-3.jpg'
import avatar4 from '@/assets/images/users/avatar-4.jpg'
import avatar5 from '@/assets/images/users/avatar-5.jpg'
import { TableRecord } from '../../tables/types' // Assuming this type is relevant
import { Link } from 'react-router-dom'
import ReactApexChart from 'react-apexcharts'
import { basicRadialBarChartOpts } from '../../charts/radialBar/data' // Keeping unused imports as per original
import { timeSeriesChartOpts } from '../../charts/area/data'
import Select from 'react-select'
import { options } from '@/components/form/data'

// Define props for BorderedTable
interface BorderedTableProps {
    stats: any | null;
    loadingStats: boolean;
}

const BorderedTable: React.FC<BorderedTableProps> = ({ stats, loadingStats }) => {

    const addDevice = () => {
        console.log("Device Added")
    }

    // Dynamically create records based on fetched stats
    const userRecords = stats ? [
        {
            id: 1,
            name: 'Super Admins',
            count: stats.totalSuperadmin || 0,
            icon: 'ri:shield-user-line'
        },
        {
            id: 2,
            name: 'Admins',
            count: stats.totalAdmins || 0,
            icon: 'ri:user-settings-fill'
        },
        {
            id: 3,
            name: 'Technicians',
            count: stats.totalTechnicians || 0,
            icon: 'ri:tools-fill'
        },
        {
            id: 4,
            name: 'Analysts',
            count: stats.totalAnalysts || 0,
            icon: 'ix:analyze'
        },
    ] : [];

    return (
        <ComponentContainerCard title='User Types & Counts' buttonContent={ // Changed title for clarity
            <Link to="" className='fs-4 font-bold'>
                <IconifyIcon icon='ri:add-fill' /> Add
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
                                <th>Count</th> {/* Changed "Devices" to "Count" for clarity */}
                            </tr>
                        </thead>
                        <tbody className='dashboardUsersTable'>
                            {userRecords.map((record, idx) => {
                                return (
                                    <tr key={record.id}> {/* Use record.id for key */}
                                        <td className="table-user">
                                            <IconifyIcon icon={`${record.icon}`} />
                                            <span>{record.name}</span>
                                        </td>
                                        <td>
                                            <span>{record.count}</span>
                                        </td>
                                    </tr>
                                )
                            })}
                            {userRecords.length === 0 && (
                                <tr>
                                    <td colSpan={2} className="text-center">No user data available.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            )}
        </ComponentContainerCard>
    )
}

const TimeSeriesChart = () => {
    return (
        <ComponentContainerCard title="Irregular TimeSeries" buttonContent={
            [
                <Select
                    key="select1" // Add key for map iteration
                    className=" select2"
                    placeholder="All"
                    options={options}
                    isMulti={false}
                />,
                <Select
                    key="select2" // Add key for map iteration
                    className=" select2"
                    placeholder="Monthly"
                    options={options}
                    isMulti={false}
                />,
            ]
        }>
            <div dir="ltr">
                <ReactApexChart height={300} options={timeSeriesChartOpts} series={timeSeriesChartOpts.series} type="area" className="apex-charts" />
            </div>
        </ComponentContainerCard>
    )
}

// Define props for DashboardDeviceManage
interface DashboardDeviceManageProps {
    stats: any | null;
    loadingStats: boolean;
}

const DashboardDeviceManage: React.FC<DashboardDeviceManageProps> = ({ stats, loadingStats }) => {
    return (
        <Row className="row-cols-md-2 row-cols-1">
            <Col xl={6}>
                <BorderedTable stats={stats} loadingStats={loadingStats} /> {/* Pass props to BorderedTable */}
            </Col>
            <Col xl={6}> {/* Adjusted to xl={6} for consistency */}
                <TimeSeriesChart />
            </Col>
        </Row>
    )
}

export default DashboardDeviceManage;