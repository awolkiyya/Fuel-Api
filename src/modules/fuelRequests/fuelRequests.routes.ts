import { Router } from "express";

import {
  createFuelRequest,
  approveFuelRequest,
  getFuelRequests,
} from "./fuelRequests.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";


import { validate } from "../../middlewares/validate.middleware";

import {
  createFuelRequestSchema,
  approveFuelRequestSchema,
  idParamSchema,
} from "../../schemas/fuelRequests.schema";
import { PERMISSIONS, requirePermission } from "../../middlewares/authorization.middleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| FUEL REQUESTS
|--------------------------------------------------------------------------
|
| Authorization is separated from authentication.
|
| authMiddleware
|   -> verifies the authenticated user
|
| requirePermission(...)
|   -> verifies what the authenticated user is allowed to do
|
| validate(...)
|   -> validates request parameters/body
|
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| CREATE FUEL REQUEST
|--------------------------------------------------------------------------
|
| POST /fuel-requests
|
| Permission:
|   FUEL_REQUEST_CREATE
|
*/

router.post(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.FUEL_REQUEST_CREATE,
  ),
  validate(createFuelRequestSchema),
  createFuelRequest,
);

/*
|--------------------------------------------------------------------------
| GET FUEL REQUESTS
|--------------------------------------------------------------------------
|
| GET /fuel-requests
|
| Permission:
|   FUEL_REQUEST_VIEW
|
*/

router.get(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.FUEL_REQUEST_VIEW,
  ),
  getFuelRequests,
);

/*
|--------------------------------------------------------------------------
| APPROVE FUEL REQUEST
|--------------------------------------------------------------------------
|
| PATCH /fuel-requests/:id/approve
|
| Permission:
|   FUEL_REQUEST_APPROVE
|
| Validation:
|   - idParamSchema        -> URL parameter
|   - approveFuelRequestSchema -> request body
|
*/

router.patch(
  "/:id/approve",
  authMiddleware,
  requirePermission(
    PERMISSIONS.FUEL_REQUEST_APPROVE,
  ),
  validate(idParamSchema),
  validate(approveFuelRequestSchema),
  approveFuelRequest,
);

export default router;