import React, { useEffect, useState } from 'react';
import {
    Modal,
    ModalHeader,
    ModalBody,
    TabContainer,
    Nav,
    NavItem,
    TabContent,
    TabPane,
    Row,
    Col,
    Form,
    Button,
    Spinner
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { fetchAllRegions, fetchAllOrganizations, fetchAllStatusTypes, fetchAllFacilities, fetchAllDevices, fetchAllCities, updateCity } from '@/api/adminApi';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { showSuccessToast, showErrorToast } from '@/helpers/showToast';
import { updateEntityStatus } from "@/api/adminApi";

const EditCityModal = ({ show, onHide, city, onSuccess }) => {
    const [activeTab, setActiveTab] = useState('general');
    const [regions, setRegions] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [facilities, setFacilities] = useState([]);
    const [devices, setDevices] = useState([]);
    const [cities, setCities] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [statusLoading, setStatusLoading] = useState(false);
    const [cityStatus, setCityStatus] = useState<boolean>(false);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues: {
            name: '',
            region_id: '',
            organization_id: '',
            facility_id: '',
            device_id: '',
            status: '',
            comment: '',
        }
    });

    useEffect(() => {
        if (!show) return;

        (async () => {
            try {
                const [regionRes, orgRes, facRes, devRes, statusRes] = await Promise.all([
                    fetchAllRegions(1, 100),
                    fetchAllOrganizations(1, 100),
                    fetchAllFacilities(1, 100),
                    fetchAllDevices(1, 100),
                    fetchAllStatusTypes()
                ]);
                setRegions(regionRes.data?.regions || []);
                setOrganizations(orgRes.data?.organizations || []);
                setFacilities(facRes.data?.facilities || []);
                setDevices(devRes.data?.devices || []);
                setStatuses(statusRes.data?.statuses || []);
            } catch {
                // Fail silently or show toast if desired
            }
        })();
    }, [show]);

    const watchedRegionId = watch('region_id') || city?.region_id;

    useEffect(() => {
        if (!show) return;
        const fetchCities = async () => {
            if (watchedRegionId) {
                try {
                    const res = await fetchAllCities(1, 100, watchedRegionId);
                    setCities(res.data?.cities || []);
                } catch {
                    setCities([]);
                }
            } else {
                setCities([]);
            }
        };
        fetchCities();
    }, [watchedRegionId, show]);

    useEffect(() => {
        if (show && city) {
            reset({
                name: '',            // <-- new value fields ko explicitly empty karo
                region_id: '',       // 
                organization_id: '',
                facility_id: '',
                device_id: '',
                status: '',
                comment: '',
            });
            setActiveTab("general");
        }
    }, [city, reset, show]);


    const buildUpdatePayload = (formData) => {
        const payload = {};
        for (const key in formData) {
            if (formData.hasOwnProperty(key)) {
                const value = formData[key];
                if (value !== '' && value !== undefined && value !== null) {
                    payload[key] = value;
                } else {
                    // Use old city value if new field is empty
                    // For example 'name' key in form corresponds to 'name' in city object
                    const originalValue = city ? city[key] : undefined;
                    if (originalValue !== undefined && originalValue !== '') {
                        payload[key] = originalValue;
                    }
                }
            }
        }
        return payload;
    };


    const onSubmit = async (data) => {
        if (!city) return;
        const payload = buildUpdatePayload(data);
        if (Object.keys(payload).length === 0) {
            showErrorToast('No changes made', 'Please update at least one field.');
            return;
        }
        setLoading(true);
        try {
            await updateCity(city.id, payload);
            showSuccessToast('Updated successfully', 'City updated.');
            onSuccess();
        } catch (err) {
            showErrorToast('Error', err?.response?.data?.message || 'Failed to update city.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (city) {
            setCityStatus(city.status_name === 'Active' || city.status_id === 1);
        }
    }, [city]);

    const handleStatusToggle = async (newStatus: boolean) => {
        if (!city) return;

        setStatusLoading(true);
        try {
            const statusValue = newStatus ? 1 : 2;
            await updateEntityStatus(city.id, "city", statusValue);

            setCityStatus(newStatus);
            showSuccessToast(
                "Status Updated",
                `City ${newStatus ? 'activated' : 'deactivated'} successfully!`
            );
            onSuccess();
        } catch (e: any) {
            showErrorToast(
                "Status Update Failed",
                e?.response?.data?.message || "Failed to update city status"
            );
        } finally {
            setStatusLoading(false);
        }
    };



    return (
        <Modal show={show} onHide={onHide} size="xl" centered>
            <ModalHeader closeButton>
                <h4 className="modal-title">Edit City Popup</h4>
            </ModalHeader>
            <ModalBody>
                <TabContainer activeKey={activeTab} onSelect={k => setActiveTab(k)}>
                    <Row>
                        <Col sm={3}>
                            <Nav variant="pills" className="flex-column">
                                <NavItem>
                                    <Nav.Link eventKey="general">
                                        <IconifyIcon icon="tabler:settings" /> General
                                    </Nav.Link>
                                </NavItem>
                                <NavItem>
                                    <Nav.Link eventKey="activation">
                                        <IconifyIcon icon="tabler:bolt" /> Activation Control
                                    </Nav.Link>
                                </NavItem>
                            </Nav>
                        </Col>
                        <Col sm={9}>
                            <TabContent>
                                <TabPane eventKey="general">
                                    <Form onSubmit={handleSubmit(onSubmit)}>
                                        <Row>
                                            {/* Current and New columns header */}
                                            <Col md={6}><strong>Current Value</strong></Col>
                                            <Col md={6}><strong>New Value</strong></Col>
                                        </Row>

                                        {/* Name */}
                                        <Row className="mb-3">
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Name</Form.Label>
                                                    <Form.Control readOnly value={city?.name || ''} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Name</Form.Label>
                                                    <Form.Control
                                                        {...register('name')}
                                                        placeholder="Enter new city name"
                                                        isInvalid={!!errors.name}
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.name?.message}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        {/* Region */}
                                        <Row className="mb-3">
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>Current Region</Form.Label>
                                                    <Form.Control readOnly value={city?.region_name || ''} />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group>
                                                    <Form.Label>New Region</Form.Label>
                                                    <Form.Select {...register('region_id')}>
                                                        <option value="">Select Region</option>
                                                        {regions.map(r => (
                                                            <option key={r.id} value={r.id}>{r.name}</option>
                                                        ))}
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        {/* Comments */}
                                        <Row className="mb-3">
                                            <Col md={12}>
                                                <Form.Group>
                                                    <Form.Label>Comments</Form.Label>
                                                    <Form.Control as="textarea" {...register('comment')} placeholder="Enter comments" rows={2} />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Button variant="primary" type="submit" disabled={loading}>
                                            {loading && <Spinner animation="border" size="sm" className="me-2" />}
                                            Save changes
                                        </Button>
                                    </Form>
                                </TabPane>

                                <TabPane eventKey="activation">
                                    <div>
                                        <h5>City Activation Control</h5>
                                        <div className="mb-4">
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group>
                                                        <Form.Label className="fw-bold">Current Status</Form.Label>
                                                        <Form.Control
                                                            readOnly
                                                            value={city?.status_name || (cityStatus ? 'Active' : 'Inactive')}
                                                            className={cityStatus ? 'text-success' : 'text-danger'}
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group>
                                                        <Form.Label className="fw-bold">City Control</Form.Label>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <Form.Check
                                                                type="switch"
                                                                id="city-status-switch"
                                                                label={cityStatus ? "Activated" : "Deactivated"}
                                                                checked={cityStatus}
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
                                            <strong>Note:</strong> Toggling this switch will immediately update the city status.
                                        </div>

                                        <div className="mt-3">
                                            <h6>City Information:</h6>
                                            <ul className="list-unstyled">
                                                <li><strong>Name:</strong> {city?.name}</li>
                                                <li><strong>Region:</strong> {city?.region_name || '-'}</li>
                                                <li><strong>Comments:</strong> {city?.comment || '-'}</li>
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

export default EditCityModal;
