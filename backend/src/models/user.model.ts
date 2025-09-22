import logger from "../services/logger";
// src/models/user.model.ts
import bcrypt from "bcrypt";
import { query } from "../db/index.js"; // Assuming '../db/index.ts' provides a typed 'query' function
import { ApiError } from "../utils/ApiError.js";
import {
  allUserDevicesQuery,
  getUserRolesQuery,
  allUsersQuery,
  userDetailsQuery,
  getUserPermissions,
  getPermissions,
  countRolesQuery,
  countRoleDevicesQuery,
  totalActiveDevicesQuery,
  totalInactiveDevicesQuery,
} from "../utils/queryHelper.js";
import { RegisterUserServiceParams } from "../services/user.service.js";
import { sendEmail } from "../services/emailService.js";
import { encodeBase64 } from "../utils/helper.js";
import config from "../config/index.js";
import {
  getTotalCount,
  getTotalEntityCount,
  getTotalRoleCount,
  getTotalRoleDeviceCount,
} from "./dashboard.model";

// --- Interfaces for Data Structures ---

interface Role {
  id: string; // Assuming UUID or string ID for role_id
  name: string;
}

export interface User {
  id: string; // User ID (e.g., UUID)
  name: string;
  username: string;
  email: string;
  password_hash: string; // Only returned by findUserByUsername for authentication
  role_id: string;
  created_at: Date;
  // updated_at: Date; // Add if you have this column in your users table
}

// User data returned *without* password_hash for public/safe use
export interface PublicUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role_id: string;
  created_at: Date;
  // updated_at: Date;
}

// --- Model Functions ---

export interface UserDetails {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  organization_id: string;
  facility_id: string;
  role_id: string;
}

export const createUser = async (
  name: string,
  username: string,
  email: string,
  plain_password: string,
  role_name: string,
): Promise<PublicUser> => {
  // Check if role exists
  const roleRes = await query<Role>(
    "SELECT id, name FROM roles WHERE name = $1",
    [role_name],
  );

  if (roleRes.rows.length === 0) {
    throw new ApiError(
      404,
      `Role '${role_name}' not found.`,
    );
  }

  const roleId = roleRes.rows[0].id;

  // Hash password
  const saltRound = 10;
  const passwordHash = await bcrypt.hash(
    plain_password,
    saltRound,
  );

  const text = `INSERT INTO users (name, username, email, password_hash, role_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, username, email, role_id, created_at;
  `;

  const values = [
    name,
    username,
    email,
    passwordHash,
    roleId,
  ];

  try {
    const res = await query<PublicUser>(text, values);
    return res.rows[0];
  } catch (err: any) {
    // Type 'any' for the caught error to access 'code', 'detail', 'stack'
    // PostgreSQL unique violation error code
    if (err.code === "23505" && err.detail) {
      if (err.detail.includes("username")) {
        throw new ApiError(409, "Username already exists."); // Use ApiError for consistency
      }
      if (err.detail.includes("email")) {
        throw new ApiError(
          409,
          "Email already registered.",
        ); // Use ApiError for consistency
      }
    }
    logger.error(
      "Error creating user: %s",
      err.stack || err.message,
    );
    throw new ApiError(
      500,
      "Failed to create user due to an unexpected error.",
    ); // Generic error for other cases
  }
};

export const findUserByUsername = async (
  username: string,
): Promise<User | null> => {
  const text = `SELECT id, name, username, email, password_hash, role_id, created_at FROM user WHERE username = $1`;
  const values = [username];

  try {
    const res = await query<User>(text, values);
    return res.rows[0] || null; // Returns user object or null
  } catch (err: any) {
    logger.error(
      "Error finding user by username: %s",
      err.stack || err.message,
    );
    throw new ApiError(
      500,
      "Failed to retrieve user by username.",
    ); // Consistent ApiError
  }
};

export const findUserById = async (
  id: string,
): Promise<PublicUser | null> => {
  const text = `SELECT ua.user_id,ua.username, ua.is_verified, ua.created_at,u.role_id FROM user_authentication ua LEFT JOIN users u ON ua.user_id = u.user_id WHERE ua.user_id = $1`;
  const values = [id];

  try {
    const res = await query<PublicUser>(text, values);
    return res.rows[0] || null;
  } catch (err: any) {
    logger.error(
      "Error finding user by ID: %s",
      err.stack || err.message,
    );
    throw new ApiError(
      500,
      "Failed to retrieve user by ID.",
    ); // Consistent ApiError
  }
};

export const getUserRolesModel = async () => {
  const text = getUserRolesQuery();

  try {
    const res = await query(text);
    return res.rows || null;
  } catch (err: any) {
    logger.error(
      "Error fetching roles: %s",
      err.stack || err.message,
    );
    throw new ApiError(500, "Failed to retrieve roles"); // Consistent ApiError
  }
};

