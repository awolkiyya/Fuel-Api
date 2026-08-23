import { Router } from "express";

import {
  getDriverById,
  getDrivers,
} from "./drivers.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  requirePermission,
  PERMISSIONS,
} from "../../middlewares/authorization.middleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
|
| All driver endpoints require an authenticated user.
|
*/

router.use(authMiddleware);

/*
|--------------------------------------------------------------------------
| DRIVERS
|--------------------------------------------------------------------------
|
| Driver management is an administrative/station-management
| operation, not a public endpoint.
|
*/


// =====================================================
// GET ALL DRIVERS
// =====================================================
//
// GET /api/drivers
//
// Permission:
//   driver.view
//

router.get(
  "/",
  requirePermission(
    PERMISSIONS.DRIVER_VIEW,
  ),
  getDrivers,
);


// =====================================================
// GET DRIVER BY ID
// =====================================================
//
// GET /api/drivers/:id
//
// Permission:
//   driver.view
//

router.get(
  "/:id",
  requirePermission(
    PERMISSIONS.DRIVER_VIEW,
  ),
  getDriverById,
);


export default router;