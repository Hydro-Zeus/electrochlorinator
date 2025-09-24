import React, { useEffect } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from 'react-router-dom';

// Fix Leaflet's default icon issues in some build environments
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadowUrl from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
    iconUrl,
    shadowUrl: iconShadowUrl,
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const containerStyle = {
    width: '100%',
    height: '400px',
};

interface MapWithMarkerProps {
    dashboardMap: Array<{
        latitude: string;
        longitude: string;
    }> | null;
}

const MapWithMarker: React.FC<MapWithMarkerProps> = ({ dashboardMap }) => {
    const defaultCenter: [number, number] = [26.9124, 75.7873]; // Jaipur center

    const FitBounds: React.FC<{
        organizations: Array<{ latitude: string; longitude: string }> | null;
        defaultCenter: [number, number]
    }> = ({ organizations, defaultCenter }) => {
        const map = useMap();

        useEffect(() => {
            if (organizations && organizations.length > 0) {
                const validCoords: [number, number][] = organizations
                    .map((org) => [parseFloat(org.latitude), parseFloat(org.longitude)] as [number, number])
                    .filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));

                if (validCoords.length > 0) {
                    const bounds = L.latLngBounds(validCoords);
                    map.fitBounds(bounds, { padding: [50, 50] });
                } else {
                    // fallback if no valid coords
                    map.setView(defaultCenter, 6);
                }
            } else {
                map.setView(defaultCenter, 6);
            }
        }, [organizations, map, defaultCenter]);


        return null;
    };

    return (
        <Card>
            <Card.Body>
                <h4 className="header-title mb-3">Organizations Map</h4>
                <div className="leaflet-map" style={{ position: 'relative', overflow: 'hidden' }}>
                    <MapContainer
                        center={defaultCenter}
                        style={{ height: "400px", width: "100%" }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {/* All organization markers */}
                        {(dashboardMap && dashboardMap.length > 0) ? (
                            dashboardMap.map((org, idx) => {
                                const lat = parseFloat(org.latitude);
                                const lng = parseFloat(org.longitude);

                                // Skip if lat/lng is invalid
                                if (isNaN(lat) || isNaN(lng)) return null;

                                return (
                                    <Marker key={idx} position={[lat, lng]}>
                                        <Popup>
                                            <strong>Organization {idx + 1}</strong>
                                            <br />
                                            Lat: {org.latitude}, Lng: {org.longitude}
                                        </Popup>
                                    </Marker>
                                );
                            })
                        ) : (
                            <div className="text-center py-5">
                                <p>No map data available</p>
                            </div>
                        )}


                        {/* Auto fit all organization bounds */}
                        <FitBounds
                            organizations={dashboardMap || []}
                            defaultCenter={defaultCenter}
                        />
                    </MapContainer>
                </div>
            </Card.Body>
        </Card>
    );
};

interface DashboardMapRegionProps {
    stats: any | null;
    loadingStats: boolean;
    dashboardMap: Array<{
        latitude: string;
        longitude: string;
    }> | null;
}

const DashboardMapRegion: React.FC<DashboardMapRegionProps> = ({
    stats,
    loadingStats,
    dashboardMap
}) => {
    return (
        <Row className="row-cols-md-2 row-cols-1 mt-4">
            <Col xl={6}>
                <MapWithMarker dashboardMap={dashboardMap} />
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
                                    <Link to="/apps/regions" className="text-decoration-none">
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
                                                <h5 className='text-danger'>{stats?.regionPercentageChange ?? '0'}%</h5>
                                                <h4>Compared to last year</h4>
                                            </div>
                                        </div>
                                    </Link>
                                </CardBody>
                            </Card>
                        </Col>

                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <Link to="/apps/city" className="text-decoration-none">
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
                                                <h5 className='text-danger'>{stats?.cityPercentageChange ?? '0'}%</h5>
                                                <h4>Compared to last year</h4>
                                            </div>
                                        </div>
                                    </Link>
                                </CardBody>
                            </Card>
                        </Col>

                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <Link to="/apps/organizations" className="text-decoration-none">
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
                                                <h5 className='text-danger'>{stats?.organisationPercentageChange ?? '0'}%</h5>
                                                <h4>Compared to last year</h4>
                                            </div>
                                        </div>
                                    </Link>
                                </CardBody>
                            </Card>
                        </Col>

                        <Col xl={6}>
                            <Card className='dashboardTotalRegColums'>
                                <CardBody>
                                    <Link to="/apps/facilities" className="text-decoration-none">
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
                                                <h5 className='text-danger'>{stats?.facilityPercentageChange ?? '0'}%</h5>
                                                <h4>Compared to last year</h4>
                                            </div>
                                        </div>
                                    </Link>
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