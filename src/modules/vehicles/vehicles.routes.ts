import { Router } from "express";

import {
  createVehicle,
  getVehicles,
  getVehicleById,
  getMyVehicles,
  updateVehicle,
  deactivateVehicle,
  activateVehicle,
  deleteVehicle,
} from "./vehicles.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  requirePermission,
} from "../../middlewares/authorization.middleware";

import { validate } from "../../middlewares/validate.middleware";

import upload from "../../middlewares/upload.middleware";

import {
  createVehicleSchema,
  updateVehicleSchema,
} from "../../schemas/vehicles.schema";

import { PERMISSIONS } from "../../middlewares/authorization.middleware";

const router = Router();

// =====================================================
// CREATE VEHICLE
// =====================================================
//
// Driver can create a vehicle for themselves.
// Admin can also create vehicles because admin has "*".
//
// multipart/form-data
//
// =====================================================

router.post(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_CREATE,
  ),
  upload.single("document"),
  validate(createVehicleSchema),
  createVehicle,
);

// =====================================================
// READ ALL VEHICLES
// =====================================================
//
// Admin only.
//
// Driver should use /me instead.
//
// =====================================================

router.get(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_VIEW,
  ),
  getVehicles,
);

// =====================================================
// READ MY VEHICLES
// =====================================================
//
// Driver can access their own vehicles.
// Admin can also access because of "*".
//
// =====================================================

router.get(
  "/me",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_VIEW_OWN,
  ),
  getMyVehicles,
);

// =====================================================
// READ VEHICLE BY ID
// =====================================================
//
// Admin:
//   allowed through VEHICLE_VIEW.
//
// Driver:
//   should use ownership verification in controller/
//   service before returning the vehicle.
//
// =====================================================

router.get(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_VIEW,
    PERMISSIONS.VEHICLE_VIEW_OWN,
  ),
  getVehicleById,
);

// =====================================================
// UPDATE VEHICLE
// =====================================================
//
// Driver can update their own vehicle.
// Admin can update any vehicle.
//
// Controller/service MUST verify ownership for driver.
//
// =====================================================

router.put(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_UPDATE,
  ),
  upload.single("document"),
  validate(updateVehicleSchema),
  updateVehicle,
);

// =====================================================
// DEACTIVATE VEHICLE
// =====================================================

router.patch(
  "/:id/deactivate",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_DEACTIVATE,
  ),
  deactivateVehicle,
);

// =====================================================
// ACTIVATE VEHICLE
// =====================================================

router.patch(
  "/:id/activate",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_ACTIVATE,
  ),
  activateVehicle,
);

// =====================================================
// DELETE VEHICLE
// =====================================================
//
// Driver can delete their own vehicle.
// Admin can delete any vehicle.
//
// Controller/service MUST verify ownership for driver.
//
// =====================================================

router.delete(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.VEHICLE_DELETE,
  ),
  deleteVehicle,
);

export default router;