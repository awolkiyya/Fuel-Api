import { Router } from "express";

import {
  createStation,
  getStations,
  getStationById,
  updateStation,
  getManagers,
  assignManager,
  updateStationFuel,
  getStationFuelTypes,
  createTank,
  refillTank,
  getDispensersByStation,
  createDispenser,
  toggleDispenserStatus,
  addNozzle,
  toggleNozzleStatus,
  adjustTankLevel,
  getStationAuditLogs,
  getStationFuelConfig,
  updateStationFuelConfig,
  getStationNozzles,
} from "../controllers/stations.controller";

import { authMiddleware } from "../../../middlewares/auth.middleware";

import {
  requirePermission,
  requireStationAccess,
} from "../../../middlewares/authorization.middleware";

import {
  PERMISSIONS,
} from "../../../middlewares/authorization.middleware";

import { validate } from "../../../middlewares/validate.middleware";

import {
  createStationSchema,
  updateStationSchema,
} from "../../../schemas/stations.schema";

import upload from "../../../middlewares/upload.middleware";

import {
  createStationStaffSchema,
  updateStaffPasswordSchema,
  updateStaffStatusSchema,
} from "../../../schemas/staff.schema";

import {
  createStationStaff,
  getStationStaff,
  getStationStaffById,
  updateStaffPassword,
  updateStaffProfile,
  updateStaffStatus,
} from "../controllers/staff.controller";

import {
  approveFuelRequest,
  cancelFuelRequest,
  completeDispensingFuelRequest,
  getCurrentStationFuelRequest,
  getRejectionReasons,
  getStationFuelRequestById,
  getStationFuelRequests,
  rejectFuelRequest,
  startDispensingFuelRequest,
  verifyFuelRequest,
} from "../controllers/station-operator.controller";

import {
  getStationSettings,
  updateQueueSettings,
} from "../controllers/station-settings.controller";

import {
  getStationTraffic,
  updateManualTraffic,
} from "../controllers/station-traffic.controller";

import {
  getStationTransactionById,
  getStationTransactions,
  getTransactionSummary,
} from "../controllers/station-transaction.controller";

const router = Router();

/*
|--------------------------------------------------------------------------
| STATION AUTHORIZATION MODEL
|--------------------------------------------------------------------------
|
| Authentication:
|
|   authMiddleware
|
| Capability:
|
|   requirePermission(...)
|
| Resource ownership:
|
|   requireStationAccess("id")
|
| Nested resources:
|
|   Controller/service must additionally verify that:
|
|   tank.stationId === req.params.id
|   pump.stationId === req.params.id
|   nozzle.stationId === req.params.id
|   staff.stationId === req.params.id
|   transaction.stationId === req.params.id
|   fuelRequest.stationId === req.user.stationId
|
|--------------------------------------------------------------------------
*/


// =====================================================
// CREATE STATION
// =====================================================
//
// Global administrative operation.
//
// =====================================================

router.post(
  "/",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_CREATE
  ),

  upload.single("image"),

  validate(createStationSchema),

  createStation
);


// =====================================================
// UPDATE STATION
// =====================================================

router.put(
  "/:id",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_UPDATE
  ),

  requireStationAccess("id"),

  upload.single("image"),

  validate(updateStationSchema),

  updateStation
);


// =====================================================
// GET MANAGERS
// =====================================================

router.get(
  "/managers",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_VIEW
  ),

  getManagers
);


// =====================================================
// GET ALL STATIONS
// =====================================================

router.get(
  "/",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_VIEW
  ),

  getStations
);


// =====================================================
// GET SINGLE STATION
// =====================================================

router.get(
  "/:id",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_VIEW
  ),

  requireStationAccess("id"),

  getStationById
);


// =====================================================
// ASSIGN MANAGER
// =====================================================

router.patch(
  "/:id/assign-manager",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_ASSIGN_MANAGER
  ),

  requireStationAccess("id"),

  assignManager
);


// =====================================================
// STATION FUEL
// =====================================================

router.patch(
  "/:id/fuel",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_UPDATE
  ),

  requireStationAccess("id"),

  updateStationFuel
);


// =====================================================
// STATION FUEL TYPES
// =====================================================

router.get(
  "/:id/fuel-types",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_TYPE_VIEW
  ),

  requireStationAccess("id"),

  getStationFuelTypes
);


// =====================================================
// TANKS
// =====================================================

router.post(
  "/:id/tanks",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TANK_CREATE
  ),

  requireStationAccess("id"),

  createTank
);


router.post(
  "/:id/tanks/:tankId/refill",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TANK_REFILL
  ),

  requireStationAccess("id"),

  refillTank
);


router.post(
  "/:id/tanks/:tankId/adjust",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TANK_ADJUST
  ),

  requireStationAccess("id"),

  adjustTankLevel
);


// =====================================================
// FUEL CONFIGURATION
// =====================================================

router.get(
  "/:id/fuel-config",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_PRICING_VIEW
  ),

  requireStationAccess("id"),

  getStationFuelConfig
);


router.patch(
  "/:id/fuel-config",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_PRICING_UPDATE
  ),

  requireStationAccess("id"),

  updateStationFuelConfig
);


// =====================================================
// AUDIT LOGS
// =====================================================

router.get(
  "/:id/audit-logs",

  authMiddleware,

  requirePermission(
    PERMISSIONS.AUDIT_LOG_VIEW
  ),

  requireStationAccess("id"),

  getStationAuditLogs
);


// =====================================================
// DISPENSERS / PUMPS
// =====================================================

