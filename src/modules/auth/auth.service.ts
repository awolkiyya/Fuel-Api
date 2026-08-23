import prisma from "../../config/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { RegisterInput, AuthResponse } from "./auth.types";

import { Role } from "../../rules/roles";
import { ROLE_PERMISSIONS } from "../../rules/role.permissions";

import { userResource } from "../users/user.resource";
import { checkLoginLock, recordFailedLogin, resetLoginAttempts } from "./loginSecurity.service";

// =========================================================
// JWT CONFIGURATION
// =========================================================

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is not configured");
}

/*
 * Access-token lifetime.
 *
 * jsonwebtoken accepts a number in seconds.
 *
 * 15 minutes = 900 seconds.
 *
 * Keeping this as a number avoids the TypeScript
 * `expiresIn` StringValue overload problem.
 */
const JWT_ACCESS_TOKEN_EXPIRES_IN = 15 * 60;


// =========================================================
// REGISTER USER
// =========================================================

export const registerUser = async (
  data: RegisterInput
): Promise<AuthResponse> => {

  // -------------------------------------------------------
  // Check whether user already exists
  // -------------------------------------------------------

  const existingUser = await prisma.user.findUnique({
    where: {
      phone: data.phone,
    },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }


  // -------------------------------------------------------
  // Hash password
  // -------------------------------------------------------

  const hashedPassword = await bcrypt.hash(
    data.password,
    10
  );


  // -------------------------------------------------------
  // Create user
  // -------------------------------------------------------

  const user = await prisma.user.create({
    data: {
      full_name: data.full_name,
      phone: data.phone,
      email: data.email,
      password: hashedPassword,

      // Default role for self-registration
      role: "driver",
    },
  });


  // -------------------------------------------------------
  // Resolve role permissions
  // -------------------------------------------------------

  const role = user.role as Role;

  const permissions =
    ROLE_PERMISSIONS[role] ?? [];


  // -------------------------------------------------------
  // Generate short-lived access token
  // -------------------------------------------------------

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
      permissions,
    },

    JWT_SECRET,

    {
      /*
       * 15 minutes.
       *
       * Previously this was 7 days.
       */
      expiresIn: JWT_ACCESS_TOKEN_EXPIRES_IN,
    }
  );


  // -------------------------------------------------------
  // Return authentication response
  // -------------------------------------------------------

  return {
    user: {
      id: user.id,
      full_name: user.full_name,
      phone: user.phone,
      role: user.role,
      permissions,
    },

    token,
  };
};


export const loginUser = async (data: {
  email: string;
  password: string;
}) => {

  const email =
    data.email.trim().toLowerCase();


  // =======================================================
  // 1. CHECK ACCOUNT LOCK
  // =======================================================

  const lockStatus =
    await checkLoginLock(email);

  if (lockStatus.locked) {

    const error = new Error(
      "Too many failed login attempts. Please try again later."
    );

    (error as any).statusCode = 429;

    throw error;
  }


  // =======================================================
  // 2. FIND USER
  // =======================================================

  const user =
    await prisma.user.findUnique({
      where: {
        email,
      },
    });


  // =======================================================
  // 3. USER NOT FOUND
  // =======================================================

  if (!user) {

    await recordFailedLogin(email);

    throw new Error("Invalid credentials");
  }


  // =======================================================
  // 4. PASSWORD NOT CONFIGURED
  // =======================================================

  if (!user.password) {

    await recordFailedLogin(email);

    throw new Error("Invalid credentials");
  }


  // =======================================================
  // 5. VERIFY PASSWORD
  // =======================================================

  const isMatch =
    await bcrypt.compare(
      data.password,
      user.password
    );


  // =======================================================
  // 6. INVALID PASSWORD
  // =======================================================

  if (!isMatch) {

    const failure =
      await recordFailedLogin(email);


    if (failure.locked) {

      const error = new Error(
        "Too many failed login attempts. Please try again later."
      );

      (error as any).statusCode = 429;

      throw error;
    }


    throw new Error(
      "Invalid credentials"
    );
  }


  // =======================================================
  // 7. SUCCESSFUL LOGIN
  // =======================================================

  await resetLoginAttempts(email);


  // =======================================================
  // 8. RBAC
  // =======================================================

  const role = user.role as Role;

  const permissions =
    ROLE_PERMISSIONS[role] ?? [];


  // =======================================================
  // 9. SHORT-LIVED JWT
  // =======================================================

  const token = jwt.sign(
    {
      id: user.id,
      role,
      permissions,
    },

    JWT_SECRET,

    {
      // 15 minutes
      expiresIn: 15 * 60,
    }
  );


  // =======================================================
  // 10. RESPONSE
  // =======================================================

  return {
    user: userResource({
      ...user,
      permissions,
    }),

    token,
  };
};