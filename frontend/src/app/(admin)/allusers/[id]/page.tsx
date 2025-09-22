import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import {
  Card,
  Col,
  Row,
  Spinner,
  Alert,
  Container,
  Table,
  Button,
  Dropdown,
  Form,
  Nav,
  Modal,
  ModalBody,
  ModalHeader,
  Tab,
} from "react-bootstrap";
import { useForm, Controller } from 'react-hook-form';
import {
  showErrorToast,
  showSuccessToast,
} from "@/helpers/showToast";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import io from "socket.io-client";
import Select from 'react-select';

import {
  fetchUserDetails,
  fetchAllOrganizations,
  fetchOrganizationFacilities,
  fetchAllRoles,
  fetchAllPermissions,
  fetchUserDevices,
  fetchUserPermissions,
  fetchUserAllDevices,
  updateUserDetails,
  updateUserPermissions,
  updateUserDevices,
  UserDetailsApiResponse,
  GetUserDevicesApiResponse,
  GetUserPermissionsApiResponse,
  FetchAllDevicesApiResponse,
  UserDevice,
  OrganizationApiResponse,
  FacilityApiResponse,
  GetPermissionsApiResponse,
  GetUserRolesApiResponse,
  PermissionItem,
  RoleItem,
  AllDevicesItem,
  uploadProfilePicture,
} from "@/api/adminApi";

// Interface for User Details
interface UserDetailData {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  roleId: number;
  last_login_at: string;
  organization: string;
  organizationId: string;
  facility: string;
  facilityId: string;
  statusId: string;
  totalManagedDevices: number;
  activeDevices: number;
  inactiveDevices: number;
  devices: UserDevice[];
  profilePicture?: string;
  status_name?: string;
  managedAddPermissionIds: number[];
  managedModifyPermissionIds: number[];
  managedDeletePermissionIds: number[];
  viewPermissionIds: number[];
  assignedDevices: string[];
  allPermissionIds: number[],
}

// Interfaces for dropdown options for react-select
interface SelectOption {
  value: string | number;
  label: string;
}

// Interfaces for Edit User Forms
interface GeneralFormInputs {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  username: string;
  organizationId: string;
  facilityId: string;
  statusId: string;
  status: string;
  profilePictureFile?: FileList;
}

interface RolesPermissionsFormInputs {
  roleId: number;
  managedAdd: SelectOption[];
  managedModify: SelectOption[];
  managedDelete: SelectOption[];
  viewPermissions: SelectOption[];
}

interface AssignRemoveDevicesFormInputs { } // No direct RHF fields, but needed for handleSubmit

