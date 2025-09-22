import React, { useEffect, useState, useCallback } from 'react';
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
  Nav, // Import Nav for tabs
  Tab, // Import Tab for tabs
} from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';

import {
  createCategory,
  inviteUsers,
  fetchAllOrganizations,
  fetchOrganizationFacilities,
  registerSingleUser,
  fetchAllRoles, // Import the new API
  fetchAllPermissions // Import the new API
} from '@/api/adminApi'; // Import new APIs
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { showErrorToast, showSuccessToast } from '@/helpers/showToast';
import useToggle from '@/hooks/useToggle';
import Select from 'react-select';
import { Link } from 'react-router-dom';

// Define interfaces for user data (example, adapt to your actual API types)
interface InviteUserPayload {
  emails: string[];
}

// Updated SingleUserPayload to match the API's expected request body structure
interface SingleUserPayload {
  username: string;
  firstName: string; // This will be mapped to first_name
  lastName: string;  // This will be mapped to last_name
  emailAddress: string; // This will be mapped to email
  organization: string; // This will be mapped to organization_id
  facility: string; // This will be mapped to facility_id
  role: string; // This will be mapped to role_id
  permissions: string[];
}

interface MultipleUserPayload {
  file: File | null;
}

// Define interfaces for API responses
interface Organization {
  id: string;
  name: string;
}

interface Facility {
  facility_id: string;
  facility_name: string;
}

// Define interfaces for Role and Permission
interface RoleItem {
  role_id: number;
  name: string;
  description: string | null;
}

interface PermissionItem {
  permission_id: number;
  permission_name: string;
}

interface GroupedOption {
  label: string;
  options: { value: string; label: string }[];
}