export const getAllUsersModel = async ({
  page = 1,
  perPage = 10,
  role_id = 0,
}) => {
  const offset = (page - 1) * perPage;

  // total count
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) from (${allUsersQuery(role_id)})`,
  );
  const totalItems = Number(cnt[0].count);

  // page results
  const { rows } = await query(
    `
    ${allUsersQuery(role_id)}
    LIMIT  $1
    OFFSET $2
    `,
    [perPage, offset],
  );

  return {
    users: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllUserDevicesModel = async ({
  page = 1,
  perPage = 10,
  userId,
}: {
  page: number;
  perPage: number;
  userId: string;
}) => {
  const offset = (page - 1) * perPage;

  // total count
  const { rows: cnt } = await query<{ count: string }>(
    `SELECT COUNT(*) from (${allUserDevicesQuery()})`,
    [userId],
  );
  const totalItems = Number(cnt[0].count);

  // page results
  const { rows } = await query(
    `
    ${allUserDevicesQuery()}
    LIMIT  $2
    OFFSET $3
    `,
    [userId, perPage, offset],
  );

  return {
    users: rows,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / perPage) || 1,
      currentPage: page,
      perPage,
    },
  };
};

export const getUserDetailsModel = async (
  userId: string,
) => {
  const { rows } = await query(`${userDetailsQuery()}`, [
    userId,
  ]);

  return rows.length > 0 ? rows[0] : null;
};

export const getAllExportUsersModel = async ({
  role_id = 0,
}) => {
  let sqlQuery = allUsersQuery(role_id);
  const { rows } = await query(sqlQuery);

  return rows;
};

export const getAllExportUserDevicesModel = async (
  userId: string,
) => {
  // page results
  const { rows } = await query(`${allUserDevicesQuery()}`, [
    userId,
  ]);

  return rows;
};

const storeUserAuthData = async (
  id: string,
  username: string,
  password?: string,
) => {
  const columns = [
    "user_id",
    "username",
    "is_verified",
    "created_at",
    "last_updated_at",
  ];
  const valuePlaceholders = [
    "$1",
    "$2",
    false,
    "NOW()",
    "NOW()",
  ];
  const values = [id, username];

  if (password) {
    columns.push("password");
    valuePlaceholders.push("$3");
    values.push(password);
  }
  const insertSql = `
    INSERT INTO user_authentication (${columns.join(",")})
    VALUES (${valuePlaceholders.join(",")})
  `;
  await query(insertSql, values);
};

const updateUserAuthData = async (
  id: string,
  username: string,
  password: string,
) => {
  let orderNo = 1;
  let sqlParams = [username];

  let insertSql = `
    UPDATE user_authentication SET username = $${orderNo++}, last_updated_at = now() `;

  if (password) {
    sqlParams.push(password);
    insertSql = insertSql + ` , password = $${orderNo++} `;
  }

  insertSql += ` WHERE user_id = $${orderNo++} `;

  sqlParams.push(id);

  await query<UserDetails>(insertSql, sqlParams);
};

export const registerUserModel = async ({
  username,
  first_name,
  last_name,
  email,
  organization_id,
  facility_id,
  role_id,
  permissions,
}: RegisterUserServiceParams & {
  permissions: number[];
}): Promise<UserDetails> => {
  const normalized = email.trim().toLowerCase();

  // 1️⃣ lookup – case‑insensitive
  const lookupSql = `
    SELECT
      user_id         AS id,
      first_name,
      email
    FROM users
    WHERE LOWER(email) = $1
    LIMIT 1;
  `;
  const existing = await query<UserDetails>(lookupSql, [
    normalized,
  ]);
  if (existing.rows.length) return existing.rows[0];

  // 2️⃣ insert new
  const insertSql = `
    INSERT INTO users (role_id, organization_id, facility_id, first_name, last_name, email, created_at, last_updated_at, is_deleted, profile_picture_url, permissions)
    VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW(), false,'', $7)
    RETURNING
      user_id         AS id,
      first_name,
      email,
      created_at,
      last_updated_at;
  `;
  const { rows } = await query<UserDetails>(insertSql, [
    role_id,
    organization_id,
    facility_id,
    first_name,
    last_name,
    email,
    permissions.join(","),
  ]);

  storeUserAuthData(rows[0].id, username);

  return rows[0];
};

export const setPasswordModel = async ({
  username,
  email,
  password,
}: {
  username: string;
  email: string;
  password: string;
}) => {
  const normalized = email.trim().toLowerCase();

  // 2️⃣ insert new
  const updateQuery = `
    UPDATE user_authentication SET password = $1 WHERE username = $2`;
  await query(updateQuery, [password, username]);
};

export const updateUserModel = async ({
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
}: RegisterUserServiceParams & {
  user_id: string;
  status_id: string;
  password: string;
}): Promise<UserDetails> => {
  const normalized = email.trim().toLowerCase();

  // 2️⃣ insert new
  const insertSql = `
    UPDATE users 
    SET 
      role_id = $1,
      organization_id = $2, 
      facility_id = $3, 
      first_name = $4, 
      last_name = $5, 
      email = $6, 
      last_updated_at = now(),
      status_id = $7
    WHERE user_id = $8
  `;

  const { rows } = await query<UserDetails>(insertSql, [
    role_id,
    organization_id,
    facility_id,
    first_name,
    last_name,
    email,
    status_id,
    user_id,
  ]);

  updateUserAuthData(user_id, username, password);

  return rows[0];
};

export const updateUserPermissionsModel = async ({
  permissions,
  user_id,
  role_id,
}: {
  permissions: Array<number>;
  user_id: string;
  role_id: string;
}) => {
  await query(
    `UPDATE users SET role_id = $1 WHERE user_id = $2`,
    [role_id, user_id],
  );

  if (permissions.length > 0) {
    const updateSql = `UPDATE users SET permissions = $1 WHERE user_id = $2`;

    await query(updateSql, [
      permissions.join(","),
      user_id,
    ]);
  }
};

export const getUserPermissionsModel = async (
  userId: string,
) => {
  const { rows } = await query(getUserPermissions(), [
    userId,
  ]);

  return rows.length > 0 ? rows[0] : "";
};

export const getPermissionsModel = async () => {
  const { rows } = await query(getPermissions());

  return rows;
};

export const updateUserDevicesModel = async ({
  devices,
  user_id,
}: {
  devices: Array<string>;
  user_id: string;
}) => {
  const deleteQuery = `DELETE FROM device_user WHERE user_id = $1`;

  await query(deleteQuery, [user_id]);

  if (devices.length > 0) {
    for (let i = 0; i < devices.length; i++) {
      const insertSql = `INSERT INTO device_user (user_id, device_id) VALUES ($1, $2)`;

      await query(insertSql, [user_id, devices[i]]);
    }
  }
};

export const updateUserProfilePictureModel = async ({
  filePath,
  userId,
}: {
  filePath: string;
  userId: string;
}) => {
  const updateQuery = `UPDATE users SET profile_picture_url = $1 WHERE user_id = $2`;

  await query(updateQuery, [filePath, userId]);
};

export const inviteUserModel = async ({
  emails,
}: {
  emails: string[];
}) => {
  for (let i = 0; i < emails.length; i++) {
    const insertSql = `INSERT INTO user_invites (email) VALUES ($1)`;

    await query(insertSql, [emails[i]]);

    const htmlContent = `Click<a href='${
      config.frontEndURL
    }/domain/invite/${encodeBase64(
      emails[i],
    )}/${encodeBase64(
      new Date().getTime().toString(),
    )}'>Here</a> to register yourself`;

    sendEmail({
      to: emails[i],
      subject: "Invitation for Registration",
      text: "Please register yourself",
      html: htmlContent,
    });
  }
};

