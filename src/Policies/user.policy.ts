
import { PrismaClient } from "@prisma/client";
import { AuthorizationService } from "../modules/authorization/authorization.service";

export class UserPolicy {
  constructor(
    private readonly db: PrismaClient,
    private readonly authorization: AuthorizationService,
  ) {}

  /**
   * Check whether the actor can view a user.
   */
  async canView(actorId: string, targetUserId: string): Promise<boolean> {
    if (actorId === targetUserId) {
      return this.authorization.hasPermission(
        actorId,
        "users.profile.read",
      );
    }

    const allowed = await this.authorization.hasPermission(
      actorId,
      "users.read",
    );

    if (!allowed) {
      return false;
    }

    return this.isWithinUserScope(actorId, targetUserId);
  }

  /**
   * Check whether the actor can update a user.
   */
  async canUpdate(actorId: string, targetUserId: string): Promise<boolean> {
    if (actorId === targetUserId) {
      return this.authorization.hasPermission(
        actorId,
        "users.profile.update",
      );
    }

    const allowed = await this.authorization.hasPermission(
      actorId,
      "users.update",
    );

    if (!allowed) {
      return false;
    }

    return this.isWithinUserScope(actorId, targetUserId);
  }

  /**
   * Check whether the actor can delete a user.
   */
  async canDelete(actorId: string, targetUserId: string): Promise<boolean> {
    if (actorId === targetUserId) {
      return false;
    }

    const allowed = await this.authorization.hasPermission(
      actorId,
      "users.delete",
    );

    if (!allowed) {
      return false;
    }

    return this.isWithinUserScope(actorId, targetUserId);
  }

  /**
   * Check whether the actor can assign roles to another user.
   */
  async canManageRoles(
    actorId: string,
    targetUserId: string,
  ): Promise<boolean> {
    if (actorId === targetUserId) {
      return false;
    }

    const allowed = await this.authorization.hasPermission(
      actorId,
      "users.roles.manage",
    );

    if (!allowed) {
      return false;
    }

    return this.isWithinUserScope(actorId, targetUserId);
  }

  /**
   * Check whether a target user belongs to the actor's scope.
   *
   * Users with users.scope.all can manage users across stations.
   * Otherwise, the actor must share a station with the target.
   */
  private async isWithinUserScope(
    actorId: string,
    targetUserId: string,
  ): Promise<boolean> {
    const hasGlobalScope = await this.authorization.hasPermission(
      actorId,
      "users.scope.all",
    );

    if (hasGlobalScope) {
      const target = await this.db.user.findUnique({
        where: { id: targetUserId },
        select: { id: true },
      });

      return target !== null;
    }

    const [actor, target] = await Promise.all([
      this.db.user.findUnique({
        where: { id: actorId },
        select: {
          stationId: true,
          managedStation: {
            select: { id: true },
          },
        },
      }),
      this.db.user.findUnique({
        where: { id: targetUserId },
        select: {
          id: true,
          stationId: true,
        },
      }),
    ]);

    if (!actor || !target) {
      return false;
    }

    const actorStationIds = [
      actor.stationId,
      actor.managedStation?.id,
    ].filter((id): id is string => Boolean(id));

    return (
      target.stationId !== null &&
      actorStationIds.includes(target.stationId)
    );
  }
}