const Head = ({ onCreated }: { onCreated: () => void }) => {
  const { isTrue: showModal, toggle: toggleModal } = useToggle();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('inviteByEmail');
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [currentEmailInput, setCurrentEmailInput] = useState<string>('');

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]); // New state for roles
  const [permissions, setPermissions] = useState<PermissionItem[]>([]); // New state for permissions
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]); // State for selected permissions
  const [groupedPermissionsOptions, setGroupedPermissionsOptions] = useState<GroupedOption[]>([]);
  const allPermissionsOptions = groupedPermissionsOptions.flatMap(group => group.options);

  // Form hooks for different tabs
  const {
    register: registerInvite,
    handleSubmit: handleSubmitInvite,
    formState: { errors: errorsInvite },
    reset: resetInvite,
  } = useForm<InviteUserPayload>({
    defaultValues: {
      emails: [],
    },
  });

  const {
    register: registerSingle,
    handleSubmit: handleSubmitSingle,
    formState: { errors: errorsSingle },
    reset: resetSingle,
    control,
    setValue, // Added setValue to programmatically set form values
    watch // Added watch to observe form value changes
  } = useForm<SingleUserPayload>({
    defaultValues: {
      username: '',
      firstName: '',
      lastName: '',
      emailAddress: '',
      organization: '',
      facility: '',
      role: '',
      permissions: [],
    },
  });

  const {
    register: registerMultiple,
    handleSubmit: handleSubmitMultiple,
    formState: { errors: errorsMultiple },
    reset: resetMultiple,
  } = useForm<MultipleUserPayload>({
    defaultValues: {
      file: null,
    },
  });

  // Watch for changes in the organization select
  const watchedOrganization = watch('organization');

  // Helper function to group permissions
  const groupPermissions = (permissions: PermissionItem[]): GroupedOption[] => {
    const groups: { [key: string]: { value: string; label: string }[] } = {};

    permissions.forEach(perm => {
      // Skip 'all' permission for grouping
      if (perm.permission_name === 'all') {
        return;
      }

      const parts = perm.permission_name.split('_');
      const groupKey = parts[0]; // e.g., 'view', 'add', 'modify'

      // Create a human-readable label for the group
      const groupLabel = `${groupKey.charAt(0).toUpperCase() + groupKey.slice(1)} Permissions`;

      // The label for the option is the original permission name with spaces
      const optionLabel = perm.permission_name.replace(/_/g, ' ');

      if (!groups[groupLabel]) {
        groups[groupLabel] = [];
      }
      groups[groupLabel].push({
        value: String(perm.permission_id),
        label: optionLabel,
      });
    });

    // Convert the object into the array format react-select expects
    return Object.keys(groups).map(key => ({
      label: key,
      options: groups[key],
    }));
  };

  // Helper function to handle permission checkbox changes
  const handlePermissionChange = (permissionId: string, isChecked: boolean) => {
    setSelectedPermissions(prev => {
      if (isChecked) {
        return [...prev, permissionId];
      } else {
        return prev.filter(id => id !== permissionId);
      }
    });
    
    // Update form value
    setValue('permissions', isChecked 
      ? [...selectedPermissions, permissionId]
      : selectedPermissions.filter(id => id !== permissionId)
    );
  };

  // Process permissions to group them by entity for checkbox display
  const groupedPermissions = React.useMemo(() => {
    const groups: { [key: string]: { [key: string]: PermissionItem } } = {};
    permissions.forEach(p => {
      const parts = p.permission_name.split('_');
      if (parts.length > 1 && parts[0] !== 'all') {
        const action = parts[0];
        const entity = parts.slice(1).join('_');
        if (!groups[entity]) {
          groups[entity] = {};
        }
        groups[entity][action] = p;
      }
    });
    return groups;
  }, [permissions]);

  // Fetch Organizations, Roles, and Permissions on component mount
  useEffect(() => {
    const fetchData = async () => {
      // Fetch Organizations
      try {
        const orgResponse = await fetchAllOrganizations();
        if (orgResponse.success) {
          setOrganizations(orgResponse.data.organizations);
        } else {
          showErrorToast('Error', 'Failed to fetch organizations.');
        }
      } catch (error: any) {
        console.error('Fetch Organizations Error:', error);
        showErrorToast('Error', error?.response?.data?.message || 'Failed to fetch organizations.');
      }

      // Fetch Roles
      try {
        const roleResponse = await fetchAllRoles();
        // if (roleResponse.success) {
        if (roleResponse.data) {
          setRoles(roleResponse.data);
        } else {
          showErrorToast('Error', 'Failed to fetch roles.');
        }
      } catch (error: any) {
        console.error('Fetch Roles Error:', error);
        showErrorToast('Error', error?.response?.data?.message || 'Failed to fetch roles.');
      }

      // Fetch Permissions
      try {
        const permResponse = await fetchAllPermissions();
        if (permResponse.success) {
          setPermissions(permResponse.data);
          const grouped = groupPermissions(permResponse.data);
          setGroupedPermissionsOptions(grouped);

        } else {
          showErrorToast('Error', 'Failed to fetch permissions.');
        }
      } catch (error: any) {
        console.error('Fetch Permissions Error:', error);
        showErrorToast('Error', error?.response?.data?.message || 'Failed to fetch permissions.');
      }
    };
    fetchData();
  }, []); // Empty dependency array means this runs once on mount

  // Fetch Facilities when an organization is selected
  useEffect(() => {
    const getFacilities = async () => {
      if (watchedOrganization) {
        try {
          const response = await fetchOrganizationFacilities(watchedOrganization);
          if (response.success) {
            setFacilities(response.data.organizationFacility);
            setValue('facility', ''); // Reset facility when organization changes
          } else {
            showErrorToast('Error', 'Failed to fetch facilities.');
          }
        } catch (error: any) {
          console.error('Fetch Facilities Error:', error);
          showErrorToast('Error', error?.response?.data?.message || 'Failed to fetch facilities.');
        }
      } else {
        setFacilities([]); // Clear facilities if no organization is selected
      }
    };
    getFacilities();
  }, [watchedOrganization, setValue]);

  // Function to handle adding email to the invitedEmails array
  const handleAddEmail = () => {
    if (currentEmailInput && !invitedEmails.includes(currentEmailInput)) {
      setInvitedEmails((prevEmails) => [...prevEmails, currentEmailInput]);
      setCurrentEmailInput(''); // Clear input after adding
    }
  };

  // Function to remove email from the invitedEmails array
  const handleRemoveEmail = (emailToRemove: string) => {
    setInvitedEmails((prevEmails) => prevEmails.filter((email) => email !== emailToRemove));
  };

  // API call for Invite by Email tab
  const onSubmitInvite = async (data: InviteUserPayload) => {
    setIsLoading(true);
    try {
      console.log('Inviting users by email:', invitedEmails);
      const response = await inviteUsers({ emails: invitedEmails });
      console.log("response===>", response);
      showSuccessToast('Invitation Sent', 'Users invited successfully.');
      toggleModal();
      setInvitedEmails([]); // Clear emails after successful invite
      resetInvite();
      onCreated();
    } catch (error: any) {
      console.error('Invite Users Error:', error);
      showErrorToast('Error', error?.response?.data?.message || 'Failed to invite users.');
    } finally {
      setIsLoading(false);
    }
  };

  // API call for Single User tab
  const onSubmitSingle = async (data: SingleUserPayload) => {
    setIsLoading(true);
    try {
      console.log('Creating single user:', data);
      // Construct the payload to match the backend's expected format
      const payload = {
        username: data.username,
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.emailAddress,
        organization_id: data.organization,
        facility_id: data.facility,
        role_id: data.role, // This will now be the role_id from the dropdown
        permissions: selectedPermissions, // Use selected permissions from checkboxes
      };
      console.log('Payload for single user registration:', payload);

      const response = await registerSingleUser(payload);
      if (response.success) {
        showSuccessToast('User Created', 'Single user created successfully.');
        toggleModal();
        resetSingle();
        onCreated();
      } else {
        showErrorToast('Error', response.message || 'Failed to create single user.');
      }
    } catch (error: any) {
      console.error('Create Single User Error:', error);
      showErrorToast('Error', error?.response?.data?.message || 'Failed to create single user.');
    } finally {
      setIsLoading(false);
    }
  };

  // API call for Multiple User tab (file upload)
  const onSubmitMultiple = async (data: MultipleUserPayload) => {
    setIsLoading(true);
    try {
      console.log('Uploading multiple users file:', data.file);
      // Replace with actual API call, e.g., await uploadMultipleUsersApi(data.file);
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate network delay
      showSuccessToast('Users Imported', 'Multiple users imported successfully.');
      toggleModal();
      resetMultiple();
      onCreated();
    } catch (error: any) {
      console.error('Import Multiple Users Error:', error);
      showErrorToast('Error', error?.response?.data?.message || 'Failed to import multiple users.');
    } finally {
      setIsLoading(false);
    }
  };

  // Reset forms when modal is closed
  useEffect(() => {
    if (!showModal) {
      resetInvite();
      resetSingle();
      resetMultiple();
      setInvitedEmails([]);
      setCurrentEmailInput('');
      setActiveTab('inviteByEmail'); // Reset to first tab on close
      setFacilities([]); // Clear facilities
      setSelectedPermissions([]); // Clear selected permissions
      // No need to clear roles/permissions as they are fetched once
    }
  }, [showModal, resetInvite, resetSingle, resetMultiple]);

  // Prepare permissions options for react-select
  const permissionsOptions = permissions.map(perm => ({
    value: String(perm.permission_id), // Ensure value is string if your payload expects string IDs
    label: perm.permission_name
  }));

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
                <h3 className='mb-0 fs-4'>Users</h3> {/* Changed from Category to Users */}
              </div>
              <Button variant="primary" className="btn mb-sm-0 mb-2" onClick={toggleModal}>
                <IconifyIcon icon='tabler:plus' className="fs-20 me-2" /> Add User
              </Button>
            </CardHeader>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={toggleModal} size="xl" centered> {/* Added centered for better modal positioning */}
        <ModalHeader closeButton>
          <h4 className="modal-title">Add User</h4> {/* Changed from Add Category to Add User */}
        </ModalHeader>
        <ModalBody>
          <div className='text-center mb-4'>
            <h3>Add New Users</h3> {/* Changed from Add New Category to Add New Users */}
            <p>Enter details to create a new user</p>
          </div>

          {/* Tabs Navigation */}
          <Nav variant="tabs" className="mb-4 justify-content-center border-0">
            <Nav.Item>
              <Nav.Link className='border-0 font-bold' eventKey="inviteByEmail" active={activeTab === 'inviteByEmail'} onClick={() => setActiveTab('inviteByEmail')}>
                Invite by email
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link className='border-0 font-bold' eventKey="singleUser" active={activeTab === 'singleUser'} onClick={() => setActiveTab('singleUser')}>
                Single User
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link className='border-0 font-bold' eventKey="multipleUser" active={activeTab === 'multipleUser'} onClick={() => setActiveTab('multipleUser')}>
                Multiple User
              </Nav.Link>
            </Nav.Item>
          </Nav>

          {/* Tab Content */}
          <Tab.Content>
            {/* Invite by Email Tab */}
            <Tab.Pane eventKey="inviteByEmail" active={activeTab === 'inviteByEmail'}>
              <Form className="ps-3 pe-3" onSubmit={handleSubmitInvite(onSubmitInvite)}>
                <Row className="mb-3 align-items-end">
                  <Col md={8}>
                    <Form.Group controlId="emailAddress">
                      <Form.Label>Enter email address</Form.Label>
                      <Form.Control
                        type="email"
                        placeholder="Enter email address"
                        value={currentEmailInput}
                        onChange={(e) => setCurrentEmailInput(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Button variant="outline-primary" onClick={handleAddEmail} className="w-100">
                      Add another
                    </Button>
                  </Col>
                </Row>

                {invitedEmails.length > 0 && (
                  <div className="mb-4 p-3 border rounded">
                    <h6>Emails to invite:</h6>
                    <div className="d-flex flex-wrap gap-2">
                      {invitedEmails.map((email, index) => (
                        <span key={index} className="badge bg-primary text-white d-flex align-items-center gap-1 p-2 rounded-pill">
                          {email}
                          <IconifyIcon
                            icon="tabler:x"
                            className="cursor-pointer"
                            onClick={() => handleRemoveEmail(email)}
                            style={{ cursor: 'pointer' }}
                          />
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="d-flex justify-content-center gap-3">
                  <Button variant="primary" type="submit" disabled={isLoading || invitedEmails.length === 0}>
                    {isLoading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Confirming...
                      </>
                    ) : (
                      'Confirm'
                    )}
                  </Button>
                </div>
              </Form>
            </Tab.Pane>

            {/* Single User Tab */}
            <Tab.Pane eventKey="singleUser" active={activeTab === 'singleUser'}>
              <Form className="ps-3 pe-3" onSubmit={handleSubmitSingle(onSubmitSingle)}>
                <Row className="mb-3">
                  <Col md={4}>
                    <Form.Group controlId="username">
                      <Form.Label>Username<span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter Username"
                        {...registerSingle('username', { required: 'Username is required' })}
                      />
                      {errorsSingle.username && <small className="text-danger">{errorsSingle.username.message}</small>}
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="firstName">
                      <Form.Label>First Name<span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="First Name"
                        {...registerSingle('firstName', { required: 'First Name is required' })}
                      />
                      {errorsSingle.firstName && <small className="text-danger">{errorsSingle.firstName.message}</small>}
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="lastName">
                      <Form.Label>Last Name<span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Last Name"
                        {...registerSingle('lastName', { required: 'Last Name is required' })}
                      />
                      {errorsSingle.lastName && <small className="text-danger">{errorsSingle.lastName.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={4}>
                    <Form.Group controlId="emailAddressSingle">
                      <Form.Label>Email Address<span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="email"
                        placeholder="Email address"
                        {...registerSingle('emailAddress', { required: 'Email address is required', pattern: /^\S+@\S+$/i })}
                      />
                      {errorsSingle.emailAddress && <small className="text-danger">{errorsSingle.emailAddress.message}</small>}
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="chooseOrganization">
                      <Form.Label>Choose Organization<span className="text-danger">*</span></Form.Label>
                      <Form.Select
                        {...registerSingle('organization', { required: 'Organization is required' })}
                        onChange={(e) => {
                          setValue('organization', e.target.value);
                        }}
                        value={watchedOrganization || ''}
                      >
                        <option value="">Select Organization</option>
                        {organizations.map((org) => (
                          <option key={org.id} value={org.id}>{org.name}</option>
                        ))}
                      </Form.Select>
                      {errorsSingle.organization && <small className="text-danger">{errorsSingle.organization.message}</small>}
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="chooseFacility">
                      <Form.Label>Choose Facility<span className="text-danger">*</span></Form.Label>
                      <Form.Select {...registerSingle('facility', { required: 'Facility is required' })}>
                        <option value="">Select Facility</option>
                        {facilities.map((fac) => (
                          <option key={fac.facility_id} value={fac.facility_id}>{fac.facility_name}</option>
                        ))}
                      </Form.Select>
                      {errorsSingle.facility && <small className="text-danger">{errorsSingle.facility.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col md={4}>
                    <Form.Group controlId="selectRole">
                      <Form.Label>Select Role<span className="text-danger">*</span></Form.Label>
                      <Form.Select {...registerSingle('role', { required: 'Role is required' })}>
                        <option value="">Select Role</option>
                        {roles.map((role) => (
                          <option key={role.role_id} value={role.role_id}>{role.name}</option>
                        ))}
                      </Form.Select>
                      {errorsSingle.role && <small className="text-danger">{errorsSingle.role.message}</small>}
                    </Form.Group>
                  </Col>
                </Row>

                {/* Permissions Section with Checkboxes */}
                <Row className="mb-4">
                  <Col md={12}>
                    <Form.Group controlId="selectPermissions">
                      <Form.Label>Select Permissions<span className="text-danger">*</span></Form.Label>
                      {selectedPermissions.length === 0 && (
                        <small className="text-danger d-block">At least one permission is required</small>
                      )}
                      <Row className="mt-3">
                        {Object.keys(groupedPermissions).map(entity => (
                          <Col md={3} key={entity} className="mb-3">
                            <Card className="border">
                              <Card.Body>
                                <h6 className="text-capitalize mb-3">{entity.replace(/_/g, ' ')}</h6>
                                {Object.keys(groupedPermissions[entity]).map(action => {
                                  const permission = groupedPermissions[entity][action];
                                  const isChecked = selectedPermissions.includes(String(permission.permission_id));
                                  return (
                                    <Form.Check
                                      key={permission.permission_id}
                                      type="checkbox"
                                      id={`permission-${permission.permission_id}`}
                                      label={action.charAt(0).toUpperCase() + action.slice(1)}
                                      checked={isChecked}
                                      onChange={(e) => handlePermissionChange(String(permission.permission_id), e.target.checked)}
                                      className="mb-2"
                                    />
                                  );
                                })}
                              </Card.Body>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-center">
                  <Button variant="primary" type="submit" disabled={isLoading || selectedPermissions.length === 0}>
                    {isLoading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Adding User...
                      </>
                    ) : (
                      'Add User'
                    )}
                  </Button>
                </div>
              </Form>
            </Tab.Pane>

            {/* Multiple User Tab */}
            <Tab.Pane eventKey="multipleUser" active={activeTab === 'multipleUser'}>
              <Form className="ps-3 pe-3" onSubmit={handleSubmitMultiple(onSubmitMultiple)}>
                <div className="border border-dashed rounded p-5 text-center mb-4">
                  <IconifyIcon icon="tabler:cloud-upload" className="fs-1 text-muted mb-3" />
                  <p className="text-muted">Drag and drop to upload your file or</p>
                  <label htmlFor="file-upload" className="btn btn-outline-primary cursor-pointer">
                    <IconifyIcon icon='tabler:upload' className="me-2" /> Import
                    <input
                      id="file-upload"
                      type="file"
                      className="d-none"
                      accept=".csv, .xlsx"
                      {...registerMultiple('file', { required: 'Please select a file to upload' })}
                    />
                  </label>
                  {errorsMultiple.file && <small className="text-danger d-block mt-2">{errorsMultiple.file.message}</small>}
                  {/* Display selected file name */}
                  {registerMultiple('file').value && registerMultiple('file').value[0] && (
                    <p className="mt-2">Selected file: {registerMultiple('file').value[0].name}</p>
                  )}
                </div>

                <div className="text-center">
                  <Button variant="primary" type="submit" disabled={isLoading || !registerMultiple('file').value}>
                    {isLoading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Importing...
                      </>
                    ) : (
                      'Add Users'
                    )}
                  </Button>
                </div>
              </Form>
            </Tab.Pane>
          </Tab.Content>
        </ModalBody>
      </Modal>
    </>
  );
};

export default Head;