export const registerInvitedUserModel = async ({
  username,
  first_name,
  last_name,
  email,
  password,
}: {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}) => {
  const insertSql = `
    INSERT INTO users (first_name, last_name, email, created_at, last_updated_at, is_deleted, profile_picture_url)
    VALUES ($1, $2, $3, NOW(), NOW(), false,'')
    RETURNING
      user_id         AS id,
      first_name,
      email,
      created_at,
      last_updated_at;
  `;

  const { rows } = await query(insertSql, [
    first_name,
    last_name,
    email,
  ]);

  storeUserAuthData(rows[0].id, username, password);

  return rows[0];
};

export const verifyOTPUserModel = async (
  username: string,
  password: string,
) => {
  const sqlQuery = `SELECT * FROM user_authentication as ua WHERE ua.username = $1 AND ua.password = $2`;

  const { rows } = await query(sqlQuery, [
    username,
    password,
  ]);

  return rows.length > 0 ? rows[0].user_id : false;
};

export const hyDroDashboardStats = async () => {
  const stats = {
    totalDevices: await getTotalCount("device"),
    totalActiveDevices: await getTotalEntityCount(
      totalActiveDevicesQuery(),
    ),
    totalInactiveDevices: await getTotalEntityCount(
      totalInactiveDevicesQuery(),
    ),
    totalCategories: await getTotalCount("category"),
    totalSubCategories: await getTotalCount("sub_category"),
    totalVariants: await getTotalCount("variant"),
    totalRegions: await getTotalCount("region"),
    totalFacilities: await getTotalCount("facilities"),
    totalSuperAdmins: await getTotalRoleCount(
      countRolesQuery(),
      1,
    ),
    totalSuperAdminDevices: await getTotalRoleDeviceCount(
      countRoleDevicesQuery(),
      1,
    ),
    totalAdmins: await getTotalRoleCount(
      countRolesQuery(),
      2,
    ),
    totalAdminDevices: await getTotalRoleDeviceCount(
      countRoleDevicesQuery(),
      2,
    ),
    totalTechs: await getTotalRoleCount(
      countRolesQuery(),
      3,
    ),
    totalTechDevices: await getTotalRoleDeviceCount(
      countRoleDevicesQuery(),
      3,
    ),
    totalAnalysts: await getTotalRoleCount(
      countRolesQuery(),
      4,
    ),
    totalAnalystDevices: await getTotalRoleDeviceCount(
      countRoleDevicesQuery(),
      4,
    ),
  };
  return stats;
};
