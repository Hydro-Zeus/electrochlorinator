
import React from 'react'
import logoSm from '@/assets/images/logo-sm.png'
import logo from '@/assets/images/logo.png'
import logoDark from '@/assets/images/logo-dark.png'
import { Link } from 'react-router-dom'

const LogoBox = () => {
  return (
    <>
      <Link to="/" className="logo">
        <span className="logo-light">
          <span className="logo-lg"><div className='d-flex py-3 align-items-center'><img width={50} height={50} style={{ height: "50px" }} src={logoDark} alt="logo" />
            <div className='text-center'>
              <h4>
                Dharam
              </h4>
              <h5>
                Hydroscope
              </h5>
            </div> </div></span>
          <span className="logo-sm"><img width={50} height={50} style={{ height: "50px" }} src={logo} alt="small logo" /></span>
        </span>
        <span className="logo-dark">
          <span className="logo-lg"><div className='d-flex py-3 align-items-center'><img width={50} height={50} style={{ height: "50px" }} src={logo} alt="dark logo" />
            <div className='text-center'>
              <h4>
                Dharam
              </h4>
              <h5>
                Hydroscope
              </h5>
            </div> </div></span>
          <span className="logo-sm"><img width={50} height={50} style={{ height: "50px" }} src={logo} alt="small logo" /></span>
        </span>
      </Link>
    </>
  )
}

export default LogoBox