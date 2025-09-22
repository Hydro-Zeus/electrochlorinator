import React from 'react'
import { Card } from 'react-bootstrap'

type DeviceDetailsProps = {
    title: String
    value: String
}

const DeviceDetails = ({ title, value }: DeviceDetailsProps) => {
    return (
        <Card className='p-0 h-100'>
            <div className="text-center deviceInfoCard">
                <h4 className='deviceInfoTitle'>{title}</h4>
                <div className='card-body'>
                    <h3>{value}</h3>
                </div>
            </div>
        </Card>
    )
}

export default DeviceDetails
