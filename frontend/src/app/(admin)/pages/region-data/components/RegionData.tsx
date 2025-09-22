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

// Fix Leaflet's default icon issues
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadowUrl from "leaflet/dist/images/marker-shadow.png";

import RegionInformation from "@/components/RegionData/RegionInformation"; // Updated path
import RegionDevicesTable from "@/components/RegionData/RegionDevicesTable"; // Main dynamic table

// Correct Leaflet default icon path
const DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadowUrl,
  iconAnchor: [12, 41], // point of the icon which will correspond to marker's location
});
L.Marker.prototype.options.icon = DefaultIcon;

// Import the RegionDetailData interface
import { RegionDetailData } from '../page'; // Adjust path if needed

// Define props for RegionData
interface RegionDataProps {
  regionDetail: RegionDetailData; // Use the specific interface
  regionId: string;
}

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

const RegionData: React.FC<RegionDataProps> = ({
  regionDetail,
  regionId,
}) => {
  const defaultCenter: [number, number] = [26.9124, 75.7873];
  console.log("RegionData Props ->", { regionDetail, regionId });

  const pointsOfInterest = [
    { name: regionDetail.region_name, lat: defaultCenter[0], lng: defaultCenter[1] },
  ];

  return (
    <>
      <Row className="g-4">
        <Col xl={4}>
          {/* Region Information Card */}
          <RegionInformation
            regionDetail={regionDetail}
          />

          <Card className="shadow-sm border-0 rounded-3 mt-4">
            <Card.Body>
              <h4 className="header-title mb-3">
                Region Location Map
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
                {regionDetail.devices?.map((device, idx) => (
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
                  devices={regionDetail.devices || []}
                  defaultCenter={defaultCenter}
                />
              </MapContainer>
              {/* <MapContainer
                center={defaultCenter} // Using default center
                zoom={8} // Adjust zoom level as needed for a region
                style={{ height: "400px", width: "100%" }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {pointsOfInterest.map((point, idx) => (
                  <Marker
                    key={idx}
                    position={[point.lat, point.lng]}>
                    <Popup>{point.name}</Popup>
                  </Marker>
                ))}
              </MapContainer> */}
            </Card.Body>
          </Card>
        </Col>

        <Col xl={8}>
          {/* Dynamic Table for Region's Devices, Organizations, Cities, Facilities */}
          <RegionDevicesTable
            regionId={regionId}
          />
        </Col>
      </Row>
    </>
  );
};

export default RegionData;