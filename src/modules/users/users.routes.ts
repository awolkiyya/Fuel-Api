import { Router } from "express";

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resetUserPassword,
} from "./users.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import { validate } from "../../middlewares/validate.middleware";

import {
  createUserSchema,
  updateUserSchema,
  idParamSchema,
  resetUserPasswordSchema,
} from "../../schemas/users.schema";
import { PERMISSIONS, requirePermission } from "../../middlewares/authorization.middleware";

const router = Router();

/**
 * =====================================================
 * USERS
 * =====================================================
 *
 * IMPORTANT:
 *
 * Authentication:
 *   authMiddleware
 *
 * Authorization:
 *   requirePermission(...)
 *
 * Validation:
 *   validate(...)
 *
 * Backend remains the final security authority.
 *
 * =====================================================
 */

/**
 * =====================================================
 * GET ALL USERS
 * =====================================================
 *
 * Requires:
 *
 * system.users.view
 *
 */
router.get(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.SYSTEM_USERS_VIEW,
  ),
  getUsers,
);

/**
 * =====================================================
 * GET USER BY ID
 * =====================================================
 *
 * Requires:
 *
 * system.users.view
 *
 */
router.get(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.SYSTEM_USERS_VIEW,
  ),
  validate(
    idParamSchema,
    "params",
  ),
  getUserById,
);

/**
 * =====================================================
 * CREATE USER
 * =====================================================
 *
 * Requires:
 *
 * system.users.create
 *
 */
router.post(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.SYSTEM_USERS_CREATE,
  ),
  validate(
    createUserSchema,
  ),
  createUser,
);

/**
 * =====================================================
 * UPDATE USER
 * =====================================================
 *
 * Requires:
 *
 * system.users.update
 *
 */
router.put(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.SYSTEM_USERS_UPDATE,
  ),
  validate(
    idParamSchema,
    "params",
  ),
  validate(
    updateUserSchema,
  ),
  updateUser,
);

/**
 * =====================================================
 * RESET USER PASSWORD
 * =====================================================
 *
 * Requires:
 *
 * system.users.update
 *
 * You could create a dedicated permission such as:
 *
 * system.users.password.update
 *
 * later if you want stricter separation.
 *
 */
router.patch(
  "/:id/reset-password",
  authMiddleware,
  requirePermission(
    PERMISSIONS.SYSTEM_USERS_UPDATE,
  ),
  validate(
    idParamSchema,
    "params",
  ),
  validate(
    resetUserPasswordSchema,
  ),
  resetUserPassword,
);

/**
 * =====================================================
 * DELETE USER
 * =====================================================
 *
 * Requires:
 *
 * system.users.delete
 *
 */
router.delete(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.SYSTEM_USERS_DELETE,
  ),
  validate(
    idParamSchema,
    "params",
  ),
  deleteUser,
);

export default router;