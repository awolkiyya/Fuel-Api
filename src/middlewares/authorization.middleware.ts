import type { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

/*
|--------------------------------------------------------------------------
| ROLE TYPES
|--------------------------------------------------------------------------
|
| Keep these values synchronized with your Prisma UserRole enum.
|
*/

export type UserRole =
  | "admin"
  | "station_manager"
  | "station_staff"
  | "driver";

/*
|--------------------------------------------------------------------------
| PERMISSION DEFINITIONS
|--------------------------------------------------------------------------
|
| These are application-level permissions.
|
| IMPORTANT:
|
| Do NOT use frontend routes here.
|
| Good:
|   system.settings.update
|
| Bad:
|   /dashboard/settings
|
*/

export const PERMISSIONS = {
  // =====================================================
  // SYSTEM
  // =====================================================

  SYSTEM_SETTINGS_VIEW:
    "system.settings.view",

  SYSTEM_SETTINGS_UPDATE:
    "system.settings.update",

  SYSTEM_USERS_VIEW:
    "system.users.view",

  SYSTEM_USERS_CREATE:
    "system.users.create",

  SYSTEM_USERS_UPDATE:
    "system.users.update",

  SYSTEM_USERS_DELETE:
    "system.users.delete",

  SYSTEM_USERS_PASSWORD_UPDATE:
    "system.users.password.update",

  // =====================================================
  // STATIONS
  // =====================================================

  STATION_VIEW:
    "station.view",

  STATION_CREATE:
    "station.create",

  STATION_UPDATE:
    "station.update",

  STATION_DELETE:
    "station.delete",

  STATION_ASSIGN_MANAGER:
    "station.assign_manager",

  // =====================================================
  // STATION STAFF
  // =====================================================

  STAFF_VIEW:
    "staff.view",

  STAFF_CREATE:
    "staff.create",

  STAFF_UPDATE:
    "staff.update",

  STAFF_STATUS_UPDATE:
    "staff.status.update",

  STAFF_PASSWORD_UPDATE:
    "staff.password.update",

  // =====================================================
  // DRIVERS
  // =====================================================
  //
  // Driver accounts are centrally managed by ADMIN.
  //
  // Station managers and station staff DO NOT receive
  // these permissions.
  //

  DRIVER_VIEW:
    "driver.view",

  DRIVER_CREATE:
    "driver.create",

  DRIVER_UPDATE:
    "driver.update",

  DRIVER_DELETE:
    "driver.delete",

  DRIVER_STATUS_UPDATE:
    "driver.status.update",

  // =====================================================
  // VEHICLES
  // =====================================================
  //
  // Vehicle management is separate from driver-account
  // management.
  //
  // Admin:
  //   Full vehicle management.
  //
  // Driver:
  //   Can manage/access their own vehicles only.
  //
  // Station manager/staff:
  //   No vehicle management permissions.
  //

  VEHICLE_VIEW:
    "vehicle.view",

  VEHICLE_VIEW_OWN:
    "vehicle.view.own",

  VEHICLE_CREATE:
    "vehicle.create",

  VEHICLE_UPDATE:
    "vehicle.update",

  VEHICLE_DELETE:
    "vehicle.delete",

  VEHICLE_ACTIVATE:
    "vehicle.activate",

  VEHICLE_DEACTIVATE:
    "vehicle.deactivate",

  // =====================================================
  // FUEL TYPES / PRICING
  // =====================================================

  FUEL_TYPE_VIEW:
    "fuel_type.view",

  FUEL_TYPE_CREATE:
    "fuel_type.create",

  FUEL_TYPE_UPDATE:
    "fuel_type.update",

  FUEL_TYPE_STATUS_UPDATE:
    "fuel_type.status.update",

  FUEL_PRICING_VIEW:
    "fuel_pricing.view",

  FUEL_PRICING_UPDATE:
    "fuel_pricing.update",

  // =====================================================
  // TANKS
  // =====================================================

  TANK_VIEW:
    "tank.view",

  TANK_CREATE:
    "tank.create",

  TANK_REFILL:
    "tank.refill",

  TANK_ADJUST:
    "tank.adjust",

  // =====================================================
  // PUMPS / DISPENSERS
  // =====================================================

  PUMP_VIEW:
    "pump.view",

  PUMP_CREATE:
    "pump.create",

  PUMP_UPDATE:
    "pump.update",

  PUMP_STATUS_UPDATE:
    "pump.status.update",

  // =====================================================
  // NOZZLES
  // =====================================================

  NOZZLE_VIEW:
    "nozzle.view",

  NOZZLE_CREATE:
    "nozzle.create",

  NOZZLE_UPDATE:
    "nozzle.update",

  NOZZLE_STATUS_UPDATE:
    "nozzle.status.update",

  // =====================================================
  // FUEL REQUESTS
  // =====================================================

  FUEL_REQUEST_VIEW:
    "fuel_request.view",

  FUEL_REQUEST_CREATE:
    "fuel_request.create",

  FUEL_REQUEST_VERIFY:
    "fuel_request.verify",

  FUEL_REQUEST_REJECT:
    "fuel_request.reject",

  FUEL_REQUEST_APPROVE:
    "fuel_request.approve",

  FUEL_REQUEST_START:
    "fuel_request.start",

  FUEL_REQUEST_COMPLETE:
    "fuel_request.complete",

  FUEL_REQUEST_CANCEL:
    "fuel_request.cancel",

  // =====================================================
  // TRANSACTIONS
  // =====================================================

  TRANSACTION_VIEW:
    "transaction.view",

  TRANSACTION_CREATE:
    "transaction.create",

  TRANSACTION_SUMMARY_VIEW:
    "transaction.summary.view",

  /*
   * Organization fuel dispensing is deliberately
   * separated from normal transaction creation.
   *
   * This protects:
   *
   * POST /transactions/organization
   *
   * from being accessible merely because a user can
   * create normal fuel transactions.
   */

  ORGANIZATION_TRANSACTION_CREATE:
    "organization.transaction.create",

  // =====================================================
  // AUDIT LOGS
  // =====================================================

  AUDIT_LOG_VIEW:
    "audit_log.view",

  // =====================================================
  // STATION SETTINGS
  // =====================================================

  STATION_SETTINGS_VIEW:
    "station.settings.view",

  STATION_SETTINGS_UPDATE:
    "station.settings.update",

  // =====================================================
  // TRAFFIC
  // =====================================================

  TRAFFIC_VIEW:
    "traffic.view",

  TRAFFIC_UPDATE:
    "traffic.update",

  // =====================================================
  // CAMERAS
  // =====================================================

  CAMERA_VIEW:
    "camera.view",

  CAMERA_CREATE:
    "camera.create",

  CAMERA_UPDATE:
    "camera.update",

  CAMERA_DELETE:
    "camera.delete",

  CAMERA_STATUS_UPDATE:
    "camera.status.update",

  // =====================================================
  // ORGANIZATIONS
  // =====================================================

  ORGANIZATION_VIEW:
    "organization.view",

  ORGANIZATION_CREATE:
    "organization.create",

  ORGANIZATION_UPDATE:
    "organization.update",

  ORGANIZATION_DELETE:
    "organization.delete",

  // =====================================================
  // QUOTA
  // =====================================================

  QUOTA_VIEW:
    "quota.view",

  QUOTA_CREATE:
    "quota.create",

  QUOTA_UPDATE:
    "quota.update",

  QUOTA_APPROVE:
    "quota.approve",

  QUOTA_CANCEL:
    "quota.cancel",

  // =====================================================
  // BUSINESS LICENSE
  // =====================================================

  BUSINESS_LICENSE_VIEW:
    "business_license.view",

  BUSINESS_LICENSE_CREATE:
    "business_license.create",

  BUSINESS_LICENSE_UPDATE:
    "business_license.update",

  BUSINESS_LICENSE_DELETE:
    "business_license.delete",
} as const;

/*
|--------------------------------------------------------------------------
| PERMISSION TYPE
|--------------------------------------------------------------------------
*/

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/*
|--------------------------------------------------------------------------
| INTERNAL ROLE PERMISSION TYPE
|--------------------------------------------------------------------------
|
| "*" is only used internally for admin.
|
*/

type RolePermission =
  | Permission
  | "*";

/*
|--------------------------------------------------------------------------
| ROLE -> PERMISSIONS
|--------------------------------------------------------------------------
|
| Central RBAC policy.
|
| admin:
|   Full system access.
|
| station_manager:
|   Can manage and operate their assigned station.
|   Does NOT manage drivers or vehicles.
|
| station_staff:
|   Can operate their assigned station.
|   Does NOT manage drivers or vehicles.
|
| driver:
|   Can manage/access their own vehicles.
|   Can create and view their own fuel requests.
|
*/

const ROLE_PERMISSIONS: Record<
  UserRole,
  readonly RolePermission[]
> = {
  // =====================================================
  // ADMIN
  // =====================================================

  admin: ["*"],

  // =====================================================
  // STATION MANAGER
  // =====================================================

  station_manager: [
    // ---------------------------------------------------
    // Stations
    // ---------------------------------------------------

    PERMISSIONS.STATION_VIEW,
    PERMISSIONS.STATION_UPDATE,

    // ---------------------------------------------------
    // Staff
    // ---------------------------------------------------

    PERMISSIONS.STAFF_VIEW,
    PERMISSIONS.STAFF_CREATE,
    PERMISSIONS.STAFF_UPDATE,
    PERMISSIONS.STAFF_STATUS_UPDATE,
    PERMISSIONS.STAFF_PASSWORD_UPDATE,

    /*
     * ---------------------------------------------------
     * Drivers
     * ---------------------------------------------------
     *
     * INTENTIONALLY NOT INCLUDED.
     *
     * Drivers are centrally managed by admin.
     */

    /*
     * ---------------------------------------------------
     * Vehicles
     * ---------------------------------------------------
     *
     * INTENTIONALLY NOT INCLUDED.
     *
     * Drivers manage their own vehicles.
     * Admin manages vehicles globally.
     */

    // ---------------------------------------------------
    // Tanks
    // ---------------------------------------------------

    PERMISSIONS.TANK_VIEW,
    PERMISSIONS.TANK_CREATE,
    PERMISSIONS.TANK_REFILL,
    PERMISSIONS.TANK_ADJUST,

    // ---------------------------------------------------
    // Pumps
    // ---------------------------------------------------

    PERMISSIONS.PUMP_VIEW,
    PERMISSIONS.PUMP_CREATE,
    PERMISSIONS.PUMP_UPDATE,
    PERMISSIONS.PUMP_STATUS_UPDATE,

    // ---------------------------------------------------
    // Nozzles
    // ---------------------------------------------------

    PERMISSIONS.NOZZLE_VIEW,
    PERMISSIONS.NOZZLE_CREATE,
    PERMISSIONS.NOZZLE_UPDATE,
    PERMISSIONS.NOZZLE_STATUS_UPDATE,

    // ---------------------------------------------------
    // Fuel Requests
    // ---------------------------------------------------

    PERMISSIONS.FUEL_REQUEST_VIEW,
    PERMISSIONS.FUEL_REQUEST_VERIFY,
    PERMISSIONS.FUEL_REQUEST_REJECT,
    PERMISSIONS.FUEL_REQUEST_APPROVE,
    PERMISSIONS.FUEL_REQUEST_START,
    PERMISSIONS.FUEL_REQUEST_COMPLETE,
    PERMISSIONS.FUEL_REQUEST_CANCEL,

    // ---------------------------------------------------
    // Transactions
    // ---------------------------------------------------

    PERMISSIONS.TRANSACTION_VIEW,
    PERMISSIONS.TRANSACTION_CREATE,
    PERMISSIONS.TRANSACTION_SUMMARY_VIEW,

    // Organization transactions
    PERMISSIONS.ORGANIZATION_TRANSACTION_CREATE,

    // ---------------------------------------------------
    // Audit
    // ---------------------------------------------------

    PERMISSIONS.AUDIT_LOG_VIEW,

    // ---------------------------------------------------
    // Station Settings
    // ---------------------------------------------------

    PERMISSIONS.STATION_SETTINGS_VIEW,
    PERMISSIONS.STATION_SETTINGS_UPDATE,

    // ---------------------------------------------------
    // Traffic
    // ---------------------------------------------------

    PERMISSIONS.TRAFFIC_VIEW,
    PERMISSIONS.TRAFFIC_UPDATE,

    // ---------------------------------------------------
    // Cameras
    // ---------------------------------------------------

    PERMISSIONS.CAMERA_VIEW,
    PERMISSIONS.CAMERA_CREATE,
    PERMISSIONS.CAMERA_UPDATE,
    PERMISSIONS.CAMERA_STATUS_UPDATE,
  ],

  // =====================================================
  // STATION STAFF
  // =====================================================

  station_staff: [
    // ---------------------------------------------------
    // Station
    // ---------------------------------------------------

    PERMISSIONS.STATION_VIEW,

    // ---------------------------------------------------
    // Staff
    // ---------------------------------------------------

    PERMISSIONS.STAFF_VIEW,

    // ---------------------------------------------------
    // Tanks
    // ---------------------------------------------------

    PERMISSIONS.TANK_VIEW,

    // ---------------------------------------------------
    // Pumps
    // ---------------------------------------------------

    PERMISSIONS.PUMP_VIEW,

    // ---------------------------------------------------
    // Nozzles
    // ---------------------------------------------------

    PERMISSIONS.NOZZLE_VIEW,

    // ---------------------------------------------------
    // Fuel Requests
    // ---------------------------------------------------

    PERMISSIONS.FUEL_REQUEST_VIEW,
    PERMISSIONS.FUEL_REQUEST_VERIFY,
    PERMISSIONS.FUEL_REQUEST_REJECT,
    PERMISSIONS.FUEL_REQUEST_START,
    PERMISSIONS.FUEL_REQUEST_COMPLETE,

    // ---------------------------------------------------
    // Transactions
    // ---------------------------------------------------

    PERMISSIONS.TRANSACTION_VIEW,
    PERMISSIONS.TRANSACTION_CREATE,

    // ---------------------------------------------------
    // Station Settings - READ ONLY
    // ---------------------------------------------------

    PERMISSIONS.STATION_SETTINGS_VIEW,

    // ---------------------------------------------------
    // Traffic
    // ---------------------------------------------------

    PERMISSIONS.TRAFFIC_VIEW,

    // ---------------------------------------------------
    // Cameras - READ ONLY
    // ---------------------------------------------------

    PERMISSIONS.CAMERA_VIEW,
  ],

  // =====================================================
  // DRIVER
  // =====================================================

  driver: [
    /*
     * ---------------------------------------------------
     * Vehicles
     * ---------------------------------------------------
     *
     * Driver can manage their own vehicles.
     *
     * IMPORTANT:
     *
     * These permissions alone do NOT establish ownership.
     * Your controller/service must still verify that the
     * requested vehicle belongs to req.user.id.
     */

    PERMISSIONS.VEHICLE_VIEW_OWN,
    PERMISSIONS.VEHICLE_CREATE,
    PERMISSIONS.VEHICLE_UPDATE,
    PERMISSIONS.VEHICLE_DELETE,
    PERMISSIONS.VEHICLE_ACTIVATE,
    PERMISSIONS.VEHICLE_DEACTIVATE,

    // ---------------------------------------------------
    // Fuel Requests
    // ---------------------------------------------------

    PERMISSIONS.FUEL_REQUEST_VIEW,
    PERMISSIONS.FUEL_REQUEST_CREATE,
  ],
};

/*
|--------------------------------------------------------------------------
| VALID ROLES
|--------------------------------------------------------------------------
*/

const VALID_ROLES: readonly UserRole[] = [
  "admin",
  "station_manager",
  "station_staff",
  "driver",
];

function isUserRole(
  value: unknown,
): value is UserRole {
  return (
    typeof value === "string" &&
    VALID_ROLES.includes(
      value as UserRole,
    )
  );
}

/*
|--------------------------------------------------------------------------
| REQUIRE ROLE
|--------------------------------------------------------------------------
*/

export const requireRole = (
  ...allowedRoles: UserRole[]
) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    // ---------------------------------------------------
    // Authentication
    // ---------------------------------------------------

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
        code:
          "AUTHENTICATION_REQUIRED",
      });
    }

    // ---------------------------------------------------
    // Validate actual role
    // ---------------------------------------------------

    if (!isUserRole(req.user.role)) {
      console.error(
        "Unknown user role:",
        req.user.role,
      );

      return res.status(403).json({
        success: false,
        message:
          "User role is not authorized",
        code:
          "ROLE_NOT_AUTHORIZED",
      });
    }

    // ---------------------------------------------------
    // Role authorization
    // ---------------------------------------------------

    if (
      !allowedRoles.includes(
        req.user.role,
      )
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have permission to perform this action",
        code: "FORBIDDEN",
      });
    }

    next();
  };
};

