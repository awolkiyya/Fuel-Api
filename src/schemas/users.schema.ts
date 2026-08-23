import { z } from "zod"

/* =====================================================
   👤 ROLE ENUM
===================================================== */

export const userRoleEnum = z.enum([
  "admin",
  "station_manager",
  "station_staff",
])


/* =====================================================
   ⚧ GENDER ENUM
===================================================== */

export const genderEnum = z.enum([
  "MALE",
  "FEMALE",
  "OTHER",
])


/* =====================================================
   🔐 PASSWORD POLICY
===================================================== */

/**
 * Centralized password validation.
 *
 * Policy:
 * - Minimum 12 characters
 * - Maximum 100 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 *
 * This schema is intentionally shared between:
 * - User creation
 * - Administrative password reset
 */

const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .max(100, "Password is too long")
  .regex(
    /[A-Z]/,
    "Password must contain at least one uppercase letter",
  )
  .regex(
    /[a-z]/,
    "Password must contain at least one lowercase letter",
  )
  .regex(
    /[0-9]/,
    "Password must contain at least one number",
  )
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least one special character",
  )


/* =====================================================
   🧠 CREATE USER
===================================================== */

export const createUserSchema = z.object({

  full_name: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(150, "Full name is too long"),

  phone: z
    .string()
    .trim()
    .min(10, "Phone number is required")
    .max(20, "Phone number is too long"),

  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(255, "Email is too long")
    .optional(),

  password: passwordSchema,

  role: userRoleEnum.default("station_manager"),

  gender: genderEnum.default("MALE"),
})


/* =====================================================
   🧠 UPDATE USER
===================================================== */

export const updateUserSchema = z.object({

  full_name: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(150, "Full name is too long")
    .optional(),

  phone: z
    .string()
    .trim()
    .min(10, "Phone number is required")
    .max(20, "Phone number is too long")
    .optional(),

  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(255, "Email is too long")
    .optional(),

  role: userRoleEnum.optional(),

  status: z
    .enum(["ACTIVE", "INACTIVE"])
    .optional(),

  gender: genderEnum.optional(),
})


/* =====================================================
   🔐 RESET USER PASSWORD
===================================================== */

export const resetUserPasswordSchema = z.object({

  password: passwordSchema,

})


/* =====================================================
   🧠 ID PARAM VALIDATION
===================================================== */

export const idParamSchema = z.object({

  id: z
    .string()
    .trim()
    .min(1, "ID is required"),

})