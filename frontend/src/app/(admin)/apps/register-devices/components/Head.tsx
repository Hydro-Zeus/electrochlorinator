import { getDeviceFormData, createDevice, createDeviceId } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import { useEffect, useState } from 'react';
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
  TabContainer,
  Nav,
  NavItem,
  TabContent,
  TabPane
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FileUploader } from './FileUploader';
import { CreateDeviceIdPayload } from '@/types/api-types';

interface DeviceFormData {
  facilities: any[];
  locations: any[];
}

const Head = ({ onCreated, title }: { onCreated: () => void; title?: string }) => {
  const { isTrue: showModal, toggle: toggleModal } = useToggle();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<DeviceFormData>({
    facilities: [],
    locations: []
  });
  const [activeTab, setActiveTab] = useState('single');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<CreateDeviceIdPayload>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getDeviceFormData();
        const data = res?.data || {};
        setFormData({
          facilities: data.facilities || [],
          locations: data.cities || []
        });
      } catch (err) {
        console.error("Error fetching device form data:", err);
        showErrorToast("Error", "Failed to fetch device form data");
      }
    };

    if (showModal) fetchData();
  }, [showModal]);

  const onSubmit = async (data: CreateDeviceIdPayload) => {
    setIsLoading(true);
    try {
      const res = await createDeviceId(data);
      showSuccessToast("Device Created", res.message || "Device added successfully");
      toggleModal();
      reset();
      onCreated();
    } catch (err) {
      console.error("Create device error:", err);
      showErrorToast("Submission Failed", err?.response?.data?.message || "Failed to create device");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <IconifyIcon icon="proicons:home" className="fs-3" /> /
                <h3 className="mb-0 fs-4">Devices</h3>
              </div>
              <Button variant="primary" onClick={toggleModal}>
                <IconifyIcon icon="tabler:plus" className="fs-20 me-2" /> Add Device
              </Button>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={toggleModal} size="xl">
        <ModalHeader closeButton>
          <h4 className="modal-title">Add Device</h4>
        </ModalHeader>
        <ModalBody>
          <div className="text-center mb-4">
            <h3>Add New Devices</h3>
            <p>Enter details to tag a new device</p>
          </div>

          <TabContainer activeKey={activeTab} onSelect={(k: any) => setActiveTab(k)}>
            <div className="d-flex justify-content-end mb-3">
              <Nav variant="pills" className="gap-3">
                <NavItem>
                  <Nav.Link eventKey="single" className="p-0">
                    <button className={`btn ${activeTab === 'single' ? 'btn-primary' : 'btn-outline-primary'}`}>Single</button>
                  </Nav.Link>
                </NavItem>
                <NavItem>
                  <Nav.Link eventKey="bulk" className="p-0">
                    <button className={`btn ${activeTab === 'bulk' ? 'btn-primary' : 'btn-outline-primary'}`}>Multiple</button>
                  </Nav.Link>
                </NavItem>
              </Nav>
            </div>

            <TabContent>
              <TabPane eventKey="single">
                <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Device ID</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter device ID"
                          {...register("device_id", { required: "Device ID is required" })}
                          className={errors.device_id ? 'is-invalid rounded' : 'rounded'}
                        />
                        {errors.device_id && <small className="text-danger">{errors.device_id.message}</small>}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Facility</Form.Label>
                        <Form.Select {...register("facility_id", { required: "Facility is required" })}>
                          <option value="">Select Facility</option>
                          {formData.facilities.map(fac => (
                            <option key={fac.id} value={fac.id}>{fac.name}</option>
                          ))}
                        </Form.Select>
                        {errors.facility_id && <small className="text-danger">{errors.facility_id.message}</small>}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>City</Form.Label>
                        <Form.Select {...register("city_id", { required: "City is required" })}>
                          <option value="">Select City</option>
                          {formData.locations.map(city => (
                            <option key={city.id} value={city.id}>{city.name}</option>
                          ))}
                        </Form.Select>
                        {errors.city_id && <small className="text-danger">{errors.city_id.message}</small>}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Comments</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          placeholder="Add comments"
                          {...register("comments")}
                          className={errors.comments ? 'is-invalid rounded' : 'rounded'}
                        />
                        {errors.comments && <small className="text-danger">{errors.comments.message}</small>}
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
                        'Add Device'
                      )}
                    </Button>
                  </div>
                </Form>
              </TabPane>

              <TabPane eventKey="bulk">
                <Form className="ps-3 pe-3">
                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Upload File</Form.Label>
                        <FileUploader
                          icon="ri:upload-cloud-2-line"
                          text="Drop files here or click to upload."
                          extraText="(Drag and drop to upload or import device file)"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Add Comment</Form.Label>
                        <Form.Control as="textarea" rows={3} placeholder="Write your comment..." className="rounded" />
                      </Form.Group>
                    </Col>
                  </Row>
                  <div className="text-center">
                    <Button type="submit" className="btn-primary">Register Devices</Button>
                  </div>
                </Form>
              </TabPane>
            </TabContent>
          </TabContainer>
        </ModalBody>
      </Modal>
    </>
  );
};

export default Head;
