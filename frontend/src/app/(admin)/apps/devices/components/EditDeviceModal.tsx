import React, { useEffect, useState } from "react";
import {
    Modal, ModalHeader, ModalBody, Row, Col, Button,
    Form, TabContainer, TabContent, TabPane, Nav, NavItem, Spinner
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import {
    fetchAllOrganizations,
    fetchAllFacilities,
    fetchAllRegions,
    fetchAllCities,
    updateDevice
} from "@/api/adminApi";
import { showErrorToast, showSuccessToast } from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { updateEntityStatus } from "@/api/adminApi";

interface EditDeviceModalProps {
    show: boolean;
    onHide: () => void;
    device: any;
    onSuccess: () => void;
}

interface EditPayload {
    hardware_id?: string;
    organizationId?: string;
    facilityId?: string;
    regionId?: string;
    cityId?: string;
    category_id?: string;
    subcategory_id?: string;
    variant_id?: string;
    longitude?: string;
    latitude?: string;
    comments?: string;
}

const EditDeviceModal: React.FC<EditDeviceModalProps> = ({
    show,
    onHide,
    device,
    onSuccess
}) => {
    const [activeTab, setActiveTab] = useState<string>("general");
    // Dropdowns
    const [organizations, setOrganizations] = useState<any[]>([]);
    const [facilities, setFacilities] = useState<any[]>([]);
    const [regions, setRegions] = useState<any[]>([]);
    const [cities, setCities] = useState<any[]>([]);
    const [statusLoading, setStatusLoading] = useState(false);
    const [deviceStatus, setDeviceStatus] = useState<boolean>(false);

    const [loading, setLoading] = useState(false);

    const { register, reset, handleSubmit, watch, formState: { errors } } = useForm<EditPayload>({
        defaultValues: {
            hardware_id: "",
            organizationId: "",
            facilityId: "",
            regionId: "",
            cityId: "",
            category_id: "",
            subcategory_id: "",
            variant_id: "",
            longitude: "",
            latitude: "",
            comments: ""
        }
    });

    // Fetch dropdown data when modal opens
    useEffect(() => {
        if (!show || !device) return;
        (async () => {
            try {
                const [orgRes, facRes, regRes, cityRes] = await Promise.all([
                    fetchAllOrganizations(1, 100),
                    fetchAllFacilities(1, 100, ""),
                    fetchAllRegions(1, 100),
                    fetchAllCities(1, 100, device.region_id)
                ]);
                setOrganizations(orgRes.data?.organizations || []);
                setFacilities(facRes.data?.facilities || []);
                setRegions(regRes.data?.regions || []);
                setCities(cityRes.data?.cities || []);
                // add category, subcategory, variant dropdowns as needed
            } catch { }
        })();
    }, [show, device]);

    // Fetch cities when region changes
    const selectedRegionId = watch("regionId") || device?.region_id;
    useEffect(() => {
        if (!show || !selectedRegionId) { setCities([]); return; }
        (async () => {
            try {
                const res = await fetchAllCities(1, 100, selectedRegionId);
                setCities(res.data?.cities || []);
            } catch { setCities([]); }
        })();
    }, [show, selectedRegionId]);

    // Reset fields on open
    useEffect(() => {
        if (show) {
            reset({
                hardware_id: "",
                organizationId: "",
                facilityId: "",
                regionId: "",
                cityId: "",
                category_id: "",
                subcategory_id: "",
                variant_id: "",
                longitude: "",
                latitude: "",
                comments: ""
            });
        }
    }, [show, device, reset]);

    // Helper for displaying current device values
    const getCurrent = (key: string): string => {
        if (!device) return "";
        if (key === "organization_id")
            return organizations.find(o => o.id === device.organization_id)?.name || device.organization_name || "";
        if (key === "facility_id")
            return facilities.find(f => f.id === device.facility_id)?.name || device.facility_name || "";
        if (key === "region_id")
            return regions.find(r => r.id === device.region_id)?.name || device.region_name || "";
        if (key === "city_id")
            return cities.find(c => c.id === device.city_id)?.name || device.city_name || "";
        return device[key] || "";
    };

    // Send only changed fields
    const buildUpdatePayload = (data: EditPayload) => {
        const payload: EditPayload = {};
        Object.entries(data).forEach(([k, v]) => {
            if (v && v !== "") payload[k as keyof EditPayload] = v;
        });
        return payload;
    };

    const onSubmitForm = async (data: EditPayload) => {
        if (!device) return;
        const updatePayload = buildUpdatePayload(data);
        if (Object.keys(updatePayload).length === 0) {
            showErrorToast("No changes", "Please enter at least one new value.");
            return;
        }
        setLoading(true);
        try {
            await updateDevice(device.device_id, updatePayload);
            showSuccessToast("Updated", "Device updated successfully!");
            onSuccess();
        } catch (e: any) {
            showErrorToast("Update failed", e?.response?.data?.message || "Unexpected error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (device) {
            setDeviceStatus(device.status_id === 1 || device.status_name === 'Active');
        }
    }, [device]);

    const handleStatusToggle = async (newStatus: boolean) => {
        if (!device) return;

        setStatusLoading(true);
        try {
            const statusValue = newStatus ? 1 : 2;
            await updateEntityStatus(device.device_id, "device", statusValue);

            setDeviceStatus(newStatus);
            showSuccessToast(
                "Status Updated",
                `Device ${newStatus ? 'activated' : 'deactivated'} successfully!`
            );
            onSuccess();
        } catch (e: any) {
            showErrorToast(
                "Status Update Failed",
                e?.response?.data?.message || "Failed to update device status"
            );
        } finally {
            setStatusLoading(false);
        }
    };


    return (
        <Modal show={show} onHide={onHide} size="xl" centered>
            <ModalHeader closeButton>
                <h4 className="modal-title">Edit Device General Popup</h4>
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
                                        <Row>
                                            <Col md={6}><Form.Group><Form.Label>Current Device ID</Form.Label><Form.Control readOnly value={getCurrent("hardware_id")} /></Form.Group></Col>
                                            <Col md={6}><Form.Group><Form.Label>New Device ID</Form.Label>
                                                <Form.Control type="text" {...register("hardware_id")} placeholder="New Device ID" /></Form.Group></Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}><Form.Group><Form.Label>Current Organization</Form.Label><Form.Control readOnly value={getCurrent("organization_id")} /></Form.Group></Col>
                                            <Col md={6}><Form.Group><Form.Label>New Organization</Form.Label>
                                                <Form.Select {...register("organizationId")}>
                                                    <option value="">Select Organization</option>
                                                    {organizations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                                                </Form.Select></Form.Group></Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}><Form.Group><Form.Label>Current Facility</Form.Label><Form.Control readOnly value={getCurrent("facility_id")} /></Form.Group></Col>
                                            <Col md={6}><Form.Group><Form.Label>New Facility</Form.Label>
                                                <Form.Select {...register("facilityId")}>
                                                    <option value="">Select Facility</option>
                                                    {facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                                </Form.Select></Form.Group></Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}><Form.Group><Form.Label>Current Region</Form.Label><Form.Control readOnly value={getCurrent("region_id")} /></Form.Group></Col>
                                            <Col md={6}><Form.Group><Form.Label>New Region</Form.Label>
                                                <Form.Select {...register("regionId")}>
                                                    <option value="">Select Region</option>
                                                    {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                                </Form.Select></Form.Group></Col>
                                        </Row>
                                        <Row>
                                            <Col md={6}><Form.Group><Form.Label>Current City</Form.Label><Form.Control readOnly value={getCurrent("city_id")} /></Form.Group></Col>
                                            <Col md={6}><Form.Group><Form.Label>New City</Form.Label>
                                                <Form.Select {...register("cityId")}>
                                                    <option value="">Select City</option>
                                                    {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                                </Form.Select></Form.Group></Col>
                                        </Row>
                                        {/* Add category, subcategory, variant, longitude/latitude etc. fields accordingly */}
                                        <Row>
                                            <Col md={6}><Form.Group><Form.Label>Current Comments</Form.Label><Form.Control readOnly value={getCurrent("comments")} /></Form.Group></Col>
                                            <Col md={6}><Form.Group><Form.Label>New Comments</Form.Label>
                                                <Form.Control as="textarea" rows={2} {...register("comments")} placeholder="Comments" /></Form.Group></Col>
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
                                        <h5>Device Activation Control</h5>
                                        <div className="mb-4">
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group>
                                                        <Form.Label className="fw-bold">Current Status</Form.Label>
                                                        <Form.Control
                                                            readOnly
                                                            value={device?.status_name || (deviceStatus ? 'Active' : 'Inactive')}
                                                            className={deviceStatus ? 'text-success' : 'text-danger'}
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group>
                                                        <Form.Label className="fw-bold">Device Control</Form.Label>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <Form.Check
                                                                type="switch"
                                                                id="device-status-switch"
                                                                label={deviceStatus ? "Activated" : "Deactivated"}
                                                                checked={deviceStatus}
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
                                            <strong>Note:</strong> Toggling this switch will immediately update the device status.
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

export default EditDeviceModal;