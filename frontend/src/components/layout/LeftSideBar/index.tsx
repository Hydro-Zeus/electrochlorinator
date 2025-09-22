
import LogoBox from '@/components/LogoBox'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import SimplebarReactClient from '@/components/wrappers/SimplebarReactClient'
import React, { lazy, Suspense } from 'react'
import FallbackLoading from '@/components/FallbackLoading'
import { getMenuItems } from '@/helpers/Manu'

import avatar1 from '@/assets/images/users/avatar-1.jpg'
import { Dropdown, DropdownHeader, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'
import { useLayoutContext } from '@/context/useLayoutContext'
import HoverMenuToggle from './components/HoverMenuToggle'
import { useAuth } from '@/context/AuthContext'
import { logoutUser } from '@/api/authApi'
import { useNavigate } from 'react-router-dom'
// import AppMenu from './components/AppMenu'


const AppMenu = lazy(() => import('./components/AppMenu'))


const LeftSideBar = () => {
  const navigate = useNavigate()

  const { userPermissions } = useAuth();

  const { user } = useAuth()
  let menuItems = getMenuItems()

  if (!userPermissions.includes('all')) {
    menuItems = menuItems.filter(item => {
      if (item.permission) {
        return userPermissions.includes(item.permission)
      };
      return true
    })
  }

  const { mainMenu, changeMainMenuSize } = useLayoutContext()

  const changeMenu = () => {
    if (mainMenu.size == 'default') {
      changeMainMenuSize('condensed')
    } else if (mainMenu.size == 'full') {
      changeMainMenuSize('default')
    }
  }


  const { toggleBackdrop } = useLayoutContext()
  const handleLogout = async () => {
    try {
      await logoutUser()
      navigate("/auth/login")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <div className="sidenav-menu mainSidebarMenu">
      <LogoBox />
      {/* <button  className="button-sm-hover">
        <IconifyIcon icon='ri:circle-line' className="align-middle" />
      </button> */}
      <HoverMenuToggle />
      <button onClick={changeMenu} className="sidenav-toggle-button">
        <IconifyIcon icon='ri:arrow-left-double-fill' className="fs-20" />
      </button>

      <SimplebarReactClient data-simplebar>
        <Suspense fallback={<FallbackLoading />}>
          <AppMenu menuItems={menuItems} />
        </Suspense>
        <div className="clearfix" />
        <div className="sidenav-user">
          <Dropdown className="dropdown-center text-center">
            <DropdownToggle as={'a'} className="topbar-link text-reset drop-arrow-none px-2" data-bs-toggle="dropdown" type="button" aria-haspopup="false" aria-expanded="false">
              <img src={avatar1} width={46} className="rounded-circle" alt="user-image" />
              <span className="d-flex gap-1 sidenav-user-name my-2">
                <span>
                  <span className="mb-0 fw-semibold lh-base fs-15">{user.name}</span>
                  <p className="my-0 fs-13 text-muted">Admin Head</p>
                </span>
                <IconifyIcon icon='ri:arrow-down-s-line' className="d-block sidenav-user-arrow align-middle mt-1" />
              </span>
            </DropdownToggle>
            <DropdownMenu className="dropdown-menu-end">
              <DropdownHeader className="noti-title">
                <h6 className="text-overflow m-0">Welcome {user.username}!</h6>
              </DropdownHeader>
              <DropdownItem>
                <IconifyIcon icon='ri:account-circle-line' className="me-1 fs-16 align-middle" />
                <span className="align-middle">{user.username}</span>
              </DropdownItem>
              <DropdownItem className=" active fw-semibold text-danger" onClick={handleLogout}>
                <IconifyIcon icon='ri:logout-box-line' className="me-1 fs-16 align-middle" />
                <span className="align-middle">Sign Out</span>
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </SimplebarReactClient>
    </div>
  )
}

export default LeftSideBar