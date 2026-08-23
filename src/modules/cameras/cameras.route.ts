import { Router } from "express";

import {
  createCamera,
  getCameras,
  getCameraById,
  updateCamera,
  deleteCamera,
  toggleCameraStatus,
  toggleCameraAI,
  testCameraStream,
  streamCameraProxy,
  updateCameraNetwork,
  updateCameraStreamConfig,
  getAiEnabledCamerasByStation,
  getStationAiCameras,
  updateQueueZone,
} from "./cameras.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  createCameraSchema,
  updateCameraSchema,
} from "../../schemas/camera.schema";

import { validate } from "../../middlewares/validate.middleware";

import {
  PERMISSIONS,
  requirePermission,
  requireStationAccess,
} from "../../middlewares/authorization.middleware";

const router = Router();

/*
|--------------------------------------------------------------------------
| CAMERA MANAGEMENT
|--------------------------------------------------------------------------
|
| Authentication:
|   authMiddleware
|
| Authorization:
|   requirePermission(...)
|
| Station ownership:
|   requireStationAccess(...)
|
| Validation:
|   validate(...)
|
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| AI ENABLED CAMERAS
|--------------------------------------------------------------------------
|
| GET /api/cameras/ai/enabled
|
| Returns cameras that have AI processing enabled.
|
| Permission:
|   camera.view
|
*/

router.get(
  "/ai/enabled",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_VIEW,
  ),
  getAiEnabledCamerasByStation,
);


/*
|--------------------------------------------------------------------------
| STATION AI CAMERAS
|--------------------------------------------------------------------------
|
| GET /api/cameras/:stationId/ai
|
| Returns AI-enabled cameras for a station.
|
| Permission:
|   camera.view
|
| Station access:
|   Admin -> any station
|   Manager -> assigned station
|   Staff -> assigned station
|
*/

router.get(
  "/:stationId/ai",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_VIEW,
  ),
  requireStationAccess("stationId"),
  getStationAiCameras,
);


/*
|--------------------------------------------------------------------------
| STATION AI SETTINGS
|--------------------------------------------------------------------------
|
| PATCH /api/cameras/:stationId/queue-zone
|
| Updates the AI queue/detection zone for a station.
|
| Permission:
|   camera.update
|
| Station access:
|   Admin -> any station
|   Manager -> assigned station
|   Staff -> assigned station
|
*/

router.patch(
  "/:stationId/queue-zone",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_UPDATE,
  ),
  requireStationAccess("stationId"),
  updateQueueZone,
);


/*
|--------------------------------------------------------------------------
| CORE CRUD
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| GET ALL CAMERAS
|--------------------------------------------------------------------------
|
| GET /api/cameras
|
| Pagination + filters.
|
| Permission:
|   camera.view
|
*/

router.get(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_VIEW,
  ),
  getCameras,
);


/*
|--------------------------------------------------------------------------
| CREATE CAMERA
|--------------------------------------------------------------------------
|
| POST /api/cameras
|
| Permission:
|   camera.create
|
| IMPORTANT:
|
| If createCamera accepts a stationId, the controller/service
| should also verify that a station_manager/station_staff
| user is allowed to create the camera for that station.
|
*/

router.post(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_CREATE,
  ),
  validate(
    createCameraSchema,
  ),
  createCamera,
);


/*
|--------------------------------------------------------------------------
| GET SINGLE CAMERA
|--------------------------------------------------------------------------
|
| GET /api/cameras/:id
|
| Permission:
|   camera.view
|
| IMPORTANT:
|
| If this endpoint allows station_manager/station_staff
| access, the controller/service should verify that the
| camera belongs to req.user.stationId.
|
*/

router.get(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_VIEW,
  ),
  getCameraById,
);


/*
|--------------------------------------------------------------------------
| UPDATE CAMERA
|--------------------------------------------------------------------------
|
| PATCH /api/cameras/:id
|
| Permission:
|   camera.update
|
*/

router.patch(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_UPDATE,
  ),
  validate(
    updateCameraSchema,
  ),
  updateCamera,
);


/*
|--------------------------------------------------------------------------
| DELETE CAMERA
|--------------------------------------------------------------------------
|
| DELETE /api/cameras/:id
|
| Permission:
|   camera.delete
|
*/

router.delete(
  "/:id",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_DELETE,
  ),
  deleteCamera,
);


/*
|--------------------------------------------------------------------------
| STATUS CONTROL
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| TOGGLE CAMERA STATUS
|--------------------------------------------------------------------------
|
| PATCH /api/cameras/:id/status
|
| Permission:
|   camera.status.update
|
*/

router.patch(
  "/:id/status",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_STATUS_UPDATE,
  ),
  toggleCameraStatus,
);


/*
|--------------------------------------------------------------------------
| TOGGLE CAMERA AI
|--------------------------------------------------------------------------
|
| PATCH /api/cameras/:id/ai
|
| Permission:
|   camera.status.update
|
| AI enable/disable is treated as an operational status
| change rather than a camera configuration replacement.
|
*/

router.patch(
  "/:id/ai",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_STATUS_UPDATE,
  ),
  toggleCameraAI,
);


/*
|--------------------------------------------------------------------------
| STREAM / DIAGNOSTICS
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| TEST CAMERA STREAM
|--------------------------------------------------------------------------
|
| POST /api/cameras/:id/test
|
| Permission:
|   camera.view
|
| This is diagnostic/read access rather than camera
| configuration modification.
|
*/

router.post(
  "/:id/test",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_VIEW,
  ),
  testCameraStream,
);


/*
|--------------------------------------------------------------------------
| LIVE STREAM PROXY
|--------------------------------------------------------------------------
|
| GET /api/cameras/:id/stream
|
| Permission:
|   camera.view
|
| The controller opens the authenticated connection to
| the physical camera server-side.
|
| Camera credentials must NEVER be returned to the client.
|
*/

router.get(
  "/:id/stream",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_VIEW,
  ),
  streamCameraProxy,
);


/*
|--------------------------------------------------------------------------
| NETWORK CONFIGURATION
|--------------------------------------------------------------------------
|
| PATCH /api/cameras/:id/network
|
| Permission:
|   camera.update
|
*/

router.patch(
  "/:id/network",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_UPDATE,
  ),
  updateCameraNetwork,
);


/*
|--------------------------------------------------------------------------
| STREAM CONFIGURATION
|--------------------------------------------------------------------------
|
| PATCH /api/cameras/:id/stream-config
|
| Permission:
|   camera.update
|
| Examples:
|   FPS
|   codec
|   resolution
|
*/

router.patch(
  "/:id/stream-config",
  authMiddleware,
  requirePermission(
    PERMISSIONS.CAMERA_UPDATE,
  ),
  updateCameraStreamConfig,
);


export default router;