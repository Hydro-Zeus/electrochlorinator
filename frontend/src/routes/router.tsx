import { appRoutes, publicRoutes } from '@/routes/index'
import { Route, Routes } from 'react-router-dom'
import AdminLayout from '@/layouts/AdminLayout'
import { useLayoutContext } from '@/context/useLayoutContext'
import HorizontalLayout from '@/layouts/HorizontalLayout'
import OtherLayout from '@/layouts/OtherLayout'
import PrivateRoute from '@/components/wrappers/PrivateRoute'

const AppRouter = () => {
  const { orientation } = useLayoutContext()

  return (
    <Routes>
      {/* Public Routes */}
      {publicRoutes.map((route, idx) => (
        <Route
          key={idx + route.name}
          path={route.path}
          element={<OtherLayout>{route.element}</OtherLayout>}
        />
      ))}

      {/* Private Routes (Protected) */}
      {appRoutes.map((route, idx) => (
        <Route
          key={idx + route.name}
          path={route.path}
          element={
            <PrivateRoute>
              {orientation === 'vertical' ? (
                <AdminLayout>{route.element}</AdminLayout>
              ) : (
                <HorizontalLayout>{route.element}</HorizontalLayout>
              )}
            </PrivateRoute>
          }
        />
      ))}
    </Routes>
  )
}

export default AppRouter
