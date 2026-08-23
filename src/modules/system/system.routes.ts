import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  requirePermission,
  PERMISSIONS,
} from "../../middlewares/authorization.middleware";

import { validate } from "../../middlewares/validate.middleware";

import {
  getSystemSettings,
  resetSystemSettings,
  updateSystemSettings,
} from "./system.controller";

import {
  updateSystemSettingsSchema,
} from "../../schemas/systemSettingsRequest";

const router = Router();


/*
|--------------------------------------------------------------------------
| SYSTEM SETTINGS
|--------------------------------------------------------------------------
|
| These are GLOBAL system configuration endpoints.
|
| They are NOT station-specific.
|
| Therefore:
|
| requireStationAccess()
|
| must NOT be used here.
|
| Access is controlled by system-level permissions.
|
|--------------------------------------------------------------------------
*/


// =====================================================
// GET GLOBAL SYSTEM SETTINGS
// =====================================================
//
// Permission:
//   system.settings.view
//
// Intended:
//   admin
//
// station_manager:
//   DENIED
//
// station_staff:
//   DENIED
//
// driver:
//   DENIED
//
// =====================================================

router.get(
  "/system-settings",

  authMiddleware,

  requirePermission(
    PERMISSIONS.SYSTEM_SETTINGS_VIEW
  ),

  getSystemSettings
);


// =====================================================
// UPDATE GLOBAL SYSTEM SETTINGS
// =====================================================
//
// Permission:
//   system.settings.update
//
// This protects critical configuration such as:
//
// - system configuration
// - infrastructure settings
// - price control mode
// - global pricing configuration
// - other global settings
//
// =====================================================

router.patch(
  "/system-settings",

  authMiddleware,

  requirePermission(
    PERMISSIONS.SYSTEM_SETTINGS_UPDATE
  ),

  validate(updateSystemSettingsSchema),

  updateSystemSettings
);


// =====================================================
// RESET GLOBAL SYSTEM SETTINGS
// =====================================================
//
// Resetting global configuration is also an administrative
// operation.
//
// We should NOT protect this only with authentication.
//
// Use the update permission because reset modifies
// system configuration.
//
// =====================================================

router.post(
  "/system-settings/reset",

  authMiddleware,

  requirePermission(
    PERMISSIONS.SYSTEM_SETTINGS_UPDATE
  ),

  resetSystemSettings
);


export default router;