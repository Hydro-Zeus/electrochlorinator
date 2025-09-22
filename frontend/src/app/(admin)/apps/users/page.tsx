import PageBreadcrumb from '@/components/PageBreadcrumb'
import { Col, Row, Spinner } from 'react-bootstrap' // Import Spinner
import BrandsListingCard from './components/BrandsListingCard'
import OrdersChart from './components/OrdersChart'
import SellingProductsCard from './components/SellingProductsCard'
import Stat from './components/Stat'
import Statistics from './components/Statistics'
import TotalRevenue from './components/TotalRevenue'
import UserCard from './components/UserCard'
import DashboardMapRegion from './components/DashboardMapRegion'
import DashboardDeviceManage from './components/DashboardDeviceManage'
import DashboardUserManage from './components/DashboardUserManage'
import { useScreenshot } from 'use-react-screenshot';
import { useRef, useState, useEffect } from 'react'
import { fetchDashboardStats } from '@/api/adminApi';

const UsersPage = () => {
  const ref = useRef(null);
  const [image, takeScreenshot] = useScreenshot();
  const [isExporting, setIsExporting] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<any | null>(null);
  const [loadingDashboardStats, setLoadingDashboardStats] = useState(true);

  useEffect(() => {
    const getStats = async () => {
      setLoadingDashboardStats(true);
      try {
        const res = await fetchDashboardStats();
        setDashboardStats(res.data.statuses);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        setDashboardStats(null);
      } finally {
        setLoadingDashboardStats(false);
      }
    };

    getStats();
  }, []);

  const handleScreenshot = async () => {
    try {
      setIsExporting(true);
      const img = await takeScreenshot(ref.current);
      if (img) {
        const link = document.createElement('a');
        link.href = img;
        link.download = 'dashboard-screenshot.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <div ref={ref}>
        <PageBreadcrumb title='Dashboard' />
        <Stat
          handleScreenshotProp={handleScreenshot}
          isExporting={isExporting}
          stats={dashboardStats}
          loadingStats={loadingDashboardStats}
        />
        <DashboardMapRegion
          stats={dashboardStats}
          loadingStats={loadingDashboardStats}
        />
        {/* Pass dashboardStats and loadingDashboardStats to DashboardDeviceManage */}
        <DashboardDeviceManage
          stats={dashboardStats}
          loadingStats={loadingDashboardStats}
        />
        {/* <Row>
        <Col xxl={6}>
          <BrandsListingCard />
        </Col>
        <Col xxl={6}>
          <SellingProductsCard />
        </Col>
      </Row> */}
      </div>
    </>
  )
}

export default UsersPage;