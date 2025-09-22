// FacilityHead.tsx
import {
  fetchAllOrganizations,
  fetchOrganizationRegionCity,
  createFacility,
  fetchAllStatusTypes,
  importFacilities, // NEW: Import for bulk facility upload
} from "@/api/adminApi";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import {
  showErrorToast,
  showSuccessToast,
} from "@/helpers/showToast";
import useToggle from "@/hooks/useToggle";
import { useEffect, useState } from "react";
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
  TabPane,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import { FileType, FileUploader } from "./FileUploader"; // Import FileType
import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";
import dayjs from "dayjs";

interface Organization {
  id: string; // Organization ID is UUID (string)
  name: string;
  // ... other properties you might need from organization
  region_id?: string; // Optional, as it might come from direct fetch
  city_id?: string; // Optional, as it might come from direct fetch
}

interface Region {
  id: string; // Region ID is UUID (string)
  name: string;
}

interface City {
  id: string; // City ID is UUID (string)
  name: string;
}

interface StatusType {
  status_id: number;
  name: string;
}

interface CreateFacilityPayload {
  name: string;
  organization_id: string;
  manager_name: string;
  address: string;
  region_id: string;
  city_id: string;
  email: string;
  phone: string;
  website?: string;
  status: string;
  comments?: string; // For single upload
  comment?: string; // For bulk upload
}

