import { Card, CardBody, Col, Row, Table } from 'react-bootstrap'
import ComponentContainerCard from '@/components/ComponentContainerCard'
import avatar2 from '@/assets/images/users/avatar-2.jpg'
import avatar3 from '@/assets/images/users/avatar-3.jpg'
import avatar4 from '@/assets/images/users/avatar-4.jpg'
import avatar5 from '@/assets/images/users/avatar-5.jpg'
import { TableRecord } from '../../tables/types'
import ReactApexChart from 'react-apexcharts'
import { simpleLineChartOpts } from '../../charts/line/data'


const records: TableRecord[] = [
    {
        id: 1,
        name: 'Risa D. Pearson',
        phoneNo: '336-508-2157',
        devices: 16,
        dob: 'July 24, 1950',
        country: 'India',
        accountNo: 'AC336 508 2157',
        image: avatar2,
        cell: 'Cell',
        active: true,
        activeClass: 'table-active'
    },
    {
        id: 2,
        name: 'Ann C. Thompson',
        phoneNo: '646-473-2057',
        devices: 16,
        dob: 'January 25, 1959',
        country: 'USA',
        accountNo: 'SB646 473 2057',
        image: avatar3,
        cell: 'Cell',
        active: true,
    },
    {
        id: 3,
        name: 'Paul J. Friend',
        phoneNo: '281-308-0793',
        devices: 16,
        dob: 'September 1, 1939',
        country: 'Canada',
        accountNo: 'DL281 308 0793',
        image: avatar4,
        cell: 'Cell',
    },
    {
        id: 4,
        name: 'Linda G. Smith',
        phoneNo: '606-253-1207',
        devices: 16,
        dob: 'May 3, 1962',
        country: 'Brazil',
        accountNo: 'CA269 714 6825',
        image: avatar5,
        cell: 'Cell',
    },
    {
        id: 5,
        name: 'Risa D. Pearson',
        phoneNo: '336-508-2157',
        devices: 16,
        dob: 'July 24, 1950',
        country: 'India',
        accountNo: 'AC336 508 2157',
        image: avatar2,
        cell: 'Cell',
        active: true,
        activeClass: 'table-active'
    },
]


const BorderedTable = () => {

    const addDevice = () => {
        console.log("Device Added")
    }

    return (
        <ComponentContainerCard title='Latest Users added (Top 5)'>
            <div className="table-responsive-sm">
                <Table className="table-bordered mb-0">
                    <thead>
                        <tr>
                            <th>Users</th>
                            <th>Devices</th>
                            {/* <th>Balance</th>
                            <th className="text-center">Action</th> */}
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((record, idx) => {
                            return (
                                <tr key={idx}>
                                    <td className="table-user">
                                        <img src={record.image} alt="table-user" className="me-2 avatar-sm rounded-circle" />
                                        &nbsp;{record.name}
                                    </td>
                                    <td>{record.devices}</td>
                                    {/* <td>{record.dob}</td>
                                    <td className="text-center text-muted">
                                        <Link to="" className="link-reset fs-20 p-1"> <IconifyIcon icon="tabler:trash" /></Link>
                                    </td> */}
                                </tr>
                            )
                        })}
                    </tbody>
                </Table>
            </div>
        </ComponentContainerCard>
    )
}

const SimpleLineChart = () => {
    return (
        <ComponentContainerCard title="Simple line chart" >
            <div dir="ltr">
                <ReactApexChart height={380} options={simpleLineChartOpts} series={simpleLineChartOpts.series} type="line" className="apex-charts" />
            </div>
        </ComponentContainerCard>
    )
}


const DashboardUserManage = () => {
    return (
        <Row className="row-cols-md-2 row-cols-1">
            <Col>
                <SimpleLineChart />
            </Col>
            <Col xl={6}>
                <BorderedTable />
            </Col>
        </Row>
    )
}

export default DashboardUserManage