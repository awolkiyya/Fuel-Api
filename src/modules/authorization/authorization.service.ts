import { Prisma, PrismaClient } from "@prisma/client";
import { PermissionService } from "./permission.service";
import type {
  AuthorizationContext,
  AuthorizationResult,
} from "./authorization.types";

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export class AuthorizationService {
  private readonly permissionService: PermissionService;

  constructor(private readonly db: DatabaseClient) {
    this.permissionService = new PermissionService(db);
  }

  /**
   * Determine whether a user has a permission.
   */
  async can(
    userId: string,
    permission: string,
    context?: AuthorizationContext,
  ): Promise<AuthorizationResult> {
    if (!userId) {
      return {
        allowed: false,
        permission,
        reason: "Authentication is required.",
      };
    }

    if (!permission) {
      return {
        allowed: false,
        permission,
        reason: "A permission key is required.",
      };
    }

    const hasPermission =
      await this.permissionService.userHasPermission(
        userId,
        permission,
      );

    if (!hasPermission) {
      return {
        allowed: false,
        permission,
        reason: "The user does not have the required permission.",
      };
    }

    /*
     * Resource-level policies should be evaluated separately.
     *
     * For example:
     * - Is the fuel request associated with the user's station?
     * - Is the request awaiting approval?
     *
     * The permission check alone does not establish these conditions.
     */
    void context;

    return {
      allowed: true,
      permission,
    };
  }

  /**
   * Convenience method returning a boolean.
   */
  async hasPermission(
    userId: string,
    permission: string,
  ): Promise<boolean> {
    return this.permissionService.userHasPermission(
      userId,
      permission,
    );
  }

  /**
   * Get all effective permissions for a user.
   */
  async getPermissions(userId: string): Promise<string[]> {
    return this.permissionService.getUserPermissions(userId);
  }

  /**
   * Require a permission or throw an authorization error.
   */
  async authorize(
    userId: string,
    permission: string,
    context?: AuthorizationContext,
  ): Promise<void> {
    const result = await this.can(userId, permission, context);

    if (!result.allowed) {
      throw new Error(result.reason ?? "Forbidden.");
    }
  }
}