const FacilityHead = ({
  onCreated,
  title,
  lastUpdated
}: {
  onCreated: () => void;
  title?: string;
  lastUpdated: string
}) => {
  const { isTrue: showModal, toggle: toggleModal } =
    useToggle();
  const [isLoading, setIsLoading] = useState(false);
  const [organizations, setOrganizations] = useState<
    Organization[]
  >([]);
  const [currentRegion, setCurrentRegion] =
    useState<Region | null>(null);
  const [currentCity, setCurrentCity] =
    useState<City | null>(null);
  const [statusTypes, setStatusTypes] = useState<
    StatusType[]
  >([]);
  const [activeTab, setActiveTab] = useState("single");

  // NEW STATES FOR BULK UPLOAD
  const [bulkFile, setBulkFile] = useState<FileType | null>(null);
  const [bulkComment, setBulkComment] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreateFacilityPayload>({
    defaultValues: {
      name: "",
      organization_id: "",
      address: "",
      region_id: "",
      city_id: "",
      email: "",
      phone: "",
      website: "",
      status: "",
      comments: "", // For single upload
      // No default for 'comment' for bulk, as it's separate
    },
  });

  const watchedOrganizationId = watch("organization_id");

  // Effect to fetch initial data: Organizations and Status Types
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [organizationsRes, statusTypesRes] =
          await Promise.all([
            fetchAllOrganizations(1, 100),
            fetchAllStatusTypes(),
          ]);

        setOrganizations(
          organizationsRes?.data?.organizations || [],
        );
        setStatusTypes(
          statusTypesRes?.data?.statuses || [],
        );
      } catch (err) {
        console.error("Error fetching initial data:", err);
        showErrorToast(
          "Error",
          "Failed to fetch initial data (organizations, status types)",
        );
      }
    };

    if (showModal) {
      fetchData();
      // Reset form and dependent states when modal opens
      reset();
      setCurrentRegion(null);
      setCurrentCity(null);
      setBulkFile(null); // NEW: Reset bulk file
      setBulkComment(''); // NEW: Reset bulk comment
      setActiveTab('single'); // NEW: Default to single tab when modal opens
    }
  }, [showModal, reset]);

  // Effect to fetch region and city when an organization is selected
  useEffect(() => {
    const fetchOrgRegionCity = async () => {
      if (watchedOrganizationId) {
        try {
          const res = await fetchOrganizationRegionCity(
            watchedOrganizationId,
          );
          const { region, city } = res.data;

          if (region) {
            setCurrentRegion(region);
            setValue("region_id", region.id);
          } else {
            setCurrentRegion(null);
            setValue("region_id", "");
          }

          if (city) {
            setCurrentCity(city);
            setValue("city_id", city.id);
          } else {
            setCurrentCity(null);
            setValue("city_id", "");
          }
        } catch (err) {
          console.error(
            "Error fetching organization's region and city:",
            err,
          );
          showErrorToast(
            "Error",
            "Failed to fetch region and city for the selected organization.",
          );
          setCurrentRegion(null);
          setCurrentCity(null);
          setValue("region_id", "");
          setValue("city_id", "");
        }
      } else {
        setCurrentRegion(null);
        setCurrentCity(null);
        setValue("region_id", "");
        setValue("city_id", "");
      }
    };

    fetchOrgRegionCity();
  }, [watchedOrganizationId, setValue]);

  // Handle form submission for creating a new facility (Single)
  const onSubmitSingle = async (data: CreateFacilityPayload) => {
    setIsLoading(true);
    try {
      const res = await createFacility(data);
      showSuccessToast(
        "Facility Created",
        res.data?.message || "Facility added successfully",
      );
      toggleModal();
      reset();
      onCreated();
    } catch (err: any) {
      console.error("Create facility error:", err);
      showErrorToast(
        "Submission Failed",
        err?.response?.data?.message ||
        "An unexpected error occurred.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // NEW: Handler for file upload from FileUploader
  const handleFileUpload = (files: FileType[]) => {
    if (files.length > 0) {
      // Assuming only one file for bulk upload
      setBulkFile(files[0]);
    } else {
      setBulkFile(null);
    }
  };

  // NEW: Handler for bulk facility submission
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

      const res = await importFacilities(formData); // Use the new importFacilities API
      showSuccessToast("Bulk Import Successful", res.data?.message || "Facilities imported successfully!");
      toggleModal();
      setBulkFile(null); // Clear file after successful upload
      setBulkComment(''); // Clear comment
      onCreated();
    } catch (err: any) {
      console.error("Bulk import error:", err);
      showErrorToast("Import Failed", err?.response?.data?.message || "Failed to import facilities. Please check the file format.");
    } finally {
      setIsLoading(false);
    }
  };

  const { userPermissions } = useAuth();

  const canCreateFacility = userPermissions.includes('all') || userPermissions.includes('add_facility')


  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {/* <IconifyIcon
                  icon="tabler:buildings"
                  className="fs-3"
                />{" "} */}
                <Link to='/dashboard'>
                  <IconifyIcon
                    icon="tabler:home"
                    className="fs-3"
                  /></Link>{" "}
                /<h3 className="mb-0 fs-4">Facilities</h3>
              </div>
              {
                canCreateFacility && (
                  <Button
                    variant="primary"
                    className="btn mb-sm-0 mb-2"
                    onClick={toggleModal}>
                    <IconifyIcon
                      icon="tabler:plus"
                      className="fs-20 me-2"
                    />{" "}
                    Add Facility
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
                    icon="tabler:buildings"
                    className="fs-1 facilityIcon p-1"
                  />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Facility</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"} </h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Modal
        show={showModal}
        onHide={toggleModal}
        size="xl">
        <ModalHeader closeButton>
          <h4 className="modal-title">Add Facilities</h4>
        </ModalHeader>
        <ModalBody>
          <div className="text-center mb-4">
            <h3>Add New Facilities</h3>
            <p>Enter details to tag a new Facility</p>
          </div>

          <TabContainer
            activeKey={activeTab}
            onSelect={(k: any) => setActiveTab(k)}>
            <div className="d-flex justify-content-end mb-3">
              <Nav
                variant="pills"
                className="d-flex gap-3 bg-transparent">
                <NavItem>
                  <Nav.Link
                    eventKey="single"
                    className="p-0">
                    <button
                      className={`btn ${activeTab === "single"
                        ? "btn-primary"
                        : "btn-outline-primary"
                        }`}>
                      Single
                    </button>
                  </Nav.Link>
                </NavItem>
                <NavItem>
                  <Nav.Link eventKey="bulk" className="p-0">
                    <button
                      className={`btn ${activeTab === "bulk"
                        ? "btn-primary"
                        : "btn-outline-primary"
                        }`}>
                      Multiple
                    </button>
                  </Nav.Link>
                </NavItem>
              </Nav>
            </div>

            <TabContent className="border-0">
              {/* SINGLE FACILITY TAB */}
              <TabPane eventKey="single">
                <Form
                  className="ps-3 pe-3"
                  onSubmit={handleSubmit(onSubmitSingle)}> {/* Changed to onSubmitSingle */}
                  <Row className="mb-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>
                          Enter Facility Name
                          <span className="text-danger">
                            *
                          </span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter facility name"
                          {...register("name", {
                            required:
                              "Facility name is required",
                          })}
                          className={
                            errors.name
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.name && (
                          <small className="text-danger">
                            {errors.name.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>
                          Choose Organization
                          <span className="text-danger">
                            *
                          </span>
                        </Form.Label>
                        <Form.Select
                          {...register("organization_id", {
                            required:
                              "Organization is required",
                          })}
                          className={
                            errors.organization_id
                              ? "is-invalid rounded"
                              : "rounded"
                          }>
                          <option value="">
                            Select Organization
                          </option>
                          {organizations.map((org) => (
                            <option
                              key={org.id}
                              value={org.id}>
                              {org.name}
                            </option>
                          ))}
                        </Form.Select>
                        {errors.organization_id && (
                          <small className="text-danger">
                            {errors.organization_id.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label>
                          Enter Facility Complete Address
                          <span className="text-danger">
                            *
                          </span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter complete address"
                          {...register("address", {
                            required:
                              "Facility address is required",
                          })}
                          className={
                            errors.address
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.address && (
                          <small className="text-danger">
                            {errors.address.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>Region</Form.Label>
                        <Form.Control
                          type="text"
                          readOnly
                          disabled
                          value={currentRegion?.name || ""}
                          className="rounded"
                        />
                        {errors.region_id && (
                          <small className="text-danger">
                            {errors.region_id.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label>City</Form.Label>
                        <Form.Control
                          type="text"
                          readOnly
                          disabled
                          value={currentCity?.name || ""}
                          className="rounded"
                        />
                        {errors.city_id && (
                          <small className="text-danger">
                            {errors.city_id.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Enter Facility Email Address
                          <span className="text-danger">
                            *
                          </span>
                        </Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="Enter email address"
                          {...register("email", {
                            required: "Email is required",
                            pattern: {
                              value:
                                /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
                              message:
                                "Invalid email address",
                            },
                          })}
                          className={
                            errors.email
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.email && (
                          <small className="text-danger">
                            {errors.email.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Enter Facility Phone Number
                          <span className="text-danger">
                            *
                          </span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter phone number"
                          {...register("phone", {
                            required: "Phone number is required",
                            pattern: {
                              value: /^[6-9]\d{9}$/,
                              message: "Enter a valid 10-digit Indian phone number",
                            },
                          })}
                          className={
                            errors.phone
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.phone && (
                          <small className="text-danger">
                            {errors.phone.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Enter Facility Website
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter website URL"
                          {...register("website")}
                          className={
                            errors.website
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.website && (
                          <small className="text-danger">
                            {errors.website.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Choose Facility Status
                          <span className="text-danger">
                            *
                          </span>
                        </Form.Label>
                        <Form.Select
                          {...register("status", {
                            required:
                              "Facility status is required",
                          })}
                          className={
                            errors.status
                              ? "is-invalid rounded"
                              : "rounded"
                          }>
                          <option value="">
                            Select Status
                          </option>
                          {statusTypes.map((status) => (
                            <option
                              key={status.status_id}
                              value={status.name}>
                              {status.name}
                            </option>
                          ))}
                        </Form.Select>
                        {errors.status && (
                          <small className="text-danger">
                            {errors.status.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Enter Manager Name
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter Manager Name"
                          {...register("manager_name", { required: "Manager Name is required" })}
                          className={
                            errors.manager_name
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.manager_name && (
                          <small className="text-danger">
                            {errors.manager_name.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>
                          Add Comments
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          placeholder="Add comments"
                          {...register("comments")}
                          className={
                            errors.comments
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errors.comments && (
                          <small className="text-danger">
                            {errors.comments.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="text-center mt-4">
                    <Button
                      variant="primary"
                      type="submit"
                      disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Spinner
                            animation="border"
                            size="sm"
                            className="me-2"
                          />
                          Creating...
                        </>
                      ) : (
                        "Add Facility"
                      )}
                    </Button>
                  </div>
                </Form>
              </TabPane>

              {/* BULK FACILITIES TAB */}
              <TabPane eventKey="bulk">
                <Form className="ps-3 pe-3" onSubmit={onSubmitBulk}> {/* NEW: onSubmitBulk */}
                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Upload Excel File for Facilities</Form.Label> {/* Specific label */}
                        <FileUploader
                          icon="ri:upload-cloud-2-line"
                          text="Drop your Excel file here or click to upload."
                          extraText="(Supported formats: .xlsx, .xls)" // Add supported formats
                          onFileUpload={handleFileUpload} // Pass the handler
                          showPreview={true} // Ensure preview is shown
                        />
                        {bulkFile && (
                          <p className="mt-2 text-success">File selected: {bulkFile.name}</p>
                        )}
                        {!bulkFile && (
                          <p className="mt-2 text-danger">Please select an Excel file.</p>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>Add Comment (Optional)</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          placeholder="Write your comment..."
                          className="rounded"
                          value={bulkComment} // NEW: Link to state
                          onChange={(e) => setBulkComment(e.target.value)} // NEW: Update state
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <div className="text-center">
                    <Button
                      type="submit"
                      className="btn-primary"
                      disabled={isLoading || !bulkFile}> {/* NEW: Disable if no file or loading */}
                      {isLoading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Importing...
                        </>
                      ) : (
                        'Register Facilities'
                      )}
                    </Button>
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

export default FacilityHead;