// --- UserDetail Main Component ---
export default function UserDetail() {
  const { id } = useParams<{ id: string }>();

  const [user, setUser] = useState<UserDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // State for dropdown options
  const [organizations, setOrganizations] = useState<SelectOption[]>([]);
  const [facilities, setFacilities] = useState<SelectOption[]>([]);
  const [roles, setRoles] = useState<SelectOption[]>([]);
  const [allPermissions, setAllPermissions] = useState<PermissionItem[]>([]);
  const [allAvailableDevices, setAllAvailableDevices] = useState<AllDevicesItem[]>([]); // New state for all devices

  // State for Edit User Modal
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editModalActiveTab, setEditModalActiveTab] = useState('general');
  const [editUserLoading, setEditUserLoading] = useState(false);
  const [profileUploadLoading, setProfileUploadLoading] = useState(false);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | undefined>(undefined);

  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>([]);

  // Form hooks for Edit User Modal tabs
  const {
    register: registerGeneral,
    handleSubmit: handleSubmitGeneral,
    formState: { errors: errorsGeneral },
    reset: resetGeneral,
    watch: watchGeneral,
  } = useForm<GeneralFormInputs>();

  const {
    handleSubmit: handleSubmitRolesPermissions,
    formState: { errors: errorsRolesPermissions },
    reset: resetRolesPermissions,
    control: controlRolesPermissions,
    watch: watchRolesPermissions,
    setValue: setValueRolesPermissions,
  } = useForm<RolesPermissionsFormInputs>();

  const {
    handleSubmit: handleSubmitAssignRemoveDevices,
  } = useForm<AssignRemoveDevicesFormInputs>();

  // State for managing device IDs in Assign & Remove Devices tab
  const [selectedDevicesToAdd, setSelectedDevicesToAdd] = useState<SelectOption[]>([]);
  const [selectedDevicesToRemove, setSelectedDevicesToRemove] = useState<SelectOption[]>([]);

  // Watch for organization change in General tab to fetch facilities
  const watchedGeneralOrganization = watchGeneral('organizationId');

  // --- 1. Fetch Initial Dropdown Data (Organizations, Roles, Permissions, ALL Devices) ---
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [orgsRes, rolesRes, permissionsRes, allDevicesRes] = await Promise.all([
          fetchAllOrganizations(),
          fetchAllRoles(),
          fetchAllPermissions(),
          // Call fetchAllDevices with appropriate parameters
          // Fetching a large perPage to get all devices needed for assignment
          fetchUserAllDevices(1, 10000, true, ""), // page=1, perPage=10000, tagged=true, searchQuery=""
        ]);

        if (orgsRes.success) {
          setOrganizations(orgsRes.data.organizations.map(org => ({ value: org.id, label: org.name })));
        }

        if (rolesRes.success) {
          setRoles(rolesRes.data.map(role => ({ value: role.role_id, label: role.name })));
        }

        if (permissionsRes.success) {
          setAllPermissions(permissionsRes.data);
        }

        if (allDevicesRes.success && allDevicesRes.data && allDevicesRes.data.devices) {
          setAllAvailableDevices(allDevicesRes.data.devices); // Set all available devices from `data.devices`
        } else {
          showErrorToast("Error", allDevicesRes.message || "Failed to fetch all available devices.");
        }

      } catch (err: any) {
        console.error("Error fetching dropdown data:", err);
        showErrorToast("Error", "Failed to load dynamic data for forms.");
        setLoading(false); // Stop loading if initial data fetch fails
      }
    };
    fetchDropdownData();
  }, []);

  // Filter permissions for react-select options
  const getPermissionOptions = useCallback((type: 'add' | 'modify' | 'delete' | 'view') => {
    return allPermissions
      .filter(p => p.permission_name.startsWith(type))
      .map(p => ({ value: p.permission_id, label: p.permission_name }));
  }, [allPermissions]);

  // --- Fetch Facilities based on selected Organization in General tab ---
  useEffect(() => {
    const getFacilities = async () => {
      if (watchedGeneralOrganization) {
        try {
          const res: FacilityApiResponse = await fetchOrganizationFacilities(watchedGeneralOrganization);
          if (res.success) {
            setFacilities(res.data.organizationFacility.map(fac => ({ value: fac.facility_id, label: fac.facility_name })));
            const currentFacility = user?.facilityId;
            if (currentFacility && !res.data.organizationFacility.some(f => f.facility_id === currentFacility)) {
              resetGeneral(prev => ({ ...prev, facilityId: '' }));
            }
          } else {
            showErrorToast('Error', 'Failed to fetch facilities.');
          }
        } catch (error: any) {
          console.error('Fetch Facilities Error:', error);
          showErrorToast('Error', error?.response?.data?.message || 'Failed to fetch facilities.');
        }
      } else {
        setFacilities([]);
      }
    };
    if (showEditUserModal) {
      getFacilities();
    }
  }, [watchedGeneralOrganization, showEditUserModal, resetGeneral, user?.facilityId]);

  // --- 2. Fetch User Details (core user data) ---
  useEffect(() => {
    // Only proceed if id and allPermissions are loaded
    // allAvailableDevices is used in the memoized options, not directly for user details initial load
    if (!id || allPermissions.length === 0) {
      setLoading(true);
      return;
    }

    const loadCoreUserDetails = async () => {
      setLoading(true); // Keep loading true until all initial data is fetched
      try {
        const [userDetailsRes, userPermissionsRes] = await Promise.all([
          fetchUserDetails(id),
          fetchUserPermissions(id)
        ]);

        if (userDetailsRes.success && userDetailsRes.data) {
          const userData = userDetailsRes.data;
          const assignedPermissionIds = userPermissionsRes.success ? userPermissionsRes.data.map(Number) : [];

          const formattedUserData: Partial<UserDetailData> = {
            id: userData.id ?? id,
            username: userData.username ?? userData.user_name ?? '',
            firstName: userData.first_name ?? '',
            lastName: userData.last_name ?? '',
            email: userData.email ?? userData.email_address ?? '',
            phone: userData.phone_number ?? '',
            role: userData.role_name ?? '',
            roleId: Number(userData.role_id) || 0,
            last_login_at: userData.last_login_at ?? '',
            organization: userData.organization_name ?? '',
            organizationId: userData.organization_id ?? '',
            facility: userData.facility_name ?? '',
            facilityId: userData.facility_id ?? '',
            statusId: userData.status_id ?? '',
            totalManagedDevices: Number(userData.total_managed_devices ?? userData.total_device ?? 0),
            activeDevices: Number(userData.active_devices ?? userData.total_active_device ?? 0),
            inactiveDevices: Number(userData.inactive_devices ?? userData.total_inactive_device ?? 0),
            profilePicture: userData.profile_picture_url ?? undefined,
            status_name: userData.status_name ?? undefined,
            managedAddPermissionIds: assignedPermissionIds.filter(pId => allPermissions.some(ap => ap.permission_id === pId && ap.permission_name.startsWith('add_'))),
            managedModifyPermissionIds: assignedPermissionIds.filter(pId => allPermissions.some(ap => ap.permission_id === pId && ap.permission_name.startsWith('modify_'))),
            managedDeletePermissionIds: assignedPermissionIds.filter(pId => allPermissions.some(ap => ap.permission_id === pId && ap.permission_name.startsWith('delete_'))),
            viewPermissionIds: assignedPermissionIds.filter(pId => allPermissions.some(ap => ap.permission_id === pId && ap.permission_name.startsWith('view_'))),
            devices: [], // Devices will be fetched in a separate useEffect
            assignedDevices: [],
            allPermissionIds: assignedPermissionIds,
          };

          setUser(prev => ({ ...(prev || {} as UserDetailData), ...formattedUserData } as UserDetailData));

          resetGeneral({
            firstName: formattedUserData.firstName,
            lastName: formattedUserData.lastName,
            email: formattedUserData.email,
            username: formattedUserData.username,
            organizationId: formattedUserData.organizationId,
            facilityId: formattedUserData.facilityId,
            statusId: formattedUserData.statusId,
            status: formattedUserData.status_name,
          });

          setSelectedRoleId(formattedUserData.roleId || null);
          setSelectedPermissionIds(formattedUserData.allPermissionIds || []);

          if (formattedUserData.roleId !== 0) {
            resetRolesPermissions({
              roleId: formattedUserData.roleId,
              managedAdd: formattedUserData.managedAddPermissionIds?.map(pId => ({
                value: pId,
                label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
              })) || [],
              managedModify: formattedUserData.managedModifyPermissionIds?.map(pId => ({
                value: pId,
                label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
              })) || [],
              managedDelete: formattedUserData.managedDeletePermissionIds?.map(pId => ({
                value: pId,
                label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
              })) || [],
              viewPermissions: formattedUserData.viewPermissionIds?.map(pId => ({
                value: pId,
                label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
              })) || [],
            });
          } else {
            resetRolesPermissions({ roleId: 0, managedAdd: [], managedModify: [], managedDelete: [], viewPermissions: [] });
          }

        } else {
          setError("Failed to fetch user details.");
          showErrorToast("Error", userDetailsRes.message || "Something went wrong while fetching user details.");
          setLoading(false); // Stop loading on error
        }
      } catch (err: any) {
        console.error("Error fetching user details or permissions:", err);
        setError("Failed to fetch user details.");
        showErrorToast(
          "Error",
          err?.response?.data?.message || "Something went wrong while fetching user details or permissions.",
        );
        setLoading(false); // Stop loading on error
      }
    };

    loadCoreUserDetails();

  }, [id, allPermissions, resetGeneral, resetRolesPermissions]);

  // Reset general after user & org loaded
  useEffect(() => {
    if (user && organizations.length > 0) {
      resetGeneral({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        organizationId: user.organizationId,
        facilityId: '',
      });
    }
  }, [user, organizations, resetGeneral]);

  // After facilities load, set facilityId if valid
  useEffect(() => {
    if (facilities.length > 0 && user?.facilityId) {
      const facilityExists = facilities.some(f => f.value === user.facilityId);
      if (facilityExists) {
        resetGeneral(prev => ({ ...prev, facilityId: user.facilityId }));
      } else {
        resetGeneral(prev => ({ ...prev, facilityId: '' }));
      }
    }
  }, [facilities, user?.facilityId, resetGeneral]);

  // --- 3. Fetch User Devices and handle socket updates ---
  useEffect(() => {
    // Ensure user object (specifically user.id) is available before fetching devices
    // and that allAvailableDevices are loaded for the assignment dropdowns to work correctly.
    if (!id || !user?.id || allAvailableDevices.length === 0) {
      return; // Wait for user details and all available devices to be loaded
    }

    const loadUserDevices = async () => {
      try {
        const res: GetUserDevicesApiResponse = await fetchUserDevices(id);

        if (res.success && res.data?.users) {
          const formattedDevices: UserDevice[] = res.data.users.map(d => ({
            device_id: d.device_id,
            hardware_id: d.hardware_id,
            status: d.status_name,
            mode: d.mode_name,
            region: d.region_name,
            city: d.city_name,
            organization_name: d.org_name,
            facility_name: d.facility_name,
          }));

          const active = formattedDevices.filter(d => d.status.toLowerCase() === 'active').length;
          const inactive = formattedDevices.length - active;

          setUser(prevUser => {
            if (!prevUser) return null;
            return {
              ...prevUser,
              devices: formattedDevices,
              assignedDevices: formattedDevices.map(d => d.device_id),
              totalManagedDevices: formattedDevices.length,
              activeDevices: active,
              inactiveDevices: inactive,
            };
          });
          // Initialize selected devices for the remove dropdown with currently assigned devices
          setSelectedDevicesToRemove(formattedDevices.map(d => ({ value: d.device_id, label: `${d.device_id} (${d.hardware_id}) - ${d.status}` })));
          setSelectedDevicesToAdd([]); // Clear selected devices to add
        } else {
          showErrorToast("Error", res.message || "Failed to fetch user devices.");
          setUser(prev => prev ? { ...prev, devices: [], assignedDevices: [] } : null);
        }
      } catch (err: any) {
        console.error("Error fetching user devices:", err);
        showErrorToast("Error", err?.response?.data?.message || "Something went wrong while fetching user devices.");
        setUser(prev => prev ? { ...prev, devices: [], assignedDevices: [] } : null);
      } finally {
        setLoading(false); // Set loading to false once all data (including devices) is fetched
      }
    };

    loadUserDevices();

    const socket = io("http://localhost:5000");
    console.log("Connecting socket for user devices:", id);

    socket.on(
      `user_device_update_${id}`,
      (updatedDevice: UserDevice) => {
        console.log("Real-time user device update:", updatedDevice);
        setUser(prevUser => {
          if (!prevUser) return null;
          const updatedDevices = [...prevUser.devices];

          const existingDeviceIndex = updatedDevices.findIndex(dev => dev.device_id === updatedDevice.device_id);

          if (existingDeviceIndex > -1) {
            updatedDevices[existingDeviceIndex] = updatedDevice;
          } else {
            updatedDevices.push(updatedDevice);
          }

          const active = updatedDevices.filter(d => d.status === 'Active').length;
          const inactive = updatedDevices.length - active;

          return {
            ...prevUser,
            devices: updatedDevices,
            activeDevices: active,
            inactiveDevices: inactive,
            totalManagedDevices: updatedDevices.length,
            assignedDevices: updatedDevices.map(d => d.device_id),
          };
        });
      },
    );

    socket.on("connect_error", (err: any) => {
      console.error("Socket connection error:", err);
    });

    return () => {
      console.log("Disconnecting socket for user devices:", id);
      socket.disconnect();
    };

  }, [id, user?.id, allAvailableDevices]); // Added allAvailableDevices to dependencies for loadUserDevices

  /* Helper to render empty values */
  const show = (v: unknown) =>
    v === null || v === "" || v === undefined ? "—" : String(v);

  const filteredDevices = useMemo(() => {
    if (!user?.devices) return [];
    let tempDevices = user.devices;

    if (searchTerm) {
      tempDevices = tempDevices.filter(device =>
        Object.values(device).some(value =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (filterStatus !== "All") {
      tempDevices = tempDevices.filter(device => device.status.toLowerCase() === filterStatus.toLowerCase());
    }

    return tempDevices;
  }, [user?.devices, searchTerm, filterStatus]);

  const handleExportUserDevices = async () => {
    if (!id || !user?.devices) {
      showErrorToast("Error", "User ID or device data not found for export.");
      return;
    }
    try {
      const headers = ["Device ID", "Hardware ID", "Status", "Mode", "Region", "City", "Organization", "Facility"];
      const rows = filteredDevices.map(device =>
        [device.device_id, device.hardware_id, device.status, device.mode, device.region, device.city, device.organization_name, device.facility_name].join(",")
      );
      const csvContent = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `user_${id}_devices.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccessToast("Success", "User device data exported successfully!");
    } catch (err: any) {
      console.error("Export error:", err);
      showErrorToast(
        "Error",
        err?.response?.data?.message || "Failed to export user device data.",
      );
    }
  };

  const handleEditUser = () => {
    if (user) {
      resetGeneral({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        organizationId: user.organizationId,
        facilityId: user.facilityId,
        statusId: user.statusId,
      });

      setSelectedRoleId(user.roleId || null);
      setSelectedPermissionIds(user.allPermissionIds || []);

      resetRolesPermissions({
        roleId: user.roleId,
        managedAdd: user.managedAddPermissionIds.map(pId => ({
          value: pId,
          label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
        })),
        managedModify: user.managedModifyPermissionIds.map(pId => ({
          value: pId,
          label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
        })),
        managedDelete: user.managedDeletePermissionIds.map(pId => ({
          value: pId,
          label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
        })),
        viewPermissions: user.viewPermissionIds.map(pId => ({
          value: pId,
          label: allPermissions.find(p => p.permission_id === pId)?.permission_name || String(pId)
        })),
      });

      setSelectedDevicesToAdd([]);
      // Initialize with currently assigned devices (these will be removed if selected)
      setSelectedDevicesToRemove([]);
    }
    setShowEditUserModal(true);
  };

  const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !user?.id) return;

    const file = e.target.files[0];
    setProfileUploadLoading(true);
    setProfilePicturePreview(URL.createObjectURL(file));

    try {
      const res = await uploadProfilePicture(user.id, file);
      if (res?.success) {
        setUser(prev => prev ? { ...prev, profilePicture: res.profilePictureUrl } : prev);
        setProfilePicturePreview(undefined);
        showSuccessToast("Success", "Profile picture updated!");
      } else {
        showErrorToast("Error", res?.message || "Could not update picture");
      }
    } catch (error: any) {
      console.error("Upload error:", error);
      showErrorToast("Error", "Error uploading profile picture");
    } finally {
      setProfileUploadLoading(false);
    }
  };

  const handleCloseEditUserModal = () => {
    setShowEditUserModal(false);
    setEditModalActiveTab('general');
  };

  const handleViewPermissions = () => {
    showSuccessToast("View Permissions", "This functionality would display a detailed breakdown of user permissions.");
  };

  const handleViewDevice = (deviceId: string) => {
    window.location.href = `/apps/device/${deviceId}`;
  };

  // --- Edit User Modal Form Submissions ---

  const onSubmitGeneral = async (data: GeneralFormInputs) => {
    if (!id) return;
    setEditUserLoading(true);
    try {
      const payload = {
        username: data.username,
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        organization_id: data.organizationId,
        facility_id: data.facilityId,
        status_id: data.statusId,
        role_id: user?.roleId.toString(),
      };

      if (data.password) {
        (payload as any).password = data.password;
      }

      const res = await updateUserDetails(id, payload);
      if (res.success) {
        showSuccessToast("Success", "Account details updated successfully!");
        setUser(prev => prev ? {
          ...prev,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          username: data.username,
          organizationId: data.organizationId,
          facilityId: data.facilityId,
          organization: organizations.find(o => o.value === data.organizationId)?.label || prev.organization,
          facility: facilities.find(f => f.value === data.facilityId)?.label || prev.facility,
        } : null);
      } else {
        showErrorToast("Error", res.message || "Failed to update account details.");
      }
    } catch (error: any) {
      console.error("Error saving general details:", error);
      showErrorToast("Error", error?.response?.data?.message || "Failed to update account details.");
    } finally {
      setEditUserLoading(false);
    }
  };

  // --- New function to handle checkbox changes ---
  const handlePermissionChange = (permissionId: number) => {
    setSelectedPermissionIds(prevIds =>
      prevIds.includes(permissionId)
        ? prevIds.filter(id => id !== permissionId)
        : [...prevIds, permissionId]
    );
  };

  // --- Process permissions to group them by entity ---
  const groupedPermissions = useMemo(() => {
    const groups: { [key: string]: { [key: string]: PermissionItem } } = {};
    allPermissions.forEach(p => {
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
  }, [allPermissions]);

  const onSubmitRolesPermissions = async () => {
    if (!id || selectedRoleId === null) {
      showErrorToast("Error", "Role and permissions cannot be empty.");
      return;
    }
    setEditUserLoading(true);
    try {
      const payload = {
        role_id: selectedRoleId,
        permissions: selectedPermissionIds,
      };

      const res = await updateUserPermissions(id, payload);
      if (res.success) {
        showSuccessToast("Success", "Roles and permissions updated successfully!");
        setUser(prev => prev ? {
          ...prev,
          roleId: selectedRoleId,
          role: roles.find(r => r.value === selectedRoleId)?.label || prev.role,
          allPermissionIds: selectedPermissionIds,
        } : null);
      } else {
        showErrorToast("Error", res.message || "Failed to update roles and permissions.");
      }
    } catch (error: any) {
      console.error("Error saving roles/permissions:", error);
      showErrorToast("Error", error?.response?.data?.message || "Failed to update roles and permissions.");
    } finally {
      setEditUserLoading(false);
    }
  };

  // FIXED: Updated onSubmitAssignRemoveDevices function
  const onSubmitAssignRemoveDevices = async () => {
    if (!id || !user) return;
    setEditUserLoading(true);
    try {
      // Get the current assigned device IDs
      const currentlyAssignedDeviceIds = new Set(user.assignedDevices);

      // Get device IDs that are selected for removal
      const devicesToRemoveIds = new Set(selectedDevicesToRemove.map(opt => opt.value as string));

      // Get device IDs that are selected for addition
      const devicesToAddIds = new Set(selectedDevicesToAdd.map(opt => opt.value as string));

      // Calculate final devices list:
      // Start with currently assigned devices, remove those selected for removal, then add new ones
      const finalDevicesSet = new Set<string>();

      // Add currently assigned devices that are NOT selected for removal
      currentlyAssignedDeviceIds.forEach(deviceId => {
        if (!devicesToRemoveIds.has(deviceId)) {
          finalDevicesSet.add(deviceId);
        }
      });

      // Add newly selected devices
      devicesToAddIds.forEach(deviceId => {
        finalDevicesSet.add(deviceId);
      });

      // Convert to array for API payload
      const finalDevicesList = Array.from(finalDevicesSet);

      console.log("Device assignment update:", {
        currentlyAssigned: Array.from(currentlyAssignedDeviceIds),
        toRemove: Array.from(devicesToRemoveIds),
        toAdd: Array.from(devicesToAddIds),
        finalList: finalDevicesList
      });

      const payload = {
        devices: finalDevicesList,
      };

      const res = await updateUserDevices(id, payload);
      if (res.success) {
        showSuccessToast("Success", "Device assignments updated successfully!");

        // Re-fetch user devices to update UI accurately after assignment changes
        const resUpdatedDevices: GetUserDevicesApiResponse = await fetchUserDevices(id);
        if (resUpdatedDevices.success && resUpdatedDevices.data?.users) {
          const formattedUpdatedDevices: UserDevice[] = resUpdatedDevices.data.users.map(d => ({
            device_id: d.device_id,
            hardware_id: d.hardware_id,
            status: d.status_name,
            mode: d.mode_name,
            region: d.region_name,
            city: d.city_name,
            organization_name: d.org_name,
            facility_name: d.facility_name,
          }));
          const active = formattedUpdatedDevices.filter(d => d.status.toLowerCase() === 'active').length;
          const inactive = formattedUpdatedDevices.length - active;

          setUser(prevUser => {
            if (!prevUser) return null;
            return {
              ...prevUser,
              devices: formattedUpdatedDevices,
              assignedDevices: formattedUpdatedDevices.map(d => d.device_id),
              totalManagedDevices: formattedUpdatedDevices.length,
              activeDevices: active,
              inactiveDevices: inactive,
            };
          });

          // Reset the form selections after successful update
          setSelectedDevicesToAdd([]);
          setSelectedDevicesToRemove([]);
        } else {
          showErrorToast("Warning", resUpdatedDevices.message || "Failed to re-fetch devices after update. UI might be out of sync.");
        }
      } else {
        showErrorToast("Error", res.message || "Failed to update device assignments.");
      }
    } catch (error: any) {
      console.error("Error saving device assignments:", error);
      showErrorToast("Error", error?.response?.data?.message || "Failed to update device assignments.");
    } finally {
      setEditUserLoading(false);
    }
  };

  // Options for devices to ADD: All devices NOT currently assigned to this user
  const availableDevicesForAdd = useMemo(() => {
    const assignedDeviceIdsSet = new Set(user?.assignedDevices || []);
    return allAvailableDevices
      .filter(d => !assignedDeviceIdsSet.has(d.device_id))
      .map(d => ({ value: d.device_id, label: `${d.device_id} (${d.hardware_id}) - ${d.status_name}` }));
  }, [user?.assignedDevices, allAvailableDevices]);

  // Options for devices to REMOVE: Only devices currently assigned to this user
  const removableDevicesOptions = useMemo(() => {
    // Get details of assigned devices to show more meaningful labels
    const assignedDeviceDetails = user?.devices.map(d => ({
      value: d.device_id,
      label: `${d.device_id} (${d.hardware_id}) - ${d.status}`
    })) || [];
    return assignedDeviceDetails;
  }, [user?.devices]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  };

  if (error || !user) {
    return (
      <div className="mt-4">
        <Alert variant="danger">
          {error || "User not found."}
        </Alert>
      </div>
    );
  };

  return (
    <Container fluid className="py-4">
      {/* Breadcrumbs and Page Title */}
      <Row className="mb-3">
        <Col xs={12}>
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <Link to='/dashboard'>
              <IconifyIcon
                icon="tabler:home"
                className="fs-3"
              /></Link>{" "} /
            <Link to="/users" className="text-decoration-none text-muted">Users</Link> /
            <h3 className='mb-0 fs-4'>{user.id}</h3>
          </div>
        </Col>
      </Row>

      {/* User Profile Section */}
      <Card className="shadow-sm border-0 rounded-3 mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <div className="d-flex align-items-center mb-3">
                {/* User Avatar */}
                <img
                  src={
                    user?.profilePicture
                      ? `${import.meta.env.VITE_REACT_APP_BACKEND_IMAGE_API}${user.profilePicture}`
                      : "/images/default-avatar.png" // fallback if empty/null
                  }
                  alt="User Avatar"
                  className="rounded-circle me-3"
                  style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                />
                <div>
                  <h4 className="mb-0">{user.firstName} {user.lastName} <span className="badge bg-success ms-2">{user.role}</span></h4>
                  <p className="text-muted mb-1">
                    <small>Last Updated On: {user.last_login_at ? new Date(user.last_login_at).toLocaleString() : '—'}</small>
                  </p>
                  <p className="text-muted mb-1">
                    <small>Status: {user.status_name ? user.status_name : '—'}</small>
                  </p>
                  <p className="text-muted mb-0">
                    <small>{user.username}</small>
                  </p>
                </div>
              </div>
              <Button variant="outline-primary" size="sm" onClick={handleViewPermissions}>
                View Permissions
              </Button>
            </Col>
            <Col md={6} className="text-md-end">
              <div className="d-flex justify-content-md-end align-items-center gap-3 mb-3">
                <Button variant="primary" onClick={handleEditUser}>
                  Edit User
                </Button>
                <Button variant="outline-primary" onClick={handleExportUserDevices}>
                  Export Data <IconifyIcon icon="flowbite:download-solid" className="ms-2" />
                </Button>
              </div>
              <div className="d-flex justify-content-md-end align-items-center gap-3 text-muted small">
                <span className="d-flex align-items-center">
                  <IconifyIcon icon="tabler:mail" className="me-1" /> {show(user.email)}
                </span>
                <span className="d-flex align-items-center">
                  <IconifyIcon icon="tabler:calendar" className="me-1" /> {new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
                </span>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Summary Cards */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <h6 className="text-muted fw-semibold mb-1">Organization</h6>
              <h4 className="fw-bold mb-0">{show(user.organization)}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <h6 className="text-muted fw-semibold mb-1">Facility</h6>
              <h4 className="fw-bold mb-0">{show(user.facility)}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <h6 className="text-muted fw-semibold mb-1">Total Managed Devices</h6>
              <h4 className="fw-bold mb-0">{show(user.totalManagedDevices)}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <h6 className="text-muted fw-semibold mb-1">Active Devices</h6>
              <h4 className="fw-bold mb-0 text-success">{show(user.activeDevices)}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <h6 className="text-muted fw-semibold mb-1">Inactive Devices</h6>
              <h4 className="fw-bold mb-0 text-danger">{show(user.inactiveDevices)}</h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Devices Table Section */}
      <Card className="shadow-sm border-0 rounded-3">
        <Card.Header className="d-flex justify-content-between align-items-center bg-light">
          <h5 className="mb-0">Devices</h5>
          <div className="d-flex align-items-center gap-2">
            <Form.Control
              type="text"
              placeholder="Search..."
              className="w-auto"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="dropdown-basic">
                <IconifyIcon icon="tabler:filter" className="me-2" /> Filter
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setFilterStatus("All")}>All</Dropdown.Item>
                <Dropdown.Item onClick={() => setFilterStatus("Active")}>Active</Dropdown.Item>
                <Dropdown.Item onClick={() => setFilterStatus("Inactive")}>Inactive</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <Button variant="outline-primary" onClick={handleExportUserDevices}>
              Export Data <IconifyIcon icon="flowbite:download-solid" className="ms-2" />
            </Button>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          <Table responsive striped hover className="mb-0 small text-center">
            <thead className="table-light">
              <tr>
                <th>Device ID</th>
                <th>Status</th>
                <th>Mode</th>
                <th>Region</th>
                <th>City</th>
                <th>Organization</th>
                <th>Facility</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.length === 0 ? (
                <tr><td colSpan={8}>No devices found.</td></tr>
              ) : (
                filteredDevices.map((device, index) => (
                  <tr key={device.device_id + index}>
                    <td>{show(device.hardware_id)}</td>
                    <td>
                      <span className={`badge bg-${device.status === 'Active' ? 'success' : 'danger'}`}>
                        {show(device.status)}
                      </span>
                    </td>
                    <td>{show(device.mode)}</td>
                    <td>{show(device.region)}</td>
                    <td>{show(device.city)}</td>
                    <td>{show(device.organization_name)}</td>
                    <td>{show(device.facility_name)}</td>
                    <td>
                      <Button variant="primary" size="sm" onClick={() => handleViewDevice(device.device_id)}>
                        View Device
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Edit User Modal */}
      <Modal show={showEditUserModal} onHide={handleCloseEditUserModal} size="xl" centered>
        <ModalHeader closeButton>
          <h4 className="modal-title">Edit User</h4>
        </ModalHeader>
        <ModalBody>
          <Row>
            {/* Left Nav Tabs */}
            <Col md={3} className="border-end">
              <Nav variant="pills" className="flex-column">
                <Nav.Item>
                  <Nav.Link eventKey="general" active={editModalActiveTab === 'general'} onClick={() => setEditModalActiveTab('general')}>
                    General
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="rolesPermissions" active={editModalActiveTab === 'rolesPermissions'} onClick={() => setEditModalActiveTab('rolesPermissions')}>
                    Roles & Permissions
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="assignRemoveDevices" active={editModalActiveTab === 'assignRemoveDevices'} onClick={() => setEditModalActiveTab('assignRemoveDevices')}>
                    Assign & Remove Devices
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Col>

            {/* Right Tab Content */}
            <Col md={9}>
              <Tab.Content>
                {/* General Tab Content */}
                <Tab.Pane eventKey="general" active={editModalActiveTab === 'general'}>
                  <h5 className="mb-4">Edit {user.firstName}'s Account details</h5>
                  <Form onSubmit={handleSubmitGeneral(onSubmitGeneral)}>
                    <div className="d-flex align-items-center mb-4">
                      <img
                        src={
                          user?.profilePicture
                            ? `${import.meta.env.VITE_REACT_APP_BACKEND_IMAGE_API}${user.profilePicture}`
                            : "/images/default-avatar.png" // fallback if empty/null
                        }

                        alt="User Avatar"
                        className="rounded-circle me-3"
                        style={{ width: '80px', height: '80px', objectFit: 'cover', border: profileUploadLoading ? "2px dashed #0d6efd" : undefined }}
                      />
                      <div>
                        <label htmlFor="profile-picture-upload" className="btn btn-outline-primary btn-sm me-2 mb-2">
                          {profileUploadLoading ? (
                            <>
                              <Spinner animation="border" size="sm" />
                              <span className="ms-2">Uploading...</span>
                            </>
                          ) : (
                            "Change Picture"
                          )}
                        </label>
                        <input
                          id="profile-picture-upload"
                          type="file"
                          className="d-none"
                          accept="image/*"
                          onChange={handleProfilePictureChange}
                          disabled={profileUploadLoading}
                        />
                        <Button variant="outline-danger" size="sm" disabled={profileUploadLoading}>
                          <IconifyIcon icon="tabler:trash" />
                        </Button>
                      </div>
                    </div>

                    <Row className="mb-3">
                      <Col md={6}>
                        <Form.Group controlId="firstNameGeneral" className="mb-3">
                          <Form.Label>First Name</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="First Name"
                            {...registerGeneral('firstName', { required: 'First Name is required' })}
                          />
                          {errorsGeneral.firstName && <small className="text-danger">{errorsGeneral.firstName.message}</small>}
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group controlId="lastNameGeneral" className="mb-3">
                          <Form.Label>Last Name</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Last Name"
                            {...registerGeneral('lastName', { required: 'Last Name is required' })}
                          />
                          {errorsGeneral.lastName && <small className="text-danger">{errorsGeneral.lastName.message}</small>}
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row className="mb-3">
                      <Col md={6}>
                        <Form.Group controlId="emailGeneral" className="mb-3">
                          <Form.Label>Email</Form.Label>
                          <Form.Control
                            type="email"
                            placeholder="Email"
                            {...registerGeneral('email', { required: 'Email is required', pattern: /^\S+@\S+$/i })}
                          />
                          {errorsGeneral.email && <small className="text-danger">{errorsGeneral.email.message}</small>}
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group controlId="passwordGeneral" className="mb-3">
                          <Form.Label>Password</Form.Label>
                          <Form.Control
                            type="password"
                            placeholder="********"
                            {...registerGeneral('password')}
                          />
                          <small className="text-muted">Leave blank to keep current password</small>
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row className="mb-4">
                      <Col md={6}>
                        <Form.Group controlId="usernameGeneral" className="mb-3">
                          <Form.Label>Username</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Username"
                            {...registerGeneral('username', { required: 'Username is required' })}
                          />
                          {errorsGeneral.username && <small className="text-danger">{errorsGeneral.username.message}</small>}
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group controlId="organizationGeneral" className="mb-3">
                          <Form.Label>Organization</Form.Label>
                          <Form.Select {...registerGeneral('organizationId', { required: 'Organization is required' })}>
                            <option value="">Select Organization</option>
                            {organizations.map(org => (
                              <option key={org.value} value={org.value}>{org.label}</option>
                            ))}
                          </Form.Select>
                          {errorsGeneral.organizationId && <small className="text-danger">{errorsGeneral.organizationId.message}</small>}
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row className="mb-4">
                      <Col md={6}>
                        <Form.Group controlId="facilityGeneral" className="mb-3">
                          <Form.Label>Facility</Form.Label>
                          <Form.Select {...registerGeneral('facilityId', { required: 'Facility is required' })}>
                            <option value="">Select Facility</option>
                            {facilities.map(fac => (
                              <option key={fac.value} value={fac.value}>{fac.label}</option>
                            ))}
                          </Form.Select>
                          {errorsGeneral.facilityId && <small className="text-danger">{errorsGeneral.facilityId.message}</small>}
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group controlId="statusGeneral" className="mb-3">
                          <Form.Label>Status</Form.Label>
                          <Form.Select {...registerGeneral('statusId', { required: 'Status is required' })}>
                            <option value="">Select Status</option>
                            <option value="1">Active</option>
                            <option value="2">InActive</option>
                          </Form.Select>
                          {errorsGeneral.statusId && <small className="text-danger">{errorsGeneral.statusId.message}</small>}
                        </Form.Group>
                      </Col>
                    </Row>

                    <div className="text-start">
                      <Button variant="primary" type="submit" disabled={editUserLoading}>
                        {editUserLoading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Saving...
                          </>
                        ) : (
                          'Save changes'
                        )}
                      </Button>
                    </div>
                  </Form>
                </Tab.Pane>

                {/* Roles & Permissions Tab Content */}
                <Tab.Pane eventKey="rolesPermissions" active={editModalActiveTab === 'rolesPermissions'}>
                  <h5 className="mb-4">Edit {user.firstName}'s Account details</h5>
                  <Form onSubmit={(e) => { e.preventDefault(); onSubmitRolesPermissions(); }}>
                    <Form.Group className="mb-4" controlId="editRole">
                      <Form.Label>Edit Role</Form.Label>
                      <Form.Select
                        value={selectedRoleId || ''}
                        onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                      >
                        <option value="">Select Role</option>
                        {roles.map(role => (
                          <option key={role.value} value={role.value}>{role.label}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>

                    <h6 className="mb-3">Edit Permissions</h6>
                    <Row className="mb-4">
                      {Object.keys(groupedPermissions).map(entity => (
                        <Col md={3} key={entity}>
                          <Card className="border-0">
                            <Card.Body>
                              <h6 className="text-capitalize mb-3">{entity.replace(/_/g, ' ')}</h6>
                              {Object.keys(groupedPermissions[entity]).map(action => {
                                const permission = groupedPermissions[entity][action];
                                const isChecked = selectedPermissionIds.includes(permission.permission_id);
                                return (
                                  <Form.Check
                                    key={permission.permission_id}
                                    type="checkbox"
                                    id={`permission-${permission.permission_id}`}
                                    label={action.charAt(0).toUpperCase() + action.slice(1)} // Capitalize first letter
                                    checked={isChecked}
                                    onChange={() => handlePermissionChange(permission.permission_id)}
                                  />
                                );
                              })}
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                    <div className="text-start">
                      <Button variant="primary" type="submit" disabled={editUserLoading}>
                        {editUserLoading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Saving...
                          </>
                        ) : (
                          'Save changes'
                        )}
                      </Button>
                    </div>
                  </Form>
                </Tab.Pane>

                {/* Assign & Remove Devices Tab Content */}
                <Tab.Pane eventKey="assignRemoveDevices" active={editModalActiveTab === 'assignRemoveDevices'}>
                  <h5 className="mb-4">Edit {user.firstName}'s Device Assignments</h5>
                  <Form onSubmit={handleSubmitAssignRemoveDevices(onSubmitAssignRemoveDevices)}>
                    {/* Assign New Devices */}
                    <Card className="mb-4 border">
                      <Card.Body>
                        <h6 className="mb-3">Assign new devices</h6>
                        <Form.Group controlId="selectAssignDevice" className="mb-3">
                          <Form.Label>Select Devices to Add</Form.Label>
                          <Select
                            isMulti
                            options={availableDevicesForAdd}
                            value={selectedDevicesToAdd}
                            onChange={(val) => setSelectedDevicesToAdd(val as SelectOption[])}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            placeholder="Select Devices to Add"
                          />
                        </Form.Group>
                      </Card.Body>
                    </Card>

                    {/* Remove Assigned Devices */}
                    <Card className="mb-4 border">
                      <Card.Body>
                        <h6 className="mb-3">Remove assigned devices</h6>
                        <Form.Group controlId="selectRemoveDevice" className="mb-3">
                          <Form.Label>Select Devices to Remove</Form.Label>
                          <Select
                            isMulti
                            options={removableDevicesOptions}
                            value={selectedDevicesToRemove}
                            onChange={(val) => setSelectedDevicesToRemove(val as SelectOption[])}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            placeholder="Select Devices to Remove"
                          />
                        </Form.Group>
                      </Card.Body>
                    </Card>

                    <div className="text-start">
                      <Button variant="primary" type="submit" disabled={editUserLoading}>
                        {editUserLoading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Saving...
                          </>
                        ) : (
                          'Save changes'
                        )}
                      </Button>
                    </div>
                  </Form>
                </Tab.Pane>
              </Tab.Content>
            </Col>
          </Row>
        </ModalBody>
      </Modal>
    </Container>
  );
}
