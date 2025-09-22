import {
  getDeviceFormData,
  createDevice,
  createDeviceId,
  createBulkDeviceIds,
  getOrganizationRegionCity, // New import
  getFacilitiesByCity, // New import
  getSubcategoriesByCategory, // New import
  getVariantsBySubcategory, // New import
  getDeviceModes, // NEW
  getDeviceProtocols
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
import { useForm as useFormAdd } from "react-hook-form";
import { useForm as useFormRegister } from "react-hook-form";
import { useForm as useFormBulkRegister } from "react-hook-form";
import {
  BulkUploadCommentsPayload,
  CreateDeviceIdPayload,
  CreateDevicePayload,
  BackendBulkReport,
} from "@/types/api-types";
import { FileUploader } from "./FileUploader"; // Ensure this path is correct
import { Link } from "react-router-dom";
import dayjs from "dayjs";

interface DeviceFormData {
  regions: any[];
  facilities: any[];
  cities: any[];
  categories: any[];
  subcategories: any[];
  organizations: any[];
  variants: any[];
  devices: any[]; // Untagged device IDs
  modes: any[]; // NEW
  protocols: any[]; // NEW
}

const Head = ({
  onCreated,
  title,
  lastUpdated
}: {
  onCreated: () => void;
  title?: string;
  lastUpdated: string
}) => {
  const { isTrue: showModal, toggle: toggleModal } =
    useToggle(); // Add Device Modal
  const {
    isTrue: showRegisterModal,
    toggle: toggleRegisterModal,
  } = useToggle(); // Register Device Modal

  const [isLoading, setIsLoading] = useState(false); // For single add/register
  const [isBulkRegisterLoading, setIsBulkRegisterLoading] =
    useState(false); // For bulk register

  const [formData, setFormData] = useState<DeviceFormData>({
    regions: [],
    facilities: [],
    cities: [],
    categories: [],
    subcategories: [],
    organizations: [],
    variants: [],
    devices: [],
    modes: [],
    protocols: []
  });

  // Dynamic dropdown states for "Add Device" modal
  const [filteredSubcategories, setFilteredSubcategories] =
    useState([]);
  const [filteredVariants, setFilteredVariants] = useState(
    [],
  );
  const [orgCityAndRegion, setOrgCityAndRegion] = useState<{
    region: any;
    city: any;
  } | null>(null);
  const [
    facilitiesForAddDevice,
    setFacilitiesForAddDevice,
  ] = useState([]);

  // Dynamic dropdown states for "Register Device" modal
  const [
    facilitiesForRegisterDevice,
    setFacilitiesForRegisterDevice,
  ] = useState([]);

  const [activeTab, setActiveTab] = useState("single"); // For "Add Device" modal
  const [activeRegisterTab, setActiveRegisterTab] =
    useState("single"); // For "Register Device" modal
  const [registerExcelFile, setRegisterExcelFile] =
    useState<File | null>(null);

  // Form for Adding (Tagging) Devices
  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    formState: { errors: errorsAdd },
    reset: resetAdd,
    watch: watchAdd,
    setValue: setValueAdd,
    clearErrors: clearErrorsAdd,
  } = useFormAdd<CreateDevicePayload>();

  // Watch for changes in Category, Subcategory, Organization in "Add Device" form
  const watchAddCategoryId = watchAdd("categoryId");
  const watchAddSubcategoryId = watchAdd("subcategoryId");
  const watchAddOrganizationId = watchAdd("organizationId");
  const watchAddCityId = watchAdd("cityId"); // Also watch cityId for facilities

  // Form for Registering Device IDs (single)
  const {
    register: registerRegister,
    handleSubmit: handleSubmitRegister,
    formState: { errors: errorsRegister },
    reset: resetRegister,
    watch: watchRegister,
    setValue: setValueRegister,
    clearErrors: clearErrorsRegister,
  } = useFormRegister<CreateDeviceIdPayload>();

  // Watch for changes in City in "Register Device" form
  const watchRegisterCityId = watchRegister("city_id");

  // Form for Bulk Registering Device IDs
  const {
    register: registerBulkRegister,
    handleSubmit: handleSubmitBulkRegister,
    formState: { errors: errorsBulkRegister },
    reset: resetBulkRegister,
  } = useFormBulkRegister<BulkUploadCommentsPayload>();

  // Effect to fetch all base form data when either modal opens
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deviceFormDataRes, modesRes, protocolsRes] = await Promise.all([
          getDeviceFormData(),
          getDeviceModes(), // NEW
          getDeviceProtocols(), // NEW
        ]);

        const deviceFormData = deviceFormDataRes?.data || {};
        const modesData = modesRes?.data || []; // NEW
        const protocolsData = protocolsRes?.data || []; // NEW

        setFormData({
          organizations: deviceFormData.organizations || [],
          facilities: deviceFormData.facilities || [],
          regions: deviceFormData.regions || [],
          cities: deviceFormData.cities || [],
          categories: deviceFormData.categories || [],
          subcategories: deviceFormData.subcategories || [],
          variants: deviceFormData.variants || [],
          devices: deviceFormData.devices || [],
          modes: modesData, // NEW
          protocols: protocolsData, // NEW
        });

      } catch (err) {
        showErrorToast(
          "Error",
          "Failed to fetch device form data",
        );
      }
    };

    if (showModal || showRegisterModal) {
      fetchData();
    } else {
      // Reset all form states and filters when modals close
      resetAdd();
      resetRegister();
      resetBulkRegister();
      setActiveTab("single");
      setActiveRegisterTab("single");
      setOrgCityAndRegion(null);
      setFilteredSubcategories([]);
      setFilteredVariants([]);
      setFacilitiesForAddDevice([]);
      setFacilitiesForRegisterDevice([]);
      setRegisterExcelFile(null);
    }
  }, [
    showModal,
    showRegisterModal,
    resetAdd,
    resetRegister,
    resetBulkRegister,
  ]);

  // Effect for Add Device Modal: Filter Subcategories based on Category selection
  useEffect(() => {
    const fetchFilteredSubcategories = async () => {
      if (watchAddCategoryId) {
        try {
          const res = await getSubcategoriesByCategory(
            watchAddCategoryId,
          );
          setFilteredSubcategories(
            res.data.subcategories || [],
          );
          setValueAdd("subcategoryId", ""); // Reset subcategory when category changes
          setValueAdd("variantId", ""); // Reset variant
        } catch (err) {
          console.error(
            "Failed to fetch subcategories:",
            err,
          );
          setFilteredSubcategories([]);
        }
      } else {
        setFilteredSubcategories([]);
        setValueAdd("subcategoryId", "");
        setValueAdd("variantId", "");
      }
    };
    fetchFilteredSubcategories();
  }, [watchAddCategoryId, setValueAdd]);

  // Effect for Add Device Modal: Filter Variants based on Subcategory selection
  useEffect(() => {
    const fetchFilteredVariants = async () => {
      if (watchAddSubcategoryId) {
        try {
          const res = await getVariantsBySubcategory(
            watchAddSubcategoryId,
          );
          setFilteredVariants(res.data.variants || []);
          setValueAdd("variantId", ""); // Reset variant when subcategory changes
        } catch (err) {
          console.error("Failed to fetch variants:", err);
          setFilteredVariants([]);
        }
      } else {
        setFilteredVariants([]);
        setValueAdd("variantId", "");
      }
    };
    fetchFilteredVariants();
  }, [watchAddSubcategoryId, setValueAdd]);

  // Effect for Add Device Modal: Fetch Organization's Region and City, and filter facilities by that city
  useEffect(() => {
    const fetchOrgDetailsAndFacilities = async () => {
      if (watchAddOrganizationId) {
        try {
          const orgRes = await getOrganizationRegionCity(
            watchAddOrganizationId,
          );
          setOrgCityAndRegion(orgRes.data);
          setValueAdd("regionId", orgRes.data.region.id);
          setValueAdd("cityId", orgRes.data.city.id);
          clearErrorsAdd("regionId"); // Clear validation errors if auto-filled
          clearErrorsAdd("cityId"); // Clear validation errors if auto-filled

          // Now fetch facilities based on the organization's city
          if (orgRes.data.city.id) {
            const facilityRes = await getFacilitiesByCity(
              orgRes.data.city.id,
            );
            setFacilitiesForAddDevice(
              facilityRes.data.facilities || [],
            );
            setValueAdd("facilityId", ""); // Reset facility when organization changes
          } else {
            setFacilitiesForAddDevice([]);
            setValueAdd("facilityId", "");
          }
        } catch (err) {
          console.error(
            "Failed to fetch organization details or facilities:",
            err,
          );
          setOrgCityAndRegion(null);
          setValueAdd("regionId", "");
          setValueAdd("cityId", "");
          setFacilitiesForAddDevice([]);
          setValueAdd("facilityId", "");
          showErrorToast(
            "Error",
            "Failed to fetch organization's region/city/facilities.",
          );
        }
      } else {
        setOrgCityAndRegion(null);
        setValueAdd("regionId", "");
        setValueAdd("cityId", "");
        setFacilitiesForAddDevice([]);
        setValueAdd("facilityId", "");
      }
    };
    fetchOrgDetailsAndFacilities();
  }, [watchAddOrganizationId, setValueAdd, clearErrorsAdd]);

  // Effect for Register Device Modal: Filter Facilities based on selected City
  useEffect(() => {
    const fetchFacilitiesForRegister = async () => {
      if (watchRegisterCityId) {
        try {
          const res = await getFacilitiesByCity(
            watchRegisterCityId,
          );
          setFacilitiesForRegisterDevice(
            res.data.facilities || [],
          );
          setValueRegister("facility_id", ""); // Reset facility when city changes
        } catch (err) {
          console.error(
            "Failed to fetch facilities for register device:",
            err,
          );
          setFacilitiesForRegisterDevice([]);
        }
      } else {
        setFacilitiesForRegisterDevice([]);
        setValueRegister("facility_id", "");
      }
    };
    fetchFacilitiesForRegister();
  }, [watchRegisterCityId, setValueRegister]);

  // Handler for adding (tagging) a single device
  const onSubmit = async (data: CreateDevicePayload) => {
    setIsLoading(true);
    try {
      const res = await createDevice(data);
      showSuccessToast(
        "Device Tagged",
        res.message || "Device tagged successfully",
      );
      toggleModal();
      resetAdd();
      onCreated(); // Trigger refresh of device list
    } catch (err: any) {
      showErrorToast(
        "Submission Failed",
        err?.response?.data?.message ||
        "Failed to tag device",
      );
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    setValueRegister('mode', formData?.modes[2]?.mode_id)
  }, [formData])
  // Handler for registering a single device ID
  const onRegisterSubmit = async (
    data: CreateDeviceIdPayload,
  ) => {

    const payload = {
      ...data,
      facility_id: 'hydroscope',
      organization_id: 'hydroscope',
      status: 'inactive'
    }

    setIsLoading(true);
    try {
      const res = await createDeviceId(data);
      showSuccessToast(
        "Device Registered",
        res.message || "Device ID registered successfully",
      );
      toggleRegisterModal();
      resetRegister();
      onCreated(); // Trigger refresh of device list
    } catch (err: any) {
      showErrorToast(
        "Submission Failed",
        err?.response?.data?.message ||
        "Failed to register device ID",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterFileUpload = (files: File[]) => {
    if (files && files.length > 0) {
      setRegisterExcelFile(files[0]);
    } else {
      setRegisterExcelFile(null);
    }
  };

  // Function to remove the selected file
  const removeRegisterExcelFile = () => {
    setRegisterExcelFile(null);
  };

  const onBulkRegisterSubmit = async (
    data: BulkUploadCommentsPayload,
  ) => {
    if (!registerExcelFile) {
      showErrorToast(
        "No File Selected",
        "Please select an Excel file to upload.",
      );
      return;
    }

    setIsBulkRegisterLoading(true);

    const formDataToSend = new FormData();
    formDataToSend.append("file", registerExcelFile);
    if (data.comments) {
      formDataToSend.append("comments", data.comments);
    }

    try {
      const res = await createBulkDeviceIds(formDataToSend);
      const backendReport: BackendBulkReport = res.data;

      showSuccessToast(
        "Bulk Devices Registered",
        backendReport.overallMessage ||
        "Devices registered successfully from Excel.",
      );

      // --- Automatic CSV Download Logic ---
      if (backendReport.errorFileBase64) {
        try {
          const csvString = atob(
            backendReport.errorFileBase64,
          ); // Decode base64 string
          const blob = new Blob([csvString], {
            type: "text/csv",
          });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "bulk_upload_errors.csv"; // Filename
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(url);
          showSuccessToast(
            "CSV Downloaded",
            "Error/skipped devices CSV downloaded automatically.",
          );
        } catch (downloadErr: any) {
          console.error(
            "Error during automatic CSV download:",
            downloadErr,
          );
          showErrorToast(
            "CSV Download Failed",
            "Failed to automatically download error CSV.",
          );
        }
      }

      toggleRegisterModal();
      resetBulkRegister();
      setRegisterExcelFile(null);
      onCreated();
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message ||
        "Failed to register devices from Excel.";
      showErrorToast("Bulk Register Failed", apiMessage);

      // If the API response contains errorFileBase64 even on outer failure
      const backendReport: BackendBulkReport =
        err?.response?.data?.data; // Check if data property exists
      if (backendReport && backendReport.errorFileBase64) {
        try {
          const csvString = atob(
            backendReport.errorFileBase64,
          );
          const blob = new Blob([csvString], {
            type: "text/csv",
          });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "bulk_upload_errors.csv";
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(url);
          showSuccessToast(
            "CSV Downloaded",
            "Error/skipped devices CSV downloaded automatically.",
          );
        } catch (downloadErr: any) {
          console.error(
            "Error during automatic CSV download on API error:",
            downloadErr,
          );
          showErrorToast(
            "CSV Download Failed",
            "Failed to automatically download error CSV on API error.",
          );
        }
      }
    } finally {
      setIsBulkRegisterLoading(false);
    }
  };



  return (
    <>
      <Row>
        <Col xs={12}>
          <Card className="bg-transparent">
            <CardHeader className="justify-content-between d-sm-flex gap-2 align-items-center">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <Link to='/dashboard'>
                <IconifyIcon
                  icon="tabler:home"
                  className="fs-3"
                /></Link>{" "}
                /<h3 className="mb-0 fs-4">Devices</h3>
              </div>
              <div>
                <Button
                  variant="outline-primary"
                  className="btn mb-sm-0 mb-2 me-2"
                  onClick={toggleRegisterModal}>
                  <IconifyIcon
                    icon="tabler:plus"
                    className="fs-20 me-2"
                  />{" "}
                  Register Device
                </Button>

                <Button
                  variant="primary"
                  className="btn mb-sm-0 mb-2"
                  onClick={toggleModal}>
                  <IconifyIcon
                    icon="tabler:plus"
                    className="fs-20 me-2"
                  />{" "}
                  Add Device
                </Button>
              </div>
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
                  icon="tabler:devices"
                  className="fs-1 p-1 deviceIcon"
                />{" "}
                </div>
                <div>
                  <h3 className="mb-1 fs-4">Devices</h3>
                  <h5 className="mb-0 fs-5">Last Updated On: {lastUpdated ? dayjs(lastUpdated).format("DD MMM YYYY, hh:mm A") : "—"}</h5>
                </div>
              </div>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      {/* Add Device Modal (Tagging) */}
      <Modal
        show={showModal}
        onHide={toggleModal}
        size="xl">
        <ModalHeader closeButton>
          <h4 className="modal-title">Add Device</h4>
        </ModalHeader>
        <ModalBody>
          <div className="text-center mb-4">
            <h3>Tag New Devices</h3>
            <p>
              Enter details to tag an existing device ID
            </p>
          </div>

          {/* This TabContainer is for 'Add Device' modal (Single/Multiple if you ever add bulk add) */}
          <TabContainer
            activeKey={activeTab}
            onSelect={(k: any) => setActiveTab(k)}>
            {/* The tabs are hidden as we are only supporting 'single' for now for "Add Device" */}
            {/*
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
            */}

            <TabContent>
              <TabPane eventKey="single">
                <Form
                  className="ps-3 pe-3"
                  onSubmit={handleSubmitAdd(onSubmit)}>
                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Device ID</Form.Label>
                        <Form.Select
                          {...registerAdd("deviceId", {
                            required:
                              "Device ID is required",
                          })}>
                          <option value="">
                            Select Device Id
                          </option>
                          {formData.devices.map((dev) => (
                            <option
                              key={dev.device_id}
                              value={dev.device_id}>
                              {dev.hardware_id}
                            </option>
                          ))}
                        </Form.Select>
                        {errorsAdd.deviceId && (
                          <small className="text-danger">
                            {errorsAdd.deviceId.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Organization
                        </Form.Label>
                        <Form.Select
                          {...registerAdd(
                            "organizationId",
                            {
                              required:
                                "Organization is required",
                            },
                          )}>
                          <option value="">
                            Select Organization
                          </option>
                          {formData.organizations.map(
                            (org) => (
                              <option
                                key={org.id}
                                value={org.id}>
                                {org.name}
                              </option>
                            ),
                          )}
                        </Form.Select>
                        {errorsAdd.organizationId && (
                          <small className="text-danger">
                            {
                              errorsAdd.organizationId
                                .message
                            }
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Facility</Form.Label>
                        <Form.Select
                          {...registerAdd("facilityId", {
                            required:
                              "Facility is required",
                          })}>
                          <option value="">
                            Select Facility
                          </option>
                          {facilitiesForAddDevice.map(
                            (fac) => (
                              <option
                                key={fac.id}
                                value={fac.facility_id}>
                                {fac.name}
                              </option>
                            ),
                          )}
                        </Form.Select>
                        {errorsAdd.facilityId && (
                          <small className="text-danger">
                            {errorsAdd.facilityId.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Region</Form.Label>
                        <Form.Select
                          {...registerAdd("regionId", {
                            required: "Region is required",
                          })}
                        // Disable if auto-selected
                        >
                          <option value="">
                            Select Region
                          </option>
                          {orgCityAndRegion?.region.id ? (
                            <option
                              value={
                                orgCityAndRegion.region.id
                              }>
                              {orgCityAndRegion.region.name}{" "}
                              (Auto-selected)
                            </option>
                          ) : (
                            formData.regions.map(
                              (region) => (
                                <option
                                  key={region.id}
                                  value={region.id}>
                                  {region.name}
                                </option>
                              ),
                            )
                          )}
                        </Form.Select>
                        {errorsAdd.regionId && (
                          <small className="text-danger">
                            {errorsAdd.regionId.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>City</Form.Label>
                        <Form.Select
                          {...registerAdd("cityId", {
                            required: "City is required",
                          })}>
                          <option value="">
                            Select City
                          </option>
                          {orgCityAndRegion?.city.id ? (
                            <option
                              value={
                                orgCityAndRegion.city.id
                              }>
                              {orgCityAndRegion.city.name}{" "}
                              (Auto-selected)
                            </option>
                          ) : (
                            formData.cities.map((city) => (
                              <option
                                key={city.id}
                                value={city.id}>
                                {city.name}
                              </option>
                            ))
                          )}
                        </Form.Select>
                        {errorsAdd.cityId && (
                          <small className="text-danger">
                            {errorsAdd.cityId.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Category</Form.Label>
                        <Form.Select
                          {...registerAdd("categoryId", {
                            required:
                              "Category is required",
                          })}>
                          <option value="">
                            Select Category
                          </option>
                          {formData.categories.map(
                            (cat) => (
                              <option
                                key={cat.id}
                                value={cat.id}>
                                {cat.name}
                              </option>
                            ),
                          )}
                        </Form.Select>
                        {errorsAdd.categoryId && (
                          <small className="text-danger">
                            {errorsAdd.categoryId.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Subcategory</Form.Label>
                        <Form.Select
                          {...registerAdd("subcategoryId", {
                            required:
                              "Subcategory is required",
                          })}>
                          <option value="">
                            Select Subcategory
                          </option>
                          {filteredSubcategories.map(
                            (sub: any) => (
                              <option
                                key={sub.id}
                                value={sub.id}>
                                {sub.name}
                              </option>
                            ),
                          )}
                        </Form.Select>
                        {errorsAdd.subcategoryId && (
                          <small className="text-danger">
                            {
                              errorsAdd.subcategoryId
                                .message
                            }
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Device Variant
                        </Form.Label>
                        <Form.Select
                          {...registerAdd("variantId", {
                            required: "Variant is required",
                          })}>
                          <option value="">
                            Select Variant
                          </option>
                          {filteredVariants.map(
                            (varia: any) => (
                              <option
                                key={varia.id}
                                value={varia.id}>
                                {varia.name}
                              </option>
                            ),
                          )}
                        </Form.Select>
                        {errorsAdd.variantId && (
                          <small className="text-danger">
                            {errorsAdd.variantId.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Longitude</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter longitude"
                          {...registerAdd("longitude", {
                            required:
                              "Longitude is required",
                          })}
                          className={
                            errorsAdd.longitude
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errorsAdd.longitude && (
                          <small className="text-danger">
                            {errorsAdd.longitude.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Latitude</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter latitude"
                          {...registerAdd("latitude", {
                            required:
                              "Latitude is required",
                          })}
                          className={
                            errorsAdd.latitude
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errorsAdd.latitude && (
                          <small className="text-danger">
                            {errorsAdd.latitude.message}
                          </small>
                        )}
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
                          {...registerAdd("comments")}
                        />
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
                          Tagging Device...
                        </>
                      ) : (
                        "Add Device"
                      )}
                    </Button>
                  </div>
                </Form>
              </TabPane>
              {/* If you implement bulk add, this tab would be enabled */}
              <TabPane eventKey="bulk">
                {/* <Form className="ps-3 pe-3">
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
                    <Button type="submit" className="btn-primary">Add Devices</Button>
                  </div>
                </Form> */}
                <p className="text-center text-muted">
                  Bulk adding devices is not currently
                  supported for "Add Device" (Tagging).
                </p>
              </TabPane>
            </TabContent>
          </TabContainer>
        </ModalBody>
      </Modal>

      {/* Register Device Modal (Creating a new device ID) */}
      <Modal
        show={showRegisterModal}
        onHide={toggleRegisterModal}
        size="xl">
        <ModalHeader closeButton>
          <h4 className="modal-title">
            Register Device ID
          </h4>
        </ModalHeader>
        <ModalBody>
          <div className="text-center mb-4">
            <h3>Register New Device IDs</h3>
            <p>Create new hardware IDs for devices</p>
          </div>

          <TabContainer
            activeKey={activeRegisterTab}
            onSelect={(k: any) => {
              setActiveRegisterTab(k);
              // Reset forms and states when switching tabs
              resetRegister();
              resetBulkRegister();
              setRegisterExcelFile(null);
              setFacilitiesForRegisterDevice([]);
            }}>
            <div className="d-flex justify-content-end mb-3">
              <Nav variant="pills" className="gap-3">
                <NavItem>
                  <Nav.Link
                    eventKey="single"
                    className="p-0">
                    <button
                      className={`btn ${activeRegisterTab === "single"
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
                      className={`btn ${activeRegisterTab === "bulk"
                        ? "btn-primary"
                        : "btn-outline-primary"
                        }`}>
                      Multiple
                    </button>
                  </Nav.Link>
                </NavItem>
              </Nav>
            </div>

            <TabContent>
              <TabPane eventKey="single">
                <Form
                  className="ps-3 pe-3"
                  onSubmit={handleSubmitRegister(
                    onRegisterSubmit,
                  )}>
                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>
                          Device ID (Hardware ID)
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter device ID (e.g., MAC address)"
                          {...registerRegister(
                            "device_id",
                            {
                              required:
                                "Device ID is required",
                            },
                          )}
                          className={
                            errorsRegister.device_id
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errorsRegister.device_id && (
                          <small className="text-danger">
                            {
                              errorsRegister.device_id
                                .message
                            }
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>City</Form.Label>
                        <Form.Select
                          {...registerRegister("city_id", {
                            required: "City is required",
                          })}>
                          <option value="">
                            Select City
                          </option>
                          {formData.cities.map((city) => (
                            <option
                              key={city.id}
                              value={city.id}>
                              {city.name}
                            </option>
                          ))}
                        </Form.Select>
                        {errorsRegister.city_id && (
                          <small className="text-danger">
                            {errorsRegister.city_id.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    {/* <Col md={4}>
                      <Form.Group>
                        <Form.Label>Facility</Form.Label>
                        <Form.Select
                          {...registerRegister(
                            "facility_id",
                            {
                              required:
                                "Facility is required",
                            },
                          )}>
                          <option value="">
                            Select Facility
                          </option>
                          {facilitiesForRegisterDevice.map(
                            (fac) => (
                              <option
                                key={fac.facility_id}
                                value={fac.facility_id}>
                                {fac.name}
                              </option>
                            ),
                          )}
                        </Form.Select>
                        {errorsRegister.facility_id && (
                          <small className="text-danger">
                            {
                              errorsRegister.facility_id
                                .message
                            }
                          </small>
                        )}
                      </Form.Group>
                    </Col> */}
                  </Row>

                  <Row className="mb-3">
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Mode</Form.Label>
                        <Form.Select
                          disabled
                          value={formData?.modes[2]?.mode_id}
                          {...registerRegister("mode", {
                            required: "Mode is required",
                          })}>
                          <option value="">
                            Select Mode
                          </option>
                          {formData.modes.map((mode) => (
                            <option
                              key={mode.mode_id}
                              value={mode.mode_id}>
                              {mode.name}
                            </option>
                          ))}
                        </Form.Select>
                        {errorsRegister.mode && (
                          <small className="text-danger">
                            {errorsRegister.mode.message}
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Protocol</Form.Label>
                        <Form.Select
                          {...registerRegister("protocol", {
                            required:
                              "Protocol is required",
                          })}>
                          <option value="">
                            Select Protocol
                          </option>
                          {formData.protocols.map((protocol) => (
                            <option
                              key={protocol.protocol_id}
                              value={protocol.protocol_id}>
                              {protocol.name}
                            </option>
                          ))}
                        </Form.Select>
                        {errorsRegister.protocol && (
                          <small className="text-danger">
                            {
                              errorsRegister.protocol
                                .message
                            }
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label>Comments</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={1} // Reduced rows to fit better, can be adjusted
                          placeholder="Add comments (optional)"
                          {...registerRegister("comments")}
                          className={
                            errorsRegister.comments
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                        />
                        {errorsRegister.comments && (
                          <small className="text-danger">
                            {
                              errorsRegister.comments
                                .message
                            }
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
                          Registering...
                        </>
                      ) : (
                        "Register Device"
                      )}
                    </Button>
                  </div>
                </Form>
              </TabPane>

              {/* Register Device Modal's Bulk Tab */}
              <TabPane eventKey="bulk">
                <Form
                  className="ps-3 pe-3"
                  onSubmit={handleSubmitBulkRegister(
                    onBulkRegisterSubmit,
                  )}>
                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>
                          Upload Excel File for Bulk
                          Registration
                        </Form.Label>
                        <FileUploader
                          icon="ri:upload-cloud-2-line"
                          text={
                            registerExcelFile
                              ? `Selected file: ${registerExcelFile.name}`
                              : "Drop your Excel file here or click to upload."
                          }
                          extraText="Supported format: .xlsx, .xls. Ensure columns 'device_id' and 'facility_id' exist."
                          onFileUpload={
                            handleRegisterFileUpload
                          }
                          showPreview={false}
                          acceptedFileTypes=".xlsx,.xls"
                        />
                        {registerExcelFile && (
                          <div className="d-flex align-items-center mt-2">
                            <span className="text-success me-2">
                              File selected:{" "}
                              {registerExcelFile.name}
                            </span>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={
                                removeRegisterExcelFile
                              }>
                              <IconifyIcon
                                icon="tabler:x"
                                className="fs-16"
                              />{" "}
                              Remove
                            </Button>
                          </div>
                        )}
                        {!registerExcelFile &&
                          errorsBulkRegister.comments && (
                            <small className="text-danger">
                              Excel file is required.
                            </small>
                          )}
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={12}>
                      <Form.Group>
                        <Form.Label>
                          Add Comment (Optional)
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          placeholder="Write your comment for this bulk upload batch..."
                          className={
                            errorsBulkRegister.comments
                              ? "is-invalid rounded"
                              : "rounded"
                          }
                          {...registerBulkRegister(
                            "comments",
                          )}
                        />
                        {errorsBulkRegister.comments && (
                          <small className="text-danger">
                            {
                              errorsBulkRegister.comments
                                .message
                            }
                          </small>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>
                  <div className="text-center">
                    <Button
                      type="submit"
                      className="btn-primary"
                      disabled={
                        isBulkRegisterLoading ||
                        !registerExcelFile
                      }>
                      {isBulkRegisterLoading ? (
                        <>
                          <Spinner
                            animation="border"
                            size="sm"
                            className="me-2"
                          />
                          Uploading & Registering...
                        </>
                      ) : (
                        "Register Devices"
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

export default Head;
