import { Router } from "express";

import { BusinessLicenseController } from "./businessLicense.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  requirePermission,
  PERMISSIONS,
} from "../../middlewares/authorization.middleware";

import upload from "../../middlewares/upload.middleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
|
| Every business-license endpoint requires an authenticated user.
|
*/

router.use(authMiddleware);

/*
|--------------------------------------------------------------------------
| USER BUSINESS LICENSE ROUTES
|--------------------------------------------------------------------------
|
| These routes operate on the authenticated user's own license.
|
| IMPORTANT:
|
| Permission checks answer:
|   "Can this role perform this operation?"
|
| The controller must still ensure:
|   "Is this license actually owned by req.user?"
|
| Therefore, do NOT rely on permissions alone for ownership.
|
*/


// =====================================================
// CREATE BUSINESS LICENSE
// =====================================================
//
// POST /api/business-licenses
//
// Permission:
//   business_license.create
//
// The controller should associate the license with
// req.user rather than accepting an arbitrary userId
// from the client.
//

router.post(
  "/",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_CREATE,
  ),
  upload.single("document"),
  BusinessLicenseController.create,
);


// =====================================================
// GET MY BUSINESS LICENSE
// =====================================================
//
// GET /api/business-licenses/me
//
// Permission:
//   business_license.view
//
// Controller should retrieve the license belonging
// to req.user.
//

router.get(
  "/me",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_VIEW,
  ),
  BusinessLicenseController.getMyLicense,
);


// =====================================================
// UPDATE MY BUSINESS LICENSE
// =====================================================
//
// PATCH /api/business-licenses/me
//
// Permission:
//   business_license.update
//
// Controller must update only the authenticated
// user's own license.
//

router.patch(
  "/me",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_UPDATE,
  ),
  upload.single("document"),
  BusinessLicenseController.update,
);


// =====================================================
// SUBMIT RENEWAL REQUEST
// =====================================================
//
// POST /api/business-licenses/me/renew
//
// Permission:
//   business_license.update
//
// Renewal is considered a modification/workflow
// operation on the user's existing business license.
//
// Controller must verify ownership.
//

router.post(
  "/me/renew",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_UPDATE,
  ),
  upload.single("document"),
  BusinessLicenseController.renewRequest,
);


/*
|--------------------------------------------------------------------------
| ADMIN / MANAGEMENT ROUTES
|--------------------------------------------------------------------------
|
| These endpoints operate on licenses belonging to
| other users/organizations.
|
| Current RBAC does not have separate:
|
|   business_license.approve
|   business_license.reject
|
| permissions.
|
| Therefore:
|
| VIEW   -> BUSINESS_LICENSE_VIEW
| UPDATE -> BUSINESS_LICENSE_UPDATE
|
| If you later need finer-grained workflow control,
| add dedicated APPROVE and REJECT permissions.
|
*/


// =====================================================
// LIST ALL BUSINESS LICENSES
// =====================================================
//
// GET /api/business-licenses/admin
//
// Permission:
//   business_license.view
//

router.get(
  "/admin",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_VIEW,
  ),
  BusinessLicenseController.getAll,
);


// =====================================================
// GET BUSINESS LICENSE BY ID
// =====================================================
//
// GET /api/business-licenses/admin/:id
//
// Permission:
//   business_license.view
//

router.get(
  "/admin/:id",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_VIEW,
  ),
  BusinessLicenseController.getById,
);


// =====================================================
// APPROVE BUSINESS LICENSE
// =====================================================
//
// PATCH /api/business-licenses/admin/:id/approve
//
// Permission:
//   business_license.update
//
// NOTE:
// The controller should perform the actual workflow
// validation, status transition, audit logging, etc.
//

router.patch(
  "/admin/:id/approve",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_UPDATE,
  ),
  BusinessLicenseController.approve,
);


// =====================================================
// REJECT BUSINESS LICENSE
// =====================================================
//
// PATCH /api/business-licenses/admin/:id/reject
//
// Permission:
//   business_license.update
//

router.patch(
  "/admin/:id/reject",
  requirePermission(
    PERMISSIONS.BUSINESS_LICENSE_UPDATE,
  ),
  BusinessLicenseController.reject,
);


export default router;