import { Router } from "express";

import {
  createQuota,
  getQuotas,
  getQuotaById,
  updateQuota,
  approveQuota,
  cancelQuota,
  getActiveQuota,
  refreshQuotaStatus,
} from "./quota.controller";

import { authMiddleware } from "../../../middlewares/auth.middleware";

import {
  PERMISSIONS,
  requirePermission,
} from "../../../middlewares/authorization.middleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
|
| All quota endpoints require authentication.
|
*/

router.use(authMiddleware);

/*
|--------------------------------------------------------------------------
| QUOTA LIST
|--------------------------------------------------------------------------
|
| GET /api/organizations/quotas
|
| Supported query parameters:
|
| ?page=1
| &limit=10
| &organizationId=...
| &fuelTypeId=...
| &periodType=MONTHLY
| &status=ACTIVE
| &startDate=...
| &endDate=...
|
| Requires:
|
| quota.view
|
*/

router.get(
  "/",
  requirePermission(
    PERMISSIONS.QUOTA_VIEW,
  ),
  getQuotas,
);

/*
|--------------------------------------------------------------------------
| ACTIVE QUOTA
|--------------------------------------------------------------------------
|
| GET /api/organizations/quotas/active
|
| Example:
|
| /quotas/active?organizationId=...&fuelTypeId=...
|
| Requires:
|
| quota.view
|
*/

router.get(
  "/active",
  requirePermission(
    PERMISSIONS.QUOTA_VIEW,
  ),
  getActiveQuota,
);

/*
|--------------------------------------------------------------------------
| CREATE QUOTA
|--------------------------------------------------------------------------
|
| POST /api/organizations/quotas
|
| Requires:
|
| quota.create
|
*/

router.post(
  "/",
  requirePermission(
    PERMISSIONS.QUOTA_CREATE,
  ),
  createQuota,
);

/*
|--------------------------------------------------------------------------
| GET QUOTA BY ID
|--------------------------------------------------------------------------
|
| GET /api/organizations/quotas/:id
|
| Requires:
|
| quota.view
|
*/

router.get(
  "/:id",
  requirePermission(
    PERMISSIONS.QUOTA_VIEW,
  ),
  getQuotaById,
);

/*
|--------------------------------------------------------------------------
| UPDATE QUOTA
|--------------------------------------------------------------------------
|
| PATCH /api/organizations/quotas/:id
|
| Requires:
|
| quota.update
|
*/

router.patch(
  "/:id",
  requirePermission(
    PERMISSIONS.QUOTA_UPDATE,
  ),
  updateQuota,
);

/*
|--------------------------------------------------------------------------
| APPROVE QUOTA
|--------------------------------------------------------------------------
|
| POST /api/organizations/quotas/:id/approve
|
| Requires:
|
| quota.approve
|
*/

router.post(
  "/:id/approve",
  requirePermission(
    PERMISSIONS.QUOTA_APPROVE,
  ),
  approveQuota,
);

/*
|--------------------------------------------------------------------------
| CANCEL QUOTA
|--------------------------------------------------------------------------
|
| POST /api/organizations/quotas/:id/cancel
|
| Requires:
|
| quota.cancel
|
*/

router.post(
  "/:id/cancel",
  requirePermission(
    PERMISSIONS.QUOTA_CANCEL,
  ),
  cancelQuota,
);

/*
|--------------------------------------------------------------------------
| REFRESH QUOTA STATUS
|--------------------------------------------------------------------------
|
| POST /api/organizations/quotas/:id/refresh-status
|
| This is a status/state operation.
|
| There are two reasonable choices:
|
| 1. QUOTA_UPDATE
| 2. Dedicated QUOTA_STATUS_REFRESH
|
| Since your current permission model has no dedicated permission,
| use QUOTA_UPDATE.
|
*/

router.post(
  "/:id/refresh-status",
  requirePermission(
    PERMISSIONS.QUOTA_UPDATE,
  ),
  refreshQuotaStatus,
);

export default router;