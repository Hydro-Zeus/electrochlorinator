import React, { useEffect } from "react";
import {
  Modal, ModalHeader, ModalBody,
  Row, Col, Button, Form,
  TabContainer, TabContent, TabPane, Nav, NavItem, Spinner
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import { updateRegion } from "@/api/adminApi";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { updateEntityStatus } from "@/api/adminApi"; // Add this to existing imports

interface EditRegionModalProps {
  show: boolean;
  onHide: () => void;
  region: any;
  onSuccess: () => void;
}

interface EditPayload {
  name?: string;
  comment?: string;
}

const EditRegionModal: React.FC<EditRegionModalProps> = ({
  show,
  onHide,
  region,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = React.useState("general");
  const [loading, setLoading] = React.useState(false);
  const [statusLoading, setStatusLoading] = React.useState(false);
  const [regionStatus, setRegionStatus] = React.useState<boolean>(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EditPayload>({
    defaultValues: { name: "", comment: "" }
  });

  useEffect(() => {
    if (show) {
      // Reset fields to blank on open
      reset({ name: "", comment: "" });
    }
  }, [show, region, reset]);

  const onSubmit = async (data) => {
    if (!region) return;

    const payload = {};

    // Check each key in data
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        // Agar user ne new value di hai toh wahi use karo
        if (data[key] !== '' && data[key] !== null && data[key] !== undefined) {
          payload[key] = data[key];
        } else {
          // Agar new value blank hai toh purana value bhejo
          // 'region' object ke andar wahi key ka data fetch karo
          if (region[key] !== '' && region[key] !== null && region[key] !== undefined) {
            payload[key] = region[key];
          }
        }
      }
    }

    if (Object.keys(payload).length === 0) {
      showErrorToast("No changes", "Please enter any new value before submitting");
      return;
    }

    setLoading(true);
    try {
      await updateRegion(region.id, payload);
      showSuccessToast("Updated", "Region updated successfully");
      onSuccess();
    } catch (error) {
      showErrorToast("Update failed", error?.response?.data?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (region) {
      setRegionStatus(region.status_name === 'Active' || region.status_id === 1);
    }
  }, [region]);


  const handleStatusToggle = async (newStatus: boolean) => {
    if (!region) return;

    setStatusLoading(true);
    try {
      const statusValue = newStatus ? 1 : 2;
      await updateEntityStatus(region.id, "region", statusValue);

      setRegionStatus(newStatus);
      showSuccessToast(
        "Status Updated",
        `Region ${newStatus ? 'activated' : 'deactivated'} successfully!`
      );
      onSuccess();
    } catch (e: any) {
      showErrorToast(
        "Status Update Failed",
        e?.response?.data?.message || "Failed to update region status"
      );
    } finally {
      setStatusLoading(false);
    }
  };



  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <ModalHeader closeButton>
        <h4 className="modal-title">Edit Region Popup</h4>
      </ModalHeader>
      <ModalBody>
        <TabContainer activeKey={activeTab} onSelect={(k) => setActiveTab(k as string)}>
          <Row>
            <Col sm={4}>
              <Nav variant="pills" className="flex-column mb-3">
                <NavItem>
                  <Nav.Link eventKey="general">
                    <IconifyIcon icon="tabler:settings" className="me-2" /> General
                  </Nav.Link>
                </NavItem>
                <NavItem>
                  <Nav.Link eventKey="activation">
                    <IconifyIcon icon="tabler:bolt" className="me-2" /> Activation Control
                  </Nav.Link>
                </NavItem>
              </Nav>
            </Col>
            <Col sm={8}>
              <TabContent>
                <TabPane eventKey="general">
                  <Form onSubmit={handleSubmit(onSubmit)}>
                    <Row>
                      <Col md={6}><div className="mb-2 fw-bold">Current Region</div></Col>
                      <Col md={6}><div className="mb-2 fw-bold">New Name</div></Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Current Region</Form.Label>
                          <Form.Control readOnly value={region?.name || ""} />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>New Name</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter new region name"
                            {...register("name")}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label>Enter comments</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            placeholder="Comment"
                            {...register("comment")}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <div className="d-flex justify-content-end mt-4">
                      <Button variant="primary" type="submit" disabled={loading}>
                        {loading && <Spinner animation="border" size="sm" className="me-2" />}
                        Save changes
                      </Button>
                    </div>
                  </Form>
                </TabPane>
                <TabPane eventKey="activation">
                  <div>
                    <h5>Region Activation Control</h5>
                    <div className="mb-4">
                      <Row>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label className="fw-bold">Current Status</Form.Label>
                            <Form.Control
                              readOnly
                              value={region?.status_name || (regionStatus ? 'Active' : 'Inactive')}
                              className={regionStatus ? 'text-success' : 'text-danger'}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label className="fw-bold">Region Control</Form.Label>
                            <div className="d-flex align-items-center gap-3">
                              <Form.Check
                                type="switch"
                                id="region-status-switch"
                                label={regionStatus ? "Activated" : "Deactivated"}
                                checked={regionStatus}
                                onChange={(e) => handleStatusToggle(e.target.checked)}
                                disabled={statusLoading}
                              />
                              {statusLoading && <Spinner animation="border" size="sm" />}
                            </div>
                          </Form.Group>
                        </Col>
                      </Row>
                    </div>

                    <div className="alert alert-info">
                      <IconifyIcon icon="tabler:info-circle" className="me-2" />
                      <strong>Note:</strong> Toggling this switch will immediately update the region status.
                    </div>

                    <div className="mt-3">
                      <h6>Region Information:</h6>
                      <ul className="list-unstyled">
                        <li><strong>Name:</strong> {region?.name}</li>
                        <li><strong>Comments:</strong> {region?.comment || '-'}</li>
                      </ul>
                    </div>
                  </div>
                </TabPane>

              </TabContent>
            </Col>
          </Row>
        </TabContainer>
      </ModalBody>
    </Modal>
  );
};

export default EditRegionModal;
