import LogoBox from '@/components/LogoBox'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useEffect, useRef, useState } from 'react'
import Flag from './components/Flag'
import LeftSideBarToggle from './components/LeftSideBarToggle'
import Notifications from './components/Notifications'
import ProfileDropdown from './components/ProfileDropdown'
import SearchBox from './components/SearchBox'
import ThemeCustomizeToggle from './components/ThemeCustomizeToggle'
import ThemeModeToggle from './components/ThemeModeToggle'
import { useLocation } from 'react-router-dom'


type TitleType = {
  title: string
}

const TopBar = () => {
  const navbarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.addEventListener('scroll',
      () => {
        if (navbarRef.current) navbarRef.current.classList.toggle('topbar-active', window.scrollY > 50)
      }
    )
  }, [])


  let location = useLocation();

  const [title, setTitle] = useState<string>('Welcome')

  useEffect(() => {
    setTitle(document.title.split("|")[0])

  }, [title, location])


  const getBreadcrumbs = (pathname: string) => {
    const pathParts = pathname.split('/').filter(Boolean)
    const breadcrumbs = pathParts.map((part, idx) => {
      const name = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ')
      const path = '/' + pathParts.slice(0, idx + 1).join('/')
      return { name, path }
    })

    // Add Home at the beginning
    return [{ name: 'Home', path: '/' }, ...breadcrumbs]
  }


  return (
    <>
      <header ref={navbarRef} className={`app-topbar `} id="header">
        <div className="page-container topbar-menu">
          <div className="d-flex align-items-center gap-2">
            {/* <LogoBox /> */}
            <LeftSideBarToggle />


            {/* <div className="topbar-item d-none d-md-flex px-2">
              <div>
                <h4 className="page-title fs-20 fw-semibold mb-0">{title}</h4>
                {getBreadcrumbs(location.pathname).map((crumb, idx, arr) => (
                  <span key={idx} className="breadcrumb-item text-capitalize">
                    {idx !== arr.length - 1 ? (
                      <a href={crumb.path}>{crumb.name}</a>
                    ) : (
                      <span>{crumb.name}</span>
                    )}
                    {idx !== arr.length - 1 && <span className="mx-1">/</span>}
                  </span>
                ))}
              </div>
            </div> */}
          </div>
          <div className="d-flex align-items-center gap-2 w-100">
            <div className="topbar-item d-flex d-xl-none">
              <button className="topbar-link" data-bs-toggle="modal" data-bs-target="#searchModal" type="button">
                <IconifyIcon icon='ri:search-line' className="fs-22" />
              </button>
            </div>
            <div className='topbarSearchAndRightMenuData'>
              <div className='topbarSearchDiv'>
                <SearchBox />
              </div>
              <div className='topbarRightMenuDiv'>
                <Flag />
                {/* <Notifications /> */}
                <ThemeCustomizeToggle />
                <ThemeModeToggle />
                <ProfileDropdown />
              </div>
            </div>
          </div>
        </div>
      </header>

    </>
  )
}

export default TopBar