import React, { useEffect } from "react";
import { Card, CardBody, Col, Row } from "react-bootstrap";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet's default icon issues in some build environments (optional but recommended)
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadowUrl from "leaflet/dist/images/marker-shadow.png";
import OrganizationInformation from "@/components/OrganizationData/OrganizationInformation";
import OrganizationDevicesTable from "@/components/OrganizationData/OrganizationDevicesTable";
const DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadowUrl,
  iconAnchor: [12, 41], // point of the icon which will correspond to marker's location
});
L.Marker.prototype.options.icon = DefaultIcon;

// Define props for OrganizationData
interface OrganizationDataProps {
  organizationDetail: any; // Use your actual type here
  organizationId: string;
}

const containerStyle = {
  width: "100%",
  height: "400px",
};

const districts = [
  { name: "Jaipur", lat: 26.9124, lng: 75.7873 },
  { name: "Sikar", lat: 27.6094, lng: 75.1399 },
  { name: "Ajmer", lat: 26.4499, lng: 74.6399 },
  // Add more districts here as needed
];

const OrganizationData: React.FC<OrganizationDataProps> = ({
  organizationDetail,
  organizationId,
}) => {
  const defaultCenter: [number, number] = [26.9124, 75.7873];

    const FitBounds: React.FC<{ devices: any[]; defaultCenter: [number, number] }> = ({
      devices,
      defaultCenter,
    }) => {
      const map = useMap();
    
      useEffect(() => {
        if (devices && devices.length > 0) {
          const bounds = L.latLngBounds(
            devices.map((d) => [parseFloat(d.latitude), parseFloat(d.longitude)])
          );
          map.fitBounds(bounds, { padding: [50, 50] });
        } else {
          map.setView(defaultCenter, 6); // default zoom if no devices
        }
      }, [devices, map, defaultCenter]);
    
      return null;
    };

  return (
    <>
      <Row className="g-4">
        <Col xl={4}>
          {/* Organization Information Card */}
          {/* Assuming you want to keep this */}
          <OrganizationInformation
            organizationDetail={organizationDetail}
          />

          <Card className="shadow-sm border-0 rounded-3 mt-4">
            <Card.Body>
              <h4 className="header-title mb-3">
                Districts Map
              </h4>
               <MapContainer
                                            center={defaultCenter}
                                            //zoom={5}
                                            style={{ height: "400px", width: "100%" }}
                                          >
                                            <TileLayer
                                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                            
                                            {/* Sare devices ke markers */}
                                            {organizationDetail.devices?.map((device, idx) => (
                                              <Marker
                                                key={idx}
                                                position={[
                                                  parseFloat(device.latitude),
                                                  parseFloat(device.longitude),
                                                ]}
                                              >
                                                <Popup>
                                                  <strong>Device ID:</strong> {device.device_id}
                                                  <br />
                                                  Lat: {device.latitude}, Lng: {device.longitude}
                                                </Popup>
                                              </Marker>
                                            ))}
                            
                                            {/* Auto fit all device bounds */}
                                            <FitBounds
                                              devices={organizationDetail.devices || []}
                                              defaultCenter={defaultCenter}
                                            />
                                          </MapContainer>
              {/* <MapContainer
                center={centerPosition}
                zoom={8}
                style={{ height: "400px", width: "100%" }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {districts.map((district, idx) => (
                  <Marker
                    key={idx}
                    position={[district.lat, district.lng]}>
                    <Popup>{district.name}</Popup>
                  </Marker>
                ))}
              </MapContainer> */}
            </Card.Body>
          </Card>
        </Col>

        <Col xl={8}>
          {/* Existing table or other components */}
          <OrganizationDevicesTable/>
        </Col>
      </Row>
    </>
  );
};

export default OrganizationData;
