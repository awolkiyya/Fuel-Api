
import type {
    Request,
    Response,
    NextFunction,
  } from "express";
  
  import { authorizationService } from "../modules/authorization";
  
  import {
    ForbiddenError,
    UnauthorizedError,
  } from "../utils/errors";
  
  /**
   * Middleware factory for RBAC permission checks.
   *
   * Must run after authentication middleware.
   */
  export const requirePermission = (...permissions: string[]) => {
    if (permissions.length === 0) {
      throw new Error(
        "At least one permission must be provided.",
      );
    }
  
    return async (
      req: Request,
      _res: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const userId = req.user?.id;
  
        if (!userId) {
          throw new UnauthorizedError(
            "Authentication is required.",
          );
        }
  
        // Require ALL specified permissions.
        for (const permission of permissions) {
          const allowed =
            await authorizationService.hasPermission(
              userId,
              permission,
            );
  
          if (!allowed) {
            throw new ForbiddenError(
              `Missing required permission: ${permission}`,
            );
          }
        }
  
        next();
      } catch (error) {
        next(error);
      }
    };
  };
  