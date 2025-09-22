import React, { useEffect, useState } from "react";
import {
  Modal, ModalHeader, ModalBody,
  Row, Col, Button, Form,
  TabContainer, TabContent, TabPane, Nav, NavItem, Spinner
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import {
  fetchAllOrganizations,
  fetchAllStatusTypes,
  fetchAllRegions,
  fetchAllCities,
  updateFacility
} from "@/api/adminApi";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { updateEntityStatus } from "@/api/adminApi"; // Add this to existing imports

interface EditFacilityModalProps {
  show: boolean;
  onHide: () => void;
  facility: any;
  onSuccess: () => void;
}

interface EditPayload {
  name?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  status?: string;
  manager_name?: string;
  region_id?: string;
  city_id?: string;
  organization_id?: string;
  comments?: string;
}

const EditFacilityModal: React.FC<EditFacilityModalProps> = ({
  show,
  onHide,
  facility,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState<string>("general");
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [facilityStatus, setFacilityStatus] = useState<boolean>(false);

  const { register, reset, handleSubmit, watch, formState: { errors } } = useForm<EditPayload>({
    defaultValues: {
      name: "",
      address: "",
      email: "",
      phone: "",
      website: "",
      status: "",
      manager_name: "",
      region_id: "",
      city_id: "",
      organization_id: "",
      comments: ""
    }
  });

  // Fetch dropdown data
  useEffect(() => {
    if (!show || !facility) return;
    (async () => {
      try {
        const [orgRes, regionRes, statusRes] = await Promise.all([
          fetchAllOrganizations(1, 100),
          fetchAllRegions(1, 100),
          fetchAllStatusTypes()
        ]);
        setOrganizations(orgRes.data?.organizations || []);
        setRegions(regionRes.data?.regions || []);
        setStatuses(statusRes.data?.statuses || []);
      } catch { }
    })();
  }, [show, facility]);

  // Fetch cities if region changes
  const selectedRegionId = watch("region_id") || facility?.region_id;
  useEffect(() => {
    if (!show || !selectedRegionId) { setCities([]); return; }
    (async () => {
      try {
        const res = await fetchAllCities(1, 100, selectedRegionId);
        setCities(res.data?.cities || []);
      } catch { setCities([]); }
    })();
  }, [show, selectedRegionId]);

  // Reset form fields when modal opens
  useEffect(() => {
    if (show) {
      reset({
        name: "",
        address: "",
        email: "",
        phone: "",
        website: "",
        status: "",
        manager_name: "",
        region_id: "",
        city_id: "",
        organization_id: "",
        comments: ""
      });
    }
  }, [show, facility, reset]);

  // Helper for current values
  const getCurrent = (key: string) => {
    if (!facility) return "";
    if (key === "region_id")
      return regions.find(r => r.id === facility.region_id)?.name || facility.region_name || "";
    if (key === "city_id")
      return cities.find(c => c.id === facility.city_id)?.name || facility.city_name || "";
    if (key === "organization_id")
      return organizations.find(o => o.id === facility.organization_id)?.name || facility.organization_name || "";
    if (key === "status")
      return facility.status_name || "";
    return facility[key] || "";
  };

  // Build update payload to API only for non-empty fields (user-edited)
  const buildUpdatePayload = (data: EditPayload) => {
    const payload: EditPayload = {};
    Object.entries(data).forEach(([key, value]) => {
      if (value !== '' && value !== undefined && value !== null) {
        payload[key as keyof EditPayload] = value;
      } else {
        if (facility && facility[key as keyof typeof facility] !== undefined && facility[key as keyof typeof facility] !== null) {
          payload[key as keyof EditPayload] = facility[key as keyof typeof facility];
        }
      }
    });
    return payload;
  };


  const onSubmitForm = async (data: EditPayload) => {
    if (!facility) return;
    const updatePayload = buildUpdatePayload(data);
    if (Object.keys(updatePayload).length === 0) {
      showErrorToast("No changes", "Please enter at least one new value.");
      return;
    }
    setLoading(true);
    try {
      await updateFacility(facility.id, updatePayload);
      showSuccessToast("Updated", "Facility updated successfully!");
      onSuccess();
    } catch (e: any) {
      showErrorToast("Update failed", e?.response?.data?.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (facility) {
      setFacilityStatus(facility.status_name === 'Active' || facility.status_id === 1);
    }
  }, [facility]);

  const handleStatusToggle = async (newStatus: boolean) => {
    if (!facility) return;

    setStatusLoading(true);
    try {
      const statusValue = newStatus ? 1 : 2;
      await updateEntityStatus(facility.id, "facility", statusValue);

      setFacilityStatus(newStatus);
      showSuccessToast(
        "Status Updated",
        `Facility ${newStatus ? 'activated' : 'deactivated'} successfully!`
      );
      onSuccess();
    } catch (e: any) {
      showErrorToast(
        "Status Update Failed",
        e?.response?.data?.message || "Failed to update facility status"
      );
    } finally {
      setStatusLoading(false);
    }
  };



  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <ModalHeader closeButton>
        <h4 className="modal-title">Edit Facility General Popup</h4>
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
                  <Form onSubmit={handleSubmit(onSubmitForm)}>
                    <Row>
                      <Col md={6}><div className="mb-2 fw-bold">Current Value</div></Col>
                      <Col md={6}><div className="mb-2 fw-bold">New Value</div></Col>
                    </Row>
                    {/* Field rows */}
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Name</Form.Label><Form.Control readOnly value={getCurrent("name")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Name</Form.Label><Form.Control type="text" {...register("name")} placeholder="New Name" /></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Address</Form.Label><Form.Control readOnly value={getCurrent("address")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Address</Form.Label><Form.Control type="text" {...register("address")} placeholder="New Address" /></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Email Address</Form.Label><Form.Control readOnly value={getCurrent("email")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Email Address</Form.Label><Form.Control type="email" {...register("email")} placeholder="New Email" /></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Phone Number</Form.Label><Form.Control readOnly value={getCurrent("phone_number")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Phone Number</Form.Label><Form.Control type="text" {...register("phone")} placeholder="New Phone" /></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Website</Form.Label><Form.Control readOnly value={getCurrent("website")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Website</Form.Label><Form.Control type="text" {...register("website")} placeholder="New Website" /></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Point of Contact name</Form.Label><Form.Control readOnly value={getCurrent("point_of_contact")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Point of Contact name</Form.Label><Form.Control type="text" {...register("manager_name")} placeholder="New Point of Contact" /></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Region</Form.Label><Form.Control readOnly value={getCurrent("region_id")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Region</Form.Label>
                        <Form.Select {...register("region_id")}>
                          <option value="">Select Type</option>
                          {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </Form.Select></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current City</Form.Label><Form.Control readOnly value={getCurrent("city_id")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New City</Form.Label>
                        <Form.Select {...register("city_id")}>
                          <option value="">Select Type</option>
                          {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </Form.Select></Form.Group></Col>
                    </Row>
                    <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Organization</Form.Label><Form.Control readOnly value={getCurrent("organization_id")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Organization</Form.Label>
                        <Form.Select {...register("organization_id")}>
                          <option value="">Select Type</option>
                          {organizations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                        </Form.Select></Form.Group></Col>
                    </Row>
                    {/* <Row>
                      <Col md={6}><Form.Group><Form.Label>Current Status</Form.Label><Form.Control readOnly value={getCurrent("status")} /></Form.Group></Col>
                      <Col md={6}><Form.Group><Form.Label>New Status</Form.Label>
                        <Form.Select {...register("status")}>
                          <option value="">Select Type</option>
                          {statuses.map(s => <option key={s.status_id} value={s.name}>{s.name}</option>)}
                        </Form.Select></Form.Group></Col>
                    </Row> */}
                    <Row>
                      <Col md={12}><Form.Group><Form.Label>Enter comments</Form.Label>
                        <Form.Control as="textarea" rows={2} placeholder="Comments" {...register("comments")} /></Form.Group></Col>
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
                    <h5>Facility Activation Control</h5>
                    <div className="mb-4">
                      <Row>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label className="fw-bold">Current Status</Form.Label>
                            <Form.Control
                              readOnly
                              value={facility?.status_name || (facilityStatus ? 'Active' : 'Inactive')}
                              className={facilityStatus ? 'text-success' : 'text-danger'}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label className="fw-bold">Facility Control</Form.Label>
                            <div className="d-flex align-items-center gap-3">
                              <Form.Check
                                type="switch"
                                id="facility-status-switch"
                                label={facilityStatus ? "Activated" : "Deactivated"}
                                checked={facilityStatus}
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
                      <strong>Note:</strong> Toggling this switch will immediately update the facility status.
                    </div>

                    <div className="mt-3">
                      <h6>Facility Information:</h6>
                      <ul className="list-unstyled">
                        <li><strong>Name:</strong> {facility?.name}</li>
                        <li><strong>Email:</strong> {facility?.email || '-'}</li>
                        <li><strong>Phone:</strong> {facility?.phone_number || '-'}</li>
                        <li><strong>Region:</strong> {facility?.region_name || '-'}</li>
                        <li><strong>City:</strong> {facility?.city_name || '-'}</li>
                        <li><strong>Organization:</strong> {facility?.organization_name || '-'}</li>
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

export default EditFacilityModal;