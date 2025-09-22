import React from 'react'
import avatar1 from '@/assets/images/users/avatar-1.jpg'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Dropdown, DropdownHeader, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap'
import { logoutUser } from '@/api/authApi'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

const ProfileDropdown = () => {
  const navigate = useNavigate()
  const {user} = useAuth()

  const handleLogout = async () => {
    try {
      await logoutUser()
      navigate("/auth/login")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <div className="topbar-item nav-user">
      <Dropdown>
        <DropdownToggle className="topbar-link drop-arrow-none px-2" type="button">
          <img src={avatar1} width={32} className="rounded-circle me-lg-2 d-flex" alt="user-image" />
          <span className="d-lg-flex flex-column gap-1 d-none">
            <h4 className="my-0">{user.username}</h4>
            <h5 className="my-0">{user.username}</h5>
          </span>
          <IconifyIcon icon='ri:arrow-down-s-line' className="d-none d-lg-block align-middle ms-1" />
        </DropdownToggle>
        <DropdownMenu className="dropdown-menu-end">
          <DropdownHeader className="noti-title">
            <h5 className="text-overflow m-0">{user.username}</h5>
            <h6 className="text-overflow m-0">{user.username}</h6>
          </DropdownHeader>
          <DropdownItem>
            <IconifyIcon icon='ri:account-circle-line' className="me-1 fs-16 align-middle" />
            <span className="align-middle">View Account</span>
          </DropdownItem>
          <DropdownItem>
            <IconifyIcon icon='ri:settings-2-line' className="me-1 fs-16 align-middle" />
            <span className="align-middle">Settings</span>
          </DropdownItem>
          <DropdownItem>
            <IconifyIcon icon='ri:question-line' className="me-1 fs-16 align-middle" />
            <span className="align-middle">Help & Support</span>
          </DropdownItem>
          <div className="dropdown-divider" />
          <DropdownItem onClick={handleLogout} className="active fw-semibold text-danger" role="button">
            <IconifyIcon icon='ri:logout-box-line' className="me-1 fs-16 align-middle" />
            <span className="align-middle">Logout</span>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </div>
  )
}

export default ProfileDropdown
