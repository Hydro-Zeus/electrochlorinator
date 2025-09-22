import {
  getAllExportUserDevicesModel,
  getAllExportUsersModel,
  getAllUserDevicesModel,
  getAllUsersModel,
  getPermissionsModel,
  getUserDetailsModel,
  getUserPermissionsModel,
  getUserRolesModel,
  inviteUserModel,
  registerInvitedUserModel,
  registerUserModel,
  setPasswordModel,
  updateUserDevicesModel,
  updateUserModel,
  updateUserPermissionsModel,
  updateUserProfilePictureModel,
  UserDetails,
  verifyOTPUserModel,
} from "../models/user.model";
import { ApiError } from "../utils/ApiError";

export interface RegisterUserServiceParams {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  organization_id: string;
  facility_id: string;
  role_id: string;
}

export const getUserRolesService = async () => {
  return await getUserRolesModel();
};

export const getAllUsersService = async ({
  page,
  limit,
  role_id,
}: {
  page: number;
  limit: number;
  role_id: number;
}) => {
  // Map 'limit' from service to 'perPage' for the model for consistency
  return await getAllUsersModel({
    page,
    perPage: limit,
    role_id,
  });
};

export const getAllUserDevicesService = async ({
  page,
  limit,
  userId,
}: {
  page: number;
  limit: number;
  userId: string;
}) => {
  // Map 'limit' from service to 'perPage' for the model for consistency
  return await getAllUserDevicesModel({
    page,
    perPage: limit,
    userId,
  });
};

export const getUserDetailsService = async (
  userId: string,
) => {
  // Map 'limit' from service to 'perPage' for the model for consistency
  return await getUserDetailsModel(userId);
};

export const getAllExportUsersService = async (
  role_id: number,
) => {
  return await getAllExportUsersModel({ role_id });
};

export const getAllExportUserDeviceService = async (
  userId: string,
) => {
  return await getAllExportUserDevicesModel(userId);
};

export const registerUserService = async (
  data: RegisterUserServiceParams & {
    permissions: number[];
  },
): Promise<UserDetails> => {
  const {
    username,
    first_name,
    last_name,
    email,
    organization_id,
    facility_id,
    role_id,
    permissions,
  } = data;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await registerUserModel({
    username,
    first_name,
    last_name,
    email,
    organization_id,
    facility_id,
    role_id,
    permissions,
  });
  return user;
};

export const setPasswordService = async (data: any) => {
  const { username, email, password } = data;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await setPasswordModel({
    username,
    email,
    password,
  });
  return user;
};

export const updateUserService = async (
  data: RegisterUserServiceParams & {
    user_id: string;
    status_id: string;
    password: string;
  },
) => {
  const {
    username,
    first_name,
    last_name,
    email,
    organization_id,
    facility_id,
    role_id,
    password,
    status_id,
    user_id,
  } = data;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await updateUserModel({
    username,
    first_name,
    last_name,
    email,
    organization_id,
    facility_id,
    role_id,
    password,
    status_id,
    user_id,
  });
  return user;
};

export const updateUserPermissionsService = async (data: {
  permissions: Array<number>;
  user_id: string;
  role_id: string;
}) => {
  const { permissions, user_id, role_id } = data;

  if (!permissions) {
    throw new ApiError(400, "Permissions is required");
  }

  await updateUserPermissionsModel({
    permissions,
    user_id,
    role_id,
  });
};

export const getUserPermissionsService = async (
  userId: string,
) => {
  return await getUserPermissionsModel(userId);
};

export const getPermissionsService = async () => {
  return await getPermissionsModel();
};

export const updateUserDevicesService = async (data: {
  devices: Array<string>;
  user_id: string;
}) => {
  const { devices, user_id } = data;

  if (!devices) {
    throw new ApiError(400, "Devices are required");
  }

  await updateUserDevicesModel({
    devices,
    user_id,
  });
};

export const inviteUserService = async (data: {
  emails: string[];
}) => {
  const { emails } = data;

  if (!emails) {
    throw new ApiError(400, "Emails are required");
  }

  await inviteUserModel({
    emails,
  });
};

export const registerInvitedUserService = async (data: {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}) => {
  const {
    username,
    first_name,
    last_name,
    email,
    password,
  } = data;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await registerInvitedUserModel({
    username,
    first_name,
    last_name,
    email,
    password,
  });
};

export const verifyOTPUserService = async ({
  username,
  password,
}: {
  username: string;
  password: string;
}) => {
  return await verifyOTPUserModel(username, password);
};

export const updateUserProfilePictureService = async ({
  filePath,
  userId,
}: {
  filePath: string;
  userId: string;
}) => {
  return await updateUserProfilePictureModel({
    filePath,
    userId,
  });
};
