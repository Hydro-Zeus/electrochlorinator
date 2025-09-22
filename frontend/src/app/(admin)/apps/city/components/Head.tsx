import { createCity, fetchAllRegions } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { useAuth } from '@/context/AuthContext';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import { CreateCityPayload } from '@/types/api-types';
import React, { useEffect, useState } from 'react';
import {
  Card,
  CardHeader,
  Button,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Spinner,
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// Import the cities from your cities.json file
// Please update the path below if your file is in a different location
import citiesData from './hydroscope_cities.json';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';


const Head = ({ onCreated, title,lastUpdated }: { onCreated: () => void; title?: string,lastUpdated: string | null; }) => {
  const { isTrue: signUpModal, toggle: toggleSignUp } = useToggle();
  const [isLoading, setIsLoading] = React.useState(false);
  const [regions, setRegions] = useState<any[]>([]);
  const [regionLoading, setRegionLoading] = useState(true);

  // Use the imported city list and sort it alphabetically
  const cityList = [...citiesData.cities].sort();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateCityPayload>();

  // Fetch regions only on component mount
  useEffect(() => {
    const getRegions = async () => {
      try {
        const res = await fetchAllRegions(1, 100);
        setRegions(res.data?.regions || []);
      } catch (err) {
        console.error('Failed to fetch regions:', err);
        setRegions([]);
      } finally {
        setRegionLoading(false);
      }
    };

    getRegions();
  }, []);

  const onSubmit = async (data: CreateCityPayload) => {
    setIsLoading(true);

    try {
      const res = await createCity(data);
      console.log('res====>', res);
      showSuccessToast('City Created', res.message || 'Your city was created successfully.');
      toggleSignUp();
      reset();
      onCreated();
    } catch (error: any) {
      console.log('error in creating location', error);
      showErrorToast('Submission Failed', error?.response?.data?.message);
    } finally {
      setIsLoading(false);
    }
  };

  const { userPermissions } = useAuth();
  const canCreateCity = userPermissions.includes('all') || userPermissions.includes('add_city');

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon icon="tabler:map-pin" className="fs-3" /> / */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} / 
                <h3 className="mb-0 fs-4">City</h3>
              </div>
              {canCreateCity && (
                <Button variant="primary" className="btn mb-sm-0 mb-2" onClick={toggleSignUp}>
                  <IconifyIcon icon="tabler:plus" className="fs-20 me-2" /> Add City
                </Button>
              )}
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <div>
                  <IconifyIcon
                    icon="tabler:map-pin"
                    className="fs-1 cityIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">City</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}</h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Modal show={signUpModal} onHide={toggleSignUp} size="xl">
        <ModalHeader closeButton>
          <h4 className="modal-title">Add New City</h4>
        </ModalHeader>
        <ModalBody>
          <div className="text-center mb-4">
            <h3>Add New City</h3>
          </div>
          <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
            <Row className="mb-3">
              <Col md={3}>
                <Form.Group>
                  <Form.Label>City Name</Form.Label>
                  <Form.Select
                    {...register('name', { required: 'City name is required' })}
                    className={errors.name ? 'is-invalid rounded' : 'rounded'}
                  >
                    <option value="">Select a City</option>
                    {cityList.map((cityName, index) => (
                      <option key={index} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </Form.Select>
                  {errors.name && <small className="text-danger">{errors.name.message}</small>}
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Region</Form.Label>
                  <Form.Select
                    {...register('region_id', { required: 'Region is required' })}
                    className={errors.region_id ? 'is-invalid rounded' : 'rounded'}
                    disabled={regionLoading}
                  >
                    <option value="">Select a Region</option>
                    {regions.map((region) => (
                      <option key={region.id} value={region.id}>
                        {region.name}
                      </option>
                    ))}
                  </Form.Select>
                  {errors.region_id && (
                    <small className="text-danger">{errors.region_id.message}</small>
                  )}
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={9}>
                <Form.Group>
                  <Form.Label>Add comments</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    placeholder="Comment"
                    {...register('comment', { required: false })}
                  />
                  {errors.comment && <small className="text-danger">{errors.comment.message}</small>}
                </Form.Group>
              </Col>
            </Row>
            <div className="text-center mt-4">
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  'Add City'
                )}
              </Button>
            </div>
          </Form>
        </ModalBody>
      </Modal>
    </>
  );
};

export default Head;