/*
|--------------------------------------------------------------------------
| REQUIRE PERMISSION
|--------------------------------------------------------------------------
|
| Preferred authorization mechanism.
|
| Example:
|
| router.post(
|   "/",
|   authMiddleware,
|   requirePermission(
|     PERMISSIONS.FUEL_REQUEST_CREATE,
|   ),
|   controller,
| );
|
*/

export const requirePermission = (
  ...requiredPermissions: Permission[]
) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    // ---------------------------------------------------
    // Authentication
    // ---------------------------------------------------

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
        code:
          "AUTHENTICATION_REQUIRED",
      });
    }

    // ---------------------------------------------------
    // Prevent empty authorization checks
    // ---------------------------------------------------

    if (
      requiredPermissions.length === 0
    ) {
      console.error(
        "requirePermission() was called without permissions",
      );

      return res.status(500).json({
        success: false,
        message:
          "Authorization configuration error",
        code:
          "AUTHORIZATION_CONFIGURATION_ERROR",
      });
    }

    // ---------------------------------------------------
    // Validate role
    // ---------------------------------------------------

    if (!isUserRole(req.user.role)) {
      console.error(
        "Unknown user role:",
        req.user.role,
      );

      return res.status(403).json({
        success: false,
        message:
          "User role is not authorized",
        code:
          "ROLE_NOT_AUTHORIZED",
      });
    }

    const role = req.user.role;

    const permissions =
      ROLE_PERMISSIONS[role];

    // ---------------------------------------------------
    // ADMIN WILDCARD
    // ---------------------------------------------------

    if (
      permissions.includes("*")
    ) {
      return next();
    }

    // ---------------------------------------------------
    // ALL permissions must exist
    // ---------------------------------------------------

    const hasPermission =
      requiredPermissions.every(
        (permission) =>
          permissions.includes(
            permission,
          ),
      );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have permission to perform this action",
        code:
          "PERMISSION_DENIED",
      });
    }

    next();
  };
};

