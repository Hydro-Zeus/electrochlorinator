import React from 'react' // Removed useEffect, useState
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Card, CardBody, Col, Row, Spinner } from 'react-bootstrap'; // Import Spinner
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
// Removed axiosInstance import as it's no longer needed here

const containerStyle = {
    width: '100%',
    height: '400px',
};
const center = {
    lat: -12.043333, // Default center, adjust as needed
    lng: -77.028333,
};

const MapWithMarker = () => {
    const markers = [
        { lat: -3.745, lng: -38.523, title: 'Marker 1' },
        { lat: -3.745, lng: -38.533, title: 'Marker 2' },
        { lat: -3.735, lng: -38.523, title: 'Marker 3' },
    ];

    const [_map, setMap] = React.useState(null);

    const onLoad = React.useCallback(function callback(map: any) {
        setMap(map);
    }, []);

    const onUnmount = React.useCallback(function callback() {
        setMap(null);
    }, []);

    return (
        <Card>
            <Card.Body>
                <h4 className="header-title mb-3">Google Map with Marker</h4>
                <div className="gmaps" style={{ position: 'relative', overflow: 'hidden' }}>
                    <LoadScript googleMapsApiKey="AIzaSyAgIfLQi8KTxTJahilcem6qHusV-V6XXjw">
                        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={14} onLoad={onLoad} onUnmount={onUnmount}>
                            {/* Add markers */}
                            {markers.map((marker, index) => (
                                <Marker key={index} position={{ lat: marker.lat, lng: marker.lng }} title={marker.title} />
                            ))}
                        </GoogleMap>
                    </LoadScript>
                </div>
            </Card.Body>
        </Card>
    );
};

// Update props interface
interface DashboardMapRegionProps {
  stats: any | null; // Now receives stats as a prop
  loadingStats: boolean; // Now receives loading state as a prop
}

const DashboardMapRegion: React.FC<DashboardMapRegionProps> = ({ stats, loadingStats }) => {
    // No local state or useEffect for fetching here anymore

    return (
        <Row className="row-cols-md-2 row-cols-1 mt-4">
            <Col xl={6}>
                <MapWithMarker />
            </Col>
            <Col xl={6}>
                {loadingStats ? (
                    <div className="text-center my-5">
                        <Spinner animation="border" variant="primary" />
                        <p>Loading region stats...</p>
                    </div>
                ) : (
                    <Row>
                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <div className="dashboardTotalRegIcn">
                                        <span className="regionspan">
                                            <IconifyIcon icon='tabler:timezone' />
                                        </span>
                                        <div>
                                            <h4>Total Regions</h4>
                                            <h3>{stats?.totalRegion || '0'}</h3>
                                        </div>
                                    </div>
                                    <div className="dashboardTotalRegCompare">
                                        <div>
                                            <h5 className='inc'>20.78%</h5>
                                            <h4>Compared to last year</h4>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>

                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <div className="dashboardTotalRegIcn">
                                        <span className="cityspan">
                                            <IconifyIcon icon='tabler:map-pin' />
                                        </span>
                                        <div>
                                            <h4>Total Cities</h4>
                                            <h3>{stats?.totalCity || '0'}</h3>
                                        </div>
                                    </div>
                                    <div className="dashboardTotalRegCompare">
                                        <div>
                                            <h5 className='inc'>20.78%</h5>
                                            <h4>Compared to last year</h4>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>

                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <div className="dashboardTotalRegIcn">
                                        <span className="orgspan">
                                            <IconifyIcon icon='ri:organization-chart' />
                                        </span>
                                        <div>
                                            <h4>Total Organizations</h4>
                                            <h3>{stats?.totalOrganization || '0'}</h3>
                                        </div>
                                    </div>
                                    <div className="dashboardTotalRegCompare">
                                        <div>
                                            <h5 className='inc'>20.78%</h5>
                                            <h4>Compared to last year</h4>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>

                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <div className="dashboardTotalRegIcn">
                                        <span className="facspan">
                                            <IconifyIcon icon='ri:building-line' />
                                        </span>
                                        <div>
                                            <h4>Total Facilities</h4>
                                            <h3>{stats?.totalFacilities || '0'}</h3>
                                        </div>
                                    </div>
                                    <div className="dashboardTotalRegCompare">
                                        <div>
                                            <h5 className='dec'>20.78%</h5>
                                            <h4>Compared to last year</h4>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                )}
            </Col>
        </Row>
    );
};

export default DashboardMapRegion;