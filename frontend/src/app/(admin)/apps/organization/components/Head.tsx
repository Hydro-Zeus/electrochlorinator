// Head.tsx
import {
  createOrganizations,
  fetchAllRegions,
  fetchAllCities,
  fetchAllOrganizationTypes, // New import
  fetchAllStatusTypes,
  importOrganizations,       // New import
} from '@/api/adminApi';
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
import { FileType, FileUploader } from './FileUploader';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';

interface CreateOrganizationPayload {
  name: string;
  address: string;
  email: string;
  phone: string;
  website?: string;
  type: string;  // Still string as per your form's <option value="">
  status: string; // Still string as per your form's <option value="">
  comments?: string;
  region_id: string;
  city_id: string;
  comment?: string;
}

// Interfaces for fetched lookup data
interface OrganizationType {
  type_id: number;
  name: string;
}

interface StatusType {
  status_id: number;
  name: string;
}


const Head = ({ onCreated, title,lastUpdated }: { onCreated: () => void, title?: string,lastUpdated: string }) => {
  const { isTrue: showModal, toggle: toggleModal } = useToggle();
  const [isLoading, setIsLoading] = useState(false);
  const [regions, setRegions] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [organizationTypes, setOrganizationTypes] = useState<OrganizationType[]>([]); // New state
  const [statusTypes, setStatusTypes] = useState<StatusType[]>([]);         // New state
  const [activeTab, setActiveTab] = useState('single');
  const [noCitiesFound, setNoCitiesFound] = useState(false);

  const [bulkFile, setBulkFile] = useState<FileType | null>(null);
  const [bulkComment, setBulkComment] = useState<string>(''); // State for the bulk comment

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm<CreateOrganizationPayload>({
    defaultValues: { // Corrected: defaultDefaults -> defaultValues
      name: '',
      address: '',
      email: '',
      phone: '',
      website: '',
      type: '',    // Default to empty string for initial selection
      status: '',  // Default to empty string for initial selection
      comments: '',
      region_id: '',
      city_id: '',
    }
  });

  const watchedRegionId = watch('region_id');

  // Effect to fetch ALL regions, organization types, and status types when modal is shown
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [regionsRes, orgTypesRes, statusTypesRes] = await Promise.all([
          fetchAllRegions(1, 100),
          fetchAllOrganizationTypes(),
          fetchAllStatusTypes(),
        ]);
        setRegions(regionsRes?.data?.regions || []);
        setOrganizationTypes(orgTypesRes?.data?.types || []);
        setStatusTypes(statusTypesRes?.data?.statuses || []);
      } catch (err) {
        console.error("Error fetching initial data:", err);
        showErrorToast("Error", "Failed to fetch initial data (regions, types, statuses).");
      }
    };

    if (showModal) {
      fetchData();
      // Reset cities and selections when modal opens or re-opens
      setCities([]);
      setValue('region_id', '');
      setValue('city_id', '');
      setValue('type', '');     // Reset type selection
      setValue('status', '');   // Reset status selection
      setNoCitiesFound(false);
      setBulkFile(null); // Reset bulk file
      setBulkComment(''); // Reset bulk comment
      reset(); // Also reset form for single upload
    }
  }, [showModal, setValue]);

  // Effect to fetch cities based on selected region (existing logic)
  useEffect(() => {
    const fetchCitiesForRegion = async () => {
      setNoCitiesFound(false);

      if (watchedRegionId) {
        try {
          const citiesRes = await fetchAllCities(1, 100, watchedRegionId);
          const fetchedCities = citiesRes?.data?.cities || [];
          setCities(fetchedCities);
          setNoCitiesFound(fetchedCities.length === 0);
        } catch (err) {
          console.error("Error fetching cities:", err);
          showErrorToast("Error", "Failed to fetch cities for the selected region");
          setCities([]);
          setNoCitiesFound(true);
        }
      } else {
        setCities([]);
        setNoCitiesFound(false);
      }
      setValue('city_id', '');
    };

    fetchCitiesForRegion();
  }, [watchedRegionId, setValue]);

  const onSubmit = async (data: CreateOrganizationPayload) => {
    setIsLoading(true);
    try {
      const res = await createOrganizations(data);
      showSuccessToast("Organization Created", res.message || "Organization added successfully");
      toggleModal();
      reset();
      onCreated();
    } catch (err: any) {
      console.error("Create organization error:", err);
      showErrorToast("Submission Failed", err?.response?.data?.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRegionId = e.target.value;
    setValue('region_id', newRegionId);
    setValue('city_id', '');
    setCities([]);
    setNoCitiesFound(false);
  };

  const handleFileUpload = (files: FileType[]) => {
    if (files.length > 0) {
      // Assuming only one file for bulk upload
      setBulkFile(files[0]);
    } else {
      setBulkFile(null);
    }
  };

  const onSubmitBulk = async (event: React.FormEvent) => {
    event.preventDefault(); // Prevent default form submission
    if (!bulkFile) {
      showErrorToast("File Missing", "Please upload an Excel file for bulk import.");
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', bulkFile);
      if (bulkComment) {
        formData.append('comment', bulkComment); // Append comment if available
      }

      const res = await importOrganizations(formData);
      showSuccessToast("Bulk Import Successful", res?.message || "Organizations imported successfully!");
      toggleModal();
      setBulkFile(null); // Clear file after successful upload
      setBulkComment(''); // Clear comment
      onCreated();
    } catch (err: any) {
      console.error("Bulk import error:", err);
      showErrorToast("Import Failed", err?.response?.data?.message || "Failed to import organizations. Please check the file format.");
    } finally {
      setIsLoading(false);
    }
  };

  const { userPermissions } = useAuth();

  const canCreateOrg = userPermissions.includes('all') || userPermissions.includes('add_organization')

  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className='bg-transparent'>
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "} /
                <h3 className='mb-0 fs-4'>Organizations</h3>
              </div>
              {
                canCreateOrg && (
                  <Button variant="primary" className="btn mb-sm-0 mb-2" onClick={toggleModal}>
                    <IconifyIcon icon='tabler:plus' className="fs-20 me-2" /> Add Organization
                  </Button>
                )
              }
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
                    icon="tabler:hierarchy"
                    className="fs-1 p-1 orgIcon"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Organization</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}</h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      {
        canCreateOrg && (
          <Modal show={showModal} onHide={toggleModal} size="xl">
            <ModalHeader closeButton>
              <h4 className="modal-title">Add Organizations</h4>
            </ModalHeader>
            <ModalBody>
              <div className='text-center mb-4'>
                <h3>Add New Organizations</h3>
                <p>Enter details to tag a new Organizations</p>
              </div>

              <TabContainer activeKey={activeTab} onSelect={(k: any) => setActiveTab(k)}>
                <div className="d-flex justify-content-end mb-3">
                  <Nav variant="pills" className="d-flex gap-3 bg-transparent">
                    <NavItem>
                      <Nav.Link
                        eventKey="single"
                        className='p-0'
                      >
                        <button className={`btn ${activeTab === 'single' ? 'btn-primary' : 'btn-outline-primary'}`}>
                          Single
                        </button>
                      </Nav.Link>
                    </NavItem>
                    <NavItem>
                      <Nav.Link
                        eventKey="bulk"
                        className='p-0'
                      >
                        <button
                          className={`btn ${activeTab === 'bulk' ? 'btn-primary' : 'btn-outline-primary'}`}>
                          Multiple
                        </button>
                      </Nav.Link>
                    </NavItem>
                  </Nav>
                </div>

                <TabContent className="border-0">
                  {/* SINGLE ORGANIZATION TAB */}
                  <TabPane eventKey="single">
                    <Form className="ps-3 pe-3" onSubmit={handleSubmit(onSubmit)}>
                      <Row className="mb-3">
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>Enter Organization Name<span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter organization name"
                              {...register("name", { required: "Organization name is required" })}
                              className={errors.name ? 'is-invalid rounded' : 'rounded'}
                            />
                            {errors.name && <small className="text-danger">{errors.name.message}</small>}
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row className="mb-3">
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>Enter Organization Complete Address<span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter complete address"
                              {...register("address", { required: "Organization address is required" })}
                              className={errors.address ? 'is-invalid rounded' : 'rounded'}
                            />
                            {errors.address && <small className="text-danger">{errors.address.message}</small>}
                          </Form.Group>
                        </Col>
                        <Col md={3}>
                          <Form.Group>
                            <Form.Label>Choose Region<span className="text-danger">*</span></Form.Label>
                            <Form.Select
                              {...register("region_id", {
                                required: "Region is required",
                                validate: value => value !== '' || "Region is required"
                              })}
                              className={errors.region_id ? 'is-invalid rounded' : 'rounded'}
                              onChange={handleRegionChange}
                            >
                              <option value="">Select Region</option>
                              {regions.map(region => (
                                <option key={region.id} value={region.id}>{region.name}</option>
                              ))}
                            </Form.Select>
                            {errors.region_id && <small className="text-danger">{errors.region_id.message}</small>}
                          </Form.Group>
                        </Col>
                        <Col md={3}>
                          <Form.Group>
                            <Form.Label>Choose City<span className="text-danger">*</span></Form.Label>
                            <Form.Select
                              {...register("city_id", {
                                required: "City is required",
                                validate: value => value !== '' || "City is required"
                              })}
                              className={errors.city_id ? 'is-invalid rounded' : 'rounded'}
                              disabled={!watchedRegionId || noCitiesFound || cities.length === 0}
                            >
                              <option value="">Select City</option>
                              {cities.length > 0 ? (
                                cities.map(city => (
                                  <option key={city.id} value={city.id}>{city.name}</option>
                                ))
                              ) : (
                                watchedRegionId && <option value="" disabled>No cities available for this region</option>
                              )}
                            </Form.Select>
                            {errors.city_id && <small className="text-danger">{errors.city_id.message}</small>}
                            {watchedRegionId && noCitiesFound && !errors.city_id && (
                              <small className="text-info mt-1 d-block">
                                No cities found for the selected region.
                              </small>
                            )}
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row className="mb-3">
                        <Col md={3}>
                          <Form.Group>
                            <Form.Label>Enter Organization Email Address<span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="email"
                              placeholder="Enter email address"
                              {...register("email", {
                                required: "Email is required",
                                pattern: {
                                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
                                  message: "Invalid email address"
                                }
                              })}
                              className={errors.email ? 'is-invalid rounded' : 'rounded'}
                            />
                            {errors.email && <small className="text-danger">{errors.email.message}</small>}
                          </Form.Group>
                        </Col>
                        <Col md={3}>
                          <Form.Group>
                            <Form.Label>Enter Organization Phone Number<span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter phone number"
                              {...register("phone", {
                                required: "Phone number is required", pattern: {
                                  value: /^[6-9]\d{9}$/,
                                  message: "Enter a valid 10-digit Indian phone number",
                                },
                              })}
                              className={errors.phone ? 'is-invalid rounded' : 'rounded'}
                            />
                            {errors.phone && <small className="text-danger">{errors.phone.message}</small>}
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>Enter Organization Website</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter website URL"
                              {...register("website")}
                              className={errors.website ? 'is-invalid rounded' : 'rounded'}
                            />
                            {errors.website && <small className="text-danger">{errors.website.message}</small>}
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row className="mb-3">
                        <Col md={3}>
                          <Form.Group>
                            <Form.Label>Choose Organization Type<span className="text-danger">*</span></Form.Label>
                            <Form.Select
                              {...register("type", { required: "Organization type is required" })}
                              className={errors.type ? 'is-invalid rounded' : 'rounded'}
                            >
                              <option value="">Select Type</option>
                              {organizationTypes.map(type => (
                                <option key={type.type_id} value={type.name}>{type.name}</option>
                              ))}
                            </Form.Select>
                            {errors.type && <small className="text-danger">{errors.type.message}</small>}
                          </Form.Group>
                        </Col>
                        <Col md={3}>
                          <Form.Group>
                            <Form.Label>Choose Organization Status<span className="text-danger">*</span></Form.Label>
                            <Form.Select
                              {...register("status", { required: "Organization status is required" })}
                              className={errors.status ? 'is-invalid rounded' : 'rounded'}
                            >
                              <option value="">Select Status</option>
                              {statusTypes.map(status => (
                                <option key={status.status_id} value={status.name}>{status.name}</option>
                              ))}
                            </Form.Select>
                            {errors.status && <small className="text-danger">{errors.status.message}</small>}
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row className="mb-3">
                        <Col md={9}>
                          <Form.Group>
                            <Form.Label>Add Comments</Form.Label>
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
                            'Add Organization'
                          )}
                        </Button>
                      </div>
                    </Form>
                  </TabPane>

                  {/* BULK ORGANIZATIONS TAB */}
                  <TabPane eventKey="bulk">
                    <Form className="ps-3 pe-3" onSubmit={onSubmitBulk}>
                      <Row className="mb-3">
                        <Col md={12}>
                          <Form.Group>
                            <Form.Label>Upload File</Form.Label>
                            <FileUploader
                              icon="ri:upload-cloud-2-line"
                              text="Drop files here or click to upload."
                              extraText="(Drag and Drop to upload organization file or Import file from your computer)"
                              onFileUpload={handleFileUpload} // Pass the handler
                              showPreview={true} // Ensure preview is shown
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
                        <Button type='submit' className='btn-primary'>Register Organizations</Button>
                      </div>
                    </Form>
                  </TabPane>
                </TabContent>
              </TabContainer>
            </ModalBody>
          </Modal>
        )
      }
    </>
  );
};

export default Head;