/*
|--------------------------------------------------------------------------
| REQUIRE ANY PERMISSION
|--------------------------------------------------------------------------
*/

export const requireAnyPermission = (
  ...requiredPermissions: Permission[]
) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    // ---------------------------------------------------
    // Authentication
    // ---------------------------------------------------

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
        code:
          "AUTHENTICATION_REQUIRED",
      });
    }

    // ---------------------------------------------------
    // Configuration validation
    // ---------------------------------------------------

    if (
      requiredPermissions.length === 0
    ) {
      console.error(
        "requireAnyPermission() was called without permissions",
      );

      return res.status(500).json({
        success: false,
        message:
          "Authorization configuration error",
        code:
          "AUTHORIZATION_CONFIGURATION_ERROR",
      });
    }

    // ---------------------------------------------------
    // Validate role
    // ---------------------------------------------------

    if (!isUserRole(req.user.role)) {
      console.error(
        "Unknown user role:",
        req.user.role,
      );

      return res.status(403).json({
        success: false,
        message:
          "User role is not authorized",
        code:
          "ROLE_NOT_AUTHORIZED",
      });
    }

    const role = req.user.role;

    const permissions =
      ROLE_PERMISSIONS[role];

    // ---------------------------------------------------
    // ADMIN
    // ---------------------------------------------------

    if (
      permissions.includes("*")
    ) {
      return next();
    }

    // ---------------------------------------------------
    // ANY permission
    // ---------------------------------------------------

    const hasPermission =
      requiredPermissions.some(
        (permission) =>
          permissions.includes(
            permission,
          ),
      );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have permission to perform this action",
        code:
          "PERMISSION_DENIED",
      });
    }

    next();
  };
};

/*
|--------------------------------------------------------------------------
| REQUIRE STATION ACCESS
|--------------------------------------------------------------------------
|
| Permission and ownership are different security controls.
|
| requirePermission(...)
|     ↓
| "Can this user perform this operation?"
|
| requireStationAccess(...)
|     ↓
| "Can this user access THIS station?"
|
| For station-scoped resources, both may be required.
|
| IMPORTANT:
|
| This middleware applies only to:
|
|   station_manager
|   station_staff
|
| Drivers are NOT station-scoped users.
|
*/

export const requireStationAccess = (
  routeParam: string = "id",
) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    // ---------------------------------------------------
    // Authentication
    // ---------------------------------------------------

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
        code:
          "AUTHENTICATION_REQUIRED",
      });
    }

    // ---------------------------------------------------
    // Station ID from URL
    // ---------------------------------------------------

    const requestedStationId =
      req.params[routeParam];

    if (!requestedStationId) {
      return res.status(400).json({
        success: false,
        message:
          "Station ID is required",
        code:
          "STATION_ID_REQUIRED",
      });
    }

    // ---------------------------------------------------
    // Validate role
    // ---------------------------------------------------

    if (!isUserRole(req.user.role)) {
      console.error(
        "Unknown user role:",
        req.user.role,
      );

      return res.status(403).json({
        success: false,
        message:
          "User role is not authorized",
        code:
          "ROLE_NOT_AUTHORIZED",
      });
    }

    // ---------------------------------------------------
    // ADMIN
    // ---------------------------------------------------

    if (
      req.user.role === "admin"
    ) {
      return next();
    }

    // ---------------------------------------------------
    // ONLY STATION-SCOPED ROLES
    // ---------------------------------------------------

    if (
      req.user.role !==
        "station_manager" &&
      req.user.role !==
        "station_staff"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have station access",
        code:
          "STATION_ACCESS_DENIED",
      });
    }

    // ---------------------------------------------------
    // User must have assigned station
    // ---------------------------------------------------

    if (!req.user.stationId) {
      return res.status(403).json({
        success: false,
        message:
          "User is not assigned to a station",
        code:
          "NO_STATION_ASSIGNED",
      });
    }

    // ---------------------------------------------------
    // OWNERSHIP CHECK
    // ---------------------------------------------------

    if (
      req.user.stationId !==
      requestedStationId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this station",
        code:
          "STATION_ACCESS_DENIED",
      });
    }

    next();
  };
};

/*
|--------------------------------------------------------------------------
| EXPORT ROLE PERMISSIONS
|--------------------------------------------------------------------------
*/

export { ROLE_PERMISSIONS };