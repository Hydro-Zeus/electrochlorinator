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

// Fix Leaflet's default icon issues (copying from OrganizationData)
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadowUrl from "leaflet/dist/images/marker-shadow.png";

import FacilityInformation from "@/components/FacilityData/FacilityInformation"; // Updated path

// Correct Leaflet default icon path
const DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadowUrl,
  iconAnchor: [12, 41], // point of the icon which will correspond to marker's location
});
L.Marker.prototype.options.icon = DefaultIcon;

// Import the FacilityDetailData interface
import { FacilityDetailData } from '../page'; // Adjust path if needed
import FacilityDevicesTable from "@/components/FacilityData/FacilityDevicesTable";

// Define props for FacilityData
interface FacilityDataProps {
  facilityDetail: FacilityDetailData; // Use the specific interface
  facilityId: string;
}

const FacilityData: React.FC<FacilityDataProps> = ({
  facilityDetail,
  facilityId,
}) => {
  // Use facilityDetail's latitude and longitude for the map center
  // Fallback to a default if not available
  // const centerPosition: [number, number] = [
  //   parseFloat(facilityDetail.latitude || "26.9124"), // Default Jaipur latitude
  //   parseFloat(facilityDetail.longitude || "75.7873"), // Default Jaipur longitude
  // ];

  const defaultCenter: [number, number] = [26.9124, 75.7873];

  // You can adjust districts or remove them if not relevant for a single facility map
  //const pointsOfInterest = [
    //{ name: facilityDetail.name, lat: centerPosition[0], lng: centerPosition[1] },
    // Add more specific points of interest related to the facility if available
  //];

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
          {/* Facility Information Card */}
          <FacilityInformation
            facilityDetail={facilityDetail}
          />

          <Card className="shadow-sm border-0 rounded-3 mt-4">
            <Card.Body>
              <h4 className="header-title mb-3">
                Facility Location Map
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
                              {facilityDetail.devices?.map((device, idx) => (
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
                                devices={facilityDetail.devices || []}
                                defaultCenter={defaultCenter}
                              />
                            </MapContainer>
              {/* <MapContainer
                center={centerPosition}
                zoom={13} // Adjust zoom level as needed for a facility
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
          {/* Facility Devices Table */}
          <FacilityDevicesTable
            facilityId={facilityId}
          />
        </Col>
      </Row>
    </>
  );
};

export default FacilityData;