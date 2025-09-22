import { Card, CardBody, Col, Row, Spinner } from 'react-bootstrap';
import DeviceInformation from '@/components/DeviceData/DeviceInformation';
import DeviceDetails from '@/components/DeviceData/DeviceDetails';
import React from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import ComponentContainerCard from '@/components/ComponentContainerCard';
import ReactApexChart from 'react-apexcharts';
import { simpleLineChartOpts } from '@/app/(admin)/charts/line/data';
const containerStyle = {
  width: '100%',
  height: '400px',
}
const center = {
  lat: -12.043333,
  lng: -77.028333,
}
const DeviceData = () => {

  const Devicedata = [
    {
      title: "Chlorine",
      value: 20
    },
    {
      title: "pH",
      value: 20
    },
    {
      title: "Conductivity",
      value: 20
    },
    {
      title: "Temperature",
      value: 20
    },
    {
      title: "Flow",
      value: 20
    },
    {
      title: "Pressure",
      value: 20
    }
  ]

  const MapWithMarker = () => {
    const markers = [
      { lat: -3.745, lng: -38.523, title: 'Marker 1' },
      { lat: -3.745, lng: -38.533, title: 'Marker 2' },
      { lat: -3.735, lng: -38.523, title: 'Marker 3' },
    ]

    const [_map, setMap] = React.useState(null)

    const onLoad = React.useCallback(function callback(map: any) {
      setMap(map)
    }, [])

    const onUnmount = React.useCallback(function callback() {
      setMap(null)
    }, [])

    return (
      <Card>
        <Card.Body>
          <h4 className="header-title mb-3">Device exact location map</h4>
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
    )
  }
  const SimpleLineChart = () => {
    return (
      <ComponentContainerCard title="Simple line chart" >
        <div dir="ltr">
          <ReactApexChart height={380} options={simpleLineChartOpts} series={simpleLineChartOpts.series} type="line" className="apex-charts" />
        </div>
      </ComponentContainerCard>
    )
  }

  return (
    <>
      <Row className="g-4">
        <Col xl={6}>
          <DeviceInformation />
        </Col>
        <Col xl={6}>
          <Row className='h-100 gy-3'>
            {
              Devicedata.map((data) => (
                <Col xl={4}>
                  <DeviceDetails title={data.title} value={data.value.toString()} />
                </Col>
              ))
            }
          </Row>
        </Col>
      </Row>
      <Row className='mt-3'>
        <Col xl={6}>
          <MapWithMarker />
        </Col>
        <Col xl={6}>
          <SimpleLineChart />
        </Col>
      </Row>
    </>
  );
};

export default DeviceData;
