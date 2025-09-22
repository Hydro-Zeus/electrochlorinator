import React, { useEffect, useState } from "react";
import {
    Modal, ModalHeader, ModalBody,
    Row, Col, Button, Form,
    TabContainer, TabContent, TabPane, Nav, NavItem, Spinner
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import {
    fetchAllRegions,
    fetchAllCities,
    fetchAllOrganizationTypes,
    fetchAllStatusTypes,
    updateOrganization
} from "@/api/adminApi";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { updateEntityStatus } from "@/api/adminApi"; // Add this to existing imports

export interface OrganizationData {
    city_name: string;
    region_name: string;
    id: string;
    name: string;
    address: string | null;
    email: string | null;
    phone_number: string | null;
    website: string | null;
    type_name: string | null;
    region_id: string | null;
    city_id: string | null;
    status_name: string | null;
    comments: string | null;
}

interface EditOrganizationModalProps {
    show: boolean;
    onHide: () => void;
    organization: OrganizationData | null;
    onSuccess: () => void;
}

interface EditPayload {
    name?: string;
    address?: string;
    email?: string;
    phone?: string;
    website?: string;
    type?: string;
    region_id?: string;
    city_id?: string;
    status?: string;
    comments?: string;
}

const EditOrganizationModal: React.FC<EditOrganizationModalProps> = ({
    show,
    onHide,
    organization,
    onSuccess
}) => {
    const [activeTab, setActiveTab] = useState<string>("general");
    const [regions, setRegions] = useState<any[]>([]);
    const [cities, setCities] = useState<any[]>([]);
    const [types, setTypes] = useState<any[]>([]);
    const [statuses, setStatuses] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [statusLoading, setStatusLoading] = useState(false);
    const [organizationStatus, setOrganizationStatus] = useState<boolean>(false);

    // Setup react-hook-form for new values
    const {
        register,
        reset,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm<EditPayload>({
        defaultValues: {
            name: "",
            address: "",
            email: "",
            phone: "",
            website: "",
            type: "",
            region_id: "",
            city_id: "",
            status: "",
            comments: ""
        }
    });

    // Fetch dropdown data when modal opens
    useEffect(() => {
        if (show && organization) {
            (async () => {
                try {
                    const [regionRes, typeRes, statusRes] = await Promise.all([
                        fetchAllRegions(1, 100),
                        fetchAllOrganizationTypes(),
                        fetchAllStatusTypes()
                    ]);
                    setRegions(regionRes.data?.regions || []);
                    setTypes(typeRes.data?.types || []);
                    setStatuses(statusRes.data?.statuses || []);
                } catch { }
            })();
        }
    }, [show, organization]);

    // Fetch cities if region changes (from new value or current org)
    const selectedRegionId = watch("region_id") || organization?.region_id;
    useEffect(() => {
        if (show && selectedRegionId) {
            (async () => {
                try {
                    const res = await fetchAllCities(1, 100, selectedRegionId);
                    setCities(res.data?.cities || []);
                } catch (e) { setCities([]); }
            })();
        } else {
            setCities([]);
        }
    }, [show, selectedRegionId]);

    // Reset form fields on modal open
    useEffect(() => {
        if (show) {
            reset({
                name: "",
                address: "",
                email: "",
                phone: "",
                website: "",
                type: "",
                region_id: "",
                city_id: "",
                status: "",
                comments: ""
            });
        }
    }, [show, organization, reset]);

    // Helper for current value display
    const currentValue = (key: keyof OrganizationData): string => {
        if (!organization) return "";
        if (key === "region_id") {
            return organization.region_name || "";
        }
        if (key === "city_id") {
            return organization.city_name || "";
        }
        if (organization[key] == null) return "";
        return String(organization[key]);
    };

    const buildUpdatePayload = (data: EditPayload): EditPayload => {
        const payload: EditPayload = {};
        Object.entries(data).forEach(([key, value]) => {
            if (value !== '' && value !== undefined && value !== null) {
                payload[key as keyof EditPayload] = value;
            } else {
                if (organization && organization[key as keyof OrganizationData]) {
                    payload[key as keyof EditPayload] = organization[key as keyof OrganizationData] as string;
                }
            }
        });
        return payload;
    };

    const onSubmitForm = async (data: EditPayload) => {
        if (!organization) return;
        const updatePayload = buildUpdatePayload(data);

        if (Object.keys(updatePayload).length === 0) {
            showErrorToast("No changes", "Enter at least one new value.");
            return;
        }
        setLoading(true);
        try {
            await updateOrganization(organization.id, updatePayload);
            showSuccessToast("Updated", "Organization updated successfully");
            onSuccess();
        } catch (e: any) {
            showErrorToast("Update failed", e?.response?.data?.message || "Unexpected error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (organization) {
            setOrganizationStatus(organization.status_name === 'Active');
        }
    }, [organization]);

    const handleStatusToggle = async (newStatus: boolean) => {
        if (!organization) return;

        setStatusLoading(true);
        try {
            const statusValue = newStatus ? 1 : 2;
            await updateEntityStatus(organization.id, "organization", statusValue);

            setOrganizationStatus(newStatus);
            showSuccessToast(
                "Status Updated",
                `Organization ${newStatus ? 'activated' : 'deactivated'} successfully!`
            );
            onSuccess();
        } catch (e: any) {
            showErrorToast(
                "Status Update Failed",
                e?.response?.data?.message || "Failed to update organization status"
            );
        } finally {
            setStatusLoading(false);
        }
    };


    return (
        <Modal show={show} onHide={onHide} size="xl" centered>
            <ModalHeader closeButton>
                <h4 className="modal-title">Edit Organization General Popup</h4>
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
                                        {/* General Tab: Two columns Current & New */}
                                        <Row>
                                            <Col md={6}>
                                                <div className="mb-2 fw-bold">Current Value</div>
                                            </Col>
                                            <Col md={6}>
                                                <div className="mb-2 fw-bold">New Value</div>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Name</Form.Label>
                                                    <Form.Control readOnly value={currentValue("name")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Name</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Enter new name"
                                                        {...register("name")}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Address</Form.Label>
                                                    <Form.Control readOnly value={currentValue("address")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Address</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Enter new address"
                                                        {...register("address")}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Email Address</Form.Label>
                                                    <Form.Control readOnly value={currentValue("email")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Email Address</Form.Label>
                                                    <Form.Control
                                                        type="email"
                                                        placeholder="Enter new email address"
                                                        {...register("email")}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Phone Number</Form.Label>
                                                    <Form.Control readOnly value={currentValue("phone_number")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Phone Number</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Enter new phone number"
                                                        {...register("phone")}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Website</Form.Label>
                                                    <Form.Control readOnly value={currentValue("website")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Website</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Enter new website"
                                                        {...register("website")}
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Type</Form.Label>
                                                    <Form.Control readOnly value={currentValue("type_name")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Type</Form.Label>
                                                    <Form.Select {...register("type")}>
                                                        <option value="">Select Type</option>
                                                        {types.map(type => (
                                                            <option key={type.type_id} value={type.name}>{type.name}</option>
                                                        ))}
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Region</Form.Label>
                                                    <Form.Control readOnly value={currentValue("region_id")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Region</Form.Label>
                                                    <Form.Select {...register("region_id")}>
                                                        <option value="">Select Region</option>
                                                        {regions.map(region => (
                                                            <option key={region.id} value={region.id}>{region.name}</option>
                                                        ))}
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current City</Form.Label>
                                                    <Form.Control readOnly value={currentValue("city_id")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New City</Form.Label>
                                                    <Form.Select {...register("city_id")}>
                                                        <option value="">Select City</option>
                                                        {cities.map(city => (
                                                            <option key={city.id} value={city.id}>{city.name}</option>
                                                        ))}
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        {/* <Row>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Status</Form.Label>
                                                    <Form.Control readOnly value={currentValue("status_name")} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Status</Form.Label>
                                                    <Form.Select {...register("status")}>
                                                        <option value="">Select Status</option>
                                                        {statuses.map(status => (
                                                            <option key={status.status_id} value={status.name}>{status.name}</option>
                                                        ))}
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row> */}
                                        <Row>
                                            <Col md={12}>
                                                <Form.Group>
                                                    <Form.Label>Enter comments</Form.Label>
                                                    <Form.Control
                                                        as="textarea"
                                                        rows={2}
                                                        placeholder="Comments"
                                                        {...register("comments")}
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
                                        <h5>Organization Activation Control</h5>
                                        <div className="mb-4">
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group>
                                                        <Form.Label className="fw-bold">Current Status</Form.Label>
                                                        <Form.Control
                                                            readOnly
                                                            value={organization?.status_name || (organizationStatus ? 'Active' : 'Inactive')}
                                                            className={organizationStatus ? 'text-success' : 'text-danger'}
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group>
                                                        <Form.Label className="fw-bold">Organization Control</Form.Label>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <Form.Check
                                                                type="switch"
                                                                id="organization-status-switch"
                                                                label={organizationStatus ? "Activated" : "Deactivated"}
                                                                checked={organizationStatus}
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
                                            <strong>Note:</strong> Toggling this switch will immediately update the organization status.
                                        </div>

                                        <div className="mt-3">
                                            <h6>Organization Information:</h6>
                                            <ul className="list-unstyled">
                                                <li><strong>Name:</strong> {organization?.name}</li>
                                                <li><strong>Email:</strong> {organization?.email || '-'}</li>
                                                <li><strong>Phone:</strong> {organization?.phone_number || '-'}</li>
                                                <li><strong>Region:</strong> {organization?.region_name || '-'}</li>
                                                <li><strong>City:</strong> {organization?.city_name || '-'}</li>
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

export default EditOrganizationModal;
