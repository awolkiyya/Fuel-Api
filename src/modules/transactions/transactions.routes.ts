import { Router } from "express";

import {
  createOrganizationTransaction,
  createTransaction,
  getTransactions,
} from "./transactions.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
  PERMISSIONS,
  requirePermission,
} from "../../middlewares/authorization.middleware";

import { validate } from "../../middlewares/validate.middleware";

import {
  createTransactionSchema,
} from "../../schemas/transactions.schema";

const router = Router();

/**
 * =====================================================
 * NORMAL FUEL TRANSACTIONS
 * =====================================================
 */

/**
 * POST /api/transactions
 *
 * Create a fuel transaction.
 *
 * Requires:
 *   transaction.create
 */
router.post(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.TRANSACTION_CREATE,
  ),
  validate(
    createTransactionSchema,
  ),
  createTransaction,
);

/**
 * =====================================================
 * GET TRANSACTIONS
 * =====================================================
 *
 * GET /api/transactions
 *
 * Requires:
 *   transaction.view
 */
router.get(
  "/",
  authMiddleware,
  requirePermission(
    PERMISSIONS.TRANSACTION_VIEW,
  ),
  getTransactions,
);

/**
 * =====================================================
 * ORGANIZATION FUEL TRANSACTIONS
 * =====================================================
 *
 * POST /api/transactions/organization
 *
 * Dispense fuel to an organization.
 *
 * Requires:
 *   transaction.create
 *
 * IMPORTANT:
 * This endpoint must NOT be public.
 */
router.post(
  "/organization",
  authMiddleware,
  requirePermission(
    PERMISSIONS.TRANSACTION_CREATE,
  ),
  createOrganizationTransaction,
);

export default router;