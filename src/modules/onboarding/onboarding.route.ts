import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";

import {
  updateProfile,
} from "./onboarding.controller";

import { updateProfileSchema } from "../../schemas/onboarding.schema";

const router = Router();

// =========================
// UPDATE ONBOARDING PROFILE
// =========================
router.put(
  "/complete",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfile
);

export default router;