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

// Correct Leaflet default icon path
const DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadowUrl,
  iconAnchor: [12, 41], // point of the icon which will correspond to marker's location
});
L.Marker.prototype.options.icon = DefaultIcon;

// Import the CityDetailData interface
import { CityDetailData } from '../page'; // Adjust path if needed
import CityInformation from "@/components/CityData/CityInformation";
import CityDynamicTable from "@/components/CityData/CityDynamicTable";

// Define props for CityData
interface CityDataProps {
  cityDetail: CityDetailData; // Use the specific interface
  cityId: string;
}

const CityData: React.FC<CityDataProps> = ({
  cityDetail,
  cityId,
}) => {
  console.log(cityDetail)
  // Since CityDetailData does not have latitude/longitude,
  // we'll use a default center for the map.
  const defaultCenter: [number, number] = [26.9124, 75.7873]; // Default to Jaipur, Rajasthan

  const pointsOfInterest = [
    { name: cityDetail.city_name, lat: defaultCenter[0], lng: defaultCenter[1] },
  ];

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
        map.setView(defaultCenter, 5); // default zoom if no devices
      }
    }, [devices, map, defaultCenter]);
  
    return null;
  };

  return (
    <>
      <Row className="g-4">
        <Col xl={4}>
          {/* City Information Card */}
          <CityInformation
            cityDetail={cityDetail}
          />

          <Card className="shadow-sm border-0 rounded-3 mt-4">
            <Card.Body>
              <h4 className="header-title mb-3">
                City Location Map
              </h4>
              <MapContainer
                                  center={defaultCenter}
                                 // zoom={5}
                                  style={{ height: "400px", width: "100%" }}
                                >
                                  <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                  />
                  
                
                                  {cityDetail.devices?.map((device, idx) => (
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
                                    devices={cityDetail.devices || []}
                                    defaultCenter={defaultCenter}
                                  />
              </MapContainer>
              {/* <MapContainer
                center={defaultCenter} // Using default center
                zoom={10} // Adjust zoom level as needed for a city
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
          {/* Dynamic Table for City's Devices, Organizations, Facilities */}
          <CityDynamicTable
            cityId={cityId}
          />
        </Col>
      </Row>
    </>
  );
};

export default CityData;