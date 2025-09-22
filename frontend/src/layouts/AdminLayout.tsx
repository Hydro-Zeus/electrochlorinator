import FallbackLoading from '@/components/FallbackLoading'
import Footer from '@/components/layout/Footer'
import Preloader from '@/components/Preloader'
import { ChildrenType } from '@/types/component-props'
import { lazy, Suspense } from 'react'
import { useLocation } from 'react-router-dom'

const VerticalNavigationBar = lazy(() => import('@/components/layout/LeftSideBar/index'))
const TopBar = lazy(() => import('@/components/layout/TopBar/index'))

const AdminLayout = ({ children }: ChildrenType) => {
  const location = useLocation()

  // pages where sidebar should be hidden (prefix-based)
  const hideSidebarRoutes = ['/apps/organizations/', '/apps/device/', '/apps/regions/', '/apps/cities/', '/apps/facilities/', '/user/']

  // check if current path starts with any of these
  const shouldHideSidebar = hideSidebarRoutes.some((path) =>
    location.pathname.startsWith(path)
  )

  return (
    <>
      <div className="wrapper" id="leftside-menu-container">
        <Suspense fallback={<FallbackLoading />}>
          <TopBar />
        </Suspense>

        {/* Sidebar - only render if NOT in excluded routes */}
        {!shouldHideSidebar && (
          <Suspense fallback={<FallbackLoading />}>
            <VerticalNavigationBar />
          </Suspense>
        )}

        <div
          className={`${
            shouldHideSidebar ? '' : 'page-content'
          }`}
        >
          <div className="container-fluid">
            <Suspense fallback={<Preloader />}>{children}</Suspense>
          </div>
          <Footer />
        </div>
      </div>
    </>
  )
}

export default AdminLayout
