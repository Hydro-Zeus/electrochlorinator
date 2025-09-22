// Updated DashboardPage.tsx
import PageBreadcrumb from '@/components/PageBreadcrumb'
import Stat from './components/Stat'
import DashboardMapRegion from './components/DashboardMapRegion'
import DashboardDeviceManage from './components/DashboardDeviceManage'
import { useScreenshot } from 'use-react-screenshot';
import { useRef, useState, useEffect } from 'react'
import { fetchDashboardMap, fetchDashboardStats } from '@/api/adminApi';
import { useAuth } from '@/context/AuthContext';

const DashboardPage = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [image, takeScreenshot] = useScreenshot();
  const [isExporting, setIsExporting] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<any | null>(null);
  const [loadingDashboardStats, setLoadingDashboardStats] = useState(true);
  const [dashboardMap, setDashboardMap] = useState<any[]>([]);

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

  const {user} = useAuth()

  useEffect(() => {
    const getMap = async () => {
      try {
        const res = await fetchDashboardMap();
        setDashboardMap(res.data || []);
      } catch (error) {
        console.error('Error fetching dashboard map:', error);
        setDashboardMap([]);
      }
    };

    getMap();
  }, []);

  const handleScreenshot = async () => {
    try {
      setIsExporting(true);
      
      if (!ref.current) {
        console.error('Screenshot failed: DOM element not found');
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 100));
      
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
      <div ref={ref} style={{ padding: '60px 40px 40px 50px' }}>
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
          dashboardMap={dashboardMap}
        />
        <DashboardDeviceManage
          stats={dashboardStats}
          loadingStats={loadingDashboardStats}
        />
      </div>
    </>
  )
}

export default DashboardPage;
