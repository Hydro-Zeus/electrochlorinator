import IconifyIcon from '@/components/wrappers/IconifyIcon'

import React from 'react'
import avatar9 from '@/assets/images/users/avatar-9.jpg'
import { Card, Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'


const DeviceInformation = () => {
  return (
    <Card className='h-100'>
      <div className="text-center deviceInfoCard">
        <h4 className='deviceInfoTitle'>Device Information</h4>
        <div className='card-body'>
          <p className="text-muted fs-13 mb-4">
            Hi, I'm a passionate and creative web designer with a keen eye for aesthetics and functionality.
          </p>
          <div className="text-start">
            <p className="text-muted fs-13"><strong>Full Name :</strong> <span className="ms-2">Johnathan Deo</span></p>
            <p className="text-muted fs-13"><strong>Mobile :</strong><span className="ms-2">(123)
              123 1234</span></p>
            <p className="text-muted fs-13"><strong>Email :</strong> <span className="ms-2">Hydroscope@gmail.com</span></p>
            <p className="text-muted fs-13"><strong>Location :</strong> <span className="ms-2">USA</span></p>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default DeviceInformation