router.get(
  "/:id/pumps",

  authMiddleware,

  requirePermission(
    PERMISSIONS.PUMP_VIEW
  ),

  requireStationAccess("id"),

  getDispensersByStation
);


router.post(
  "/:id/pumps",

  authMiddleware,

  requirePermission(
    PERMISSIONS.PUMP_CREATE
  ),

  requireStationAccess("id"),

  createDispenser
);


router.patch(
  "/:id/pumps/:pumpId/toggle",

  authMiddleware,

  requirePermission(
    PERMISSIONS.PUMP_STATUS_UPDATE
  ),

  requireStationAccess("id"),

  toggleDispenserStatus
);


// =====================================================
// NOZZLES
// =====================================================

router.post(
  "/:id/pumps/:pumpId/nozzles",

  authMiddleware,

  requirePermission(
    PERMISSIONS.NOZZLE_CREATE
  ),

  requireStationAccess("id"),

  addNozzle
);


router.patch(
  "/:id/pumps/:pumpId/nozzles/:nozzleId/toggle",

  authMiddleware,

  requirePermission(
    PERMISSIONS.NOZZLE_STATUS_UPDATE
  ),

  requireStationAccess("id"),

  toggleNozzleStatus
);


router.get(
  "/:id/nozzles",

  authMiddleware,

  requirePermission(
    PERMISSIONS.NOZZLE_VIEW
  ),

  requireStationAccess("id"),

  getStationNozzles
);


// =====================================================
// STATION STAFF
// =====================================================

router.get(
  "/:id/staff",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_VIEW
  ),

  requireStationAccess("id"),

  getStationStaff
);


router.post(
  "/:id/staff",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_CREATE
  ),

  requireStationAccess("id"),

  validate(createStationStaffSchema),

  createStationStaff
);


router.patch(
  "/:id/staff/:userId",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_UPDATE
  ),

  requireStationAccess("id"),

  updateStaffProfile
);


router.patch(
  "/:id/staff/:userId/status",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_STATUS_UPDATE
  ),

  requireStationAccess("id"),

  validate(updateStaffStatusSchema),

  updateStaffStatus
);


router.patch(
  "/:id/staff/:userId/password",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_PASSWORD_UPDATE
  ),

  requireStationAccess("id"),

  validate(updateStaffPasswordSchema),

  updateStaffPassword
);


router.get(
  "/:id/staff/:userId",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STAFF_VIEW
  ),

  requireStationAccess("id"),

  getStationStaffById
);


// =====================================================
// STATION OPERATOR
// =====================================================
//
// These URLs don't contain stationId.
//
// Therefore requireStationAccess("id") cannot be used.
//
// IMPORTANT:
// The controller/service must restrict the resource by
// station.
//
// For station users:
//
// resource.stationId === req.user.stationId
//
// =====================================================

router.get(
  "/station-operator/fuel-requests",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_VIEW
  ),

  getStationFuelRequests
);


router.get(
  "/station-operator/rejection-reasons",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_REJECT
  ),

  getRejectionReasons
);


router.get(
  "/station-operator/fuel-requests/:id",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_VIEW
  ),

  getStationFuelRequestById
);


router.get(
  "/station-operator/fuel-request/current",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_VIEW
  ),

  getCurrentStationFuelRequest
);


// =====================================================
// FUEL REQUEST WORKFLOW
// =====================================================

router.patch(
  "/station-operator/fuel-requests/:id/verify",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_VERIFY
  ),

  verifyFuelRequest
);


router.patch(
  "/station-operator/fuel-requests/:id/reject",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_REJECT
  ),

  rejectFuelRequest
);


router.patch(
  "/station-operator/fuel-requests/:id/approve",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_APPROVE
  ),

  approveFuelRequest
);


router.patch(
  "/station-operator/fuel-requests/:id/start-dispensing",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_START
  ),

  startDispensingFuelRequest
);


router.patch(
  "/station-operator/fuel-requests/:id/complete",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_COMPLETE
  ),

  completeDispensingFuelRequest
);


router.patch(
  "/station-operator/fuel-requests/:id/cancel",

  authMiddleware,

  requirePermission(
    PERMISSIONS.FUEL_REQUEST_CANCEL
  ),

  cancelFuelRequest
);


// =====================================================
// STATION SETTINGS
// =====================================================

router.get(
  "/:id/settings",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_SETTINGS_VIEW
  ),

  requireStationAccess("id"),

  getStationSettings
);


router.patch(
  "/:id/settings",

  authMiddleware,

  requirePermission(
    PERMISSIONS.STATION_SETTINGS_UPDATE
  ),

  requireStationAccess("id"),

  updateQueueSettings
);


// =====================================================
// STATION TRAFFIC
// =====================================================

router.get(
  "/:id/traffic",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TRAFFIC_VIEW
  ),

  requireStationAccess("id"),

  getStationTraffic
);


router.patch(
  "/:id/traffic/manual",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TRAFFIC_UPDATE
  ),

  requireStationAccess("id"),

  updateManualTraffic
);


// =====================================================
// STATION TRANSACTIONS
// =====================================================

router.get(
  "/:id/fuel-transactions/summary",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TRANSACTION_SUMMARY_VIEW
  ),

  requireStationAccess("id"),

  getTransactionSummary
);


router.get(
  "/:id/fuel-transactions",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TRANSACTION_VIEW
  ),

  requireStationAccess("id"),

  getStationTransactions
);


router.get(
  "/:id/fuel-transactions/:transactionId",

  authMiddleware,

  requirePermission(
    PERMISSIONS.TRANSACTION_VIEW
  ),

  requireStationAccess("id"),

  getStationTransactionById
);


export default router;