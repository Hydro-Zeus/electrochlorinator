// src/services/user.service.ts
import bcrypt from "bcrypt";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { generateToken } from "../utils/helper.js"; // Assuming generateToken is typed in helper.ts
import { createUser, findUserByUsername, User, PublicUser } from "../models/user.model.js"; // Import User and PublicUser interfaces
import { query } from "../db/index.js";

// --- Interfaces for Service Parameters ---

interface LoginParams {
    username: string;
    password: string;
}

interface CreateUserParams {
    name: string;
    username: string;
    email: string;
    plain_password: string;
    role_name: string;
}

// --- Service Functions ---

// export const loginUserService = async ({ username, password }: LoginParams): Promise<ApiResponse<any>> => {
//     // findUserByUsername returns `User | null` which includes password_hash
//     const user: User | null = await findUserByUsername(username);

//     if (!user) {
//         throw new ApiError(401, "Invalid username or password");
//     }

//     // Compare the provided password with the hashed password from the database
//     const isMatch: boolean = await bcrypt.compare(password, user.password_hash);
//     if (!isMatch) {
//         throw new ApiError(401, "Invalid username or password");
//     }

//     // Generate JWT token
//     // Assuming generateToken expects an object with at least 'id' and 'role_id'
//     const token: string = generateToken({ id: user.id, role_id: user.role_id });

//     // Remove sensitive data (password_hash) before returning user object
//     // Using object destructuring to create a new object without password_hash
//     const { password_hash, ...safeUser }: User = user;

//     // Return a successful API response with safe user data and token
//     return new ApiResponse(200, { user: safeUser, token }, "Login successful");
// };


export const loginUserService = async (
  { username, password }: LoginParams
): Promise<ApiResponse<any>> => {
  const text = `
    SELECT user_id, password      -- plain pwd (⚠️ hashing strongly advised)
    FROM   user_authentication
    WHERE  username = $1
      AND  password = $2          -- direct match
      AND  is_verified = TRUE     -- optional extra check
    LIMIT 1;
  `;

  const { rows } = await query<{ user_id: string }>(text, [username, password]);

  if (rows.length === 0) {
    throw new ApiError(401, "Invalid username or password");
  }

  const token = generateToken({ id: rows[0].user_id });

  return new ApiResponse(200, { token }, "Login successful");
};



export const createUserService = async ({ name, username, email, plain_password, role_name }: CreateUserParams): Promise<ApiResponse<any>> => {
    // createUser returns `PublicUser` (which already excludes password_hash)
    const user: PublicUser = await createUser(name, username, email, plain_password, role_name);

    // Return a successful API response with the newly created user data
    return new ApiResponse(201, { user }, "User registered successfully");
};