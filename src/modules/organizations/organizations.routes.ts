import { Router } from "express";

import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization,
  updateOrganizationStatus,
  updateOrganizationFuelAccess,
  updateOrganizationFuelPolicy,
} from "./organizations.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  PERMISSIONS,
  requirePermission,
} from "../../middlewares/authorization.middleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| ORGANIZATION MANAGEMENT
|--------------------------------------------------------------------------
|
| Authentication:
|   authMiddleware
|
| Authorization:
|   requirePermission(...)
|
| Resource ownership / business rules:
|   Must still be enforced by the controller/service.
|
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| GET ORGANIZATIONS
|--------------------------------------------------------------------------
|
| GET /api/organizations
|
| Requires:
|
| organization.view
|
*/

router.get(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_VIEW,
  ),
  getOrganizations,
);

/*
|--------------------------------------------------------------------------
| CREATE ORGANIZATION
|--------------------------------------------------------------------------
|
| POST /api/organizations
|
| Requires:
|
| organization.create
|
*/

router.post(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_CREATE,
  ),
  createOrganization,
);

/*
|--------------------------------------------------------------------------
| GET ORGANIZATION BY ID
|--------------------------------------------------------------------------
|
| GET /api/organizations/:id
|
| Requires:
|
| organization.view
|
*/

router.get(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_VIEW,
  ),
  getOrganizationById,
);

/*
|--------------------------------------------------------------------------
| UPDATE ORGANIZATION
|--------------------------------------------------------------------------
|
| PATCH /api/organizations/:id
|
| Requires:
|
| organization.update
|
*/

router.patch(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_UPDATE,
  ),
  updateOrganization,
);

/*
|--------------------------------------------------------------------------
| DELETE ORGANIZATION
|--------------------------------------------------------------------------
|
| DELETE /api/organizations/:id
|
| Requires:
|
| organization.delete
|
*/

router.delete(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_DELETE,
  ),
  deleteOrganization,
);

/*
|--------------------------------------------------------------------------
| ORGANIZATION STATUS
|--------------------------------------------------------------------------
|
| PATCH /api/organizations/:id/status
|
| Activates / deactivates / suspends / blocks organization.
|
| This is an UPDATE operation.
|
| Therefore:
|
| organization.update
|
| is sufficient unless you want a dedicated permission such as:
|
| organization.status.update
|
*/

router.patch(
  "/:id/status",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_UPDATE,
  ),
  updateOrganizationStatus,
);

/*
|--------------------------------------------------------------------------
| FUEL ACCESS CONTROL
|--------------------------------------------------------------------------
|
| PATCH /api/organizations/:id/fuel-access
|
| Enables / disables organization fuel access.
|
| This changes organization configuration.
|
*/

router.patch(
  "/:id/fuel-access",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_UPDATE,
  ),
  updateOrganizationFuelAccess,
);

/*
|--------------------------------------------------------------------------
| FUEL POLICY
|--------------------------------------------------------------------------
|
| PATCH /api/organizations/:id/fuel-policy
|
| Updates:
|
| - quota requirement
| - maximum transaction limit
| - fuel policy configuration
|
*/

router.patch(
  "/:id/fuel-policy",
  authMiddleware,
  requirePermission(
    PERMISSIONS.ORGANIZATION_UPDATE,
  ),
  updateOrganizationFuelPolicy,
);

export default router;