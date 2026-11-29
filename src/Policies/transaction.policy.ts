
import { PrismaClient } from "@prisma/client";
import { AuthorizationService } from "../modules/authorization/authorization.service";

export class TransactionPolicy {
  constructor(
    private readonly db: PrismaClient,
    private readonly authorization: AuthorizationService,
  ) {}

  /**
   * Check whether the actor can view a transaction.
   */
  async canView(
    actorId: string,
    transactionId: string,
  ): Promise<boolean> {
    const transaction = await this.db.transaction.findUnique({
      where: { id: transactionId },
      select: {
        id: true,
        userId: true,
        attendantId: true,
        stationId: true,
      },
    });

    if (!transaction) {
      return false;
    }

    // Personal transaction access.
    if (
      transaction.userId === actorId ||
      transaction.attendantId === actorId
    ) {
      return this.authorization.hasPermission(
        actorId,
        "transactions.read.own",
      );
    }

    // Global transaction access.
    const hasGlobalAccess = await this.authorization.hasPermission(
      actorId,
      "transactions.read.all",
    );

    if (hasGlobalAccess) {
      return true;
    }

    // Station-level transaction access.
    const hasStationPermission =
      await this.authorization.hasPermission(
        actorId,
        "transactions.read",
      );

    if (!hasStationPermission) {
      return false;
    }

    return this.belongsToActorStation(
      actorId,
      transaction.stationId,
    );
  }

  /**
   * Check whether the actor can create a transaction
   * at a particular station.
   */
  async canCreate(
    actorId: string,
    stationId: string,
  ): Promise<boolean> {
    const allowed = await this.authorization.hasPermission(
      actorId,
      "transactions.create",
    );

    if (!allowed) {
      return false;
    }

    const hasGlobalScope = await this.authorization.hasPermission(
      actorId,
      "transactions.scope.all",
    );

    if (hasGlobalScope) {
      const station = await this.db.station.findUnique({
        where: { id: stationId },
        select: { id: true },
      });

      return station !== null;
    }

    return this.belongsToActorStation(actorId, stationId);
  }

  /**
   * Check whether the actor can void a transaction.
   *
   * Financial transaction changes should be handled through
   * explicit reversal/void workflows, not ordinary updates.
   */
  async canVoid(
    actorId: string,
    transactionId: string,
  ): Promise<boolean> {
    const transaction = await this.db.transaction.findUnique({
      where: { id: transactionId },
      select: {
        id: true,
        stationId: true,
      },
    });

    if (!transaction) {
      return false;
    }

    const allowed = await this.authorization.hasPermission(
      actorId,
      "transactions.void",
    );

    if (!allowed) {
      return false;
    }

    const hasGlobalScope = await this.authorization.hasPermission(
      actorId,
      "transactions.scope.all",
    );

    if (hasGlobalScope) {
      return true;
    }

    return this.belongsToActorStation(
      actorId,
      transaction.stationId,
    );
  }

  /**
   * Check whether the actor can access a station.
   *
   * A station manager is identified through managedStation.
   * Station staff are identified through stationId.
   */
  private async belongsToActorStation(
    actorId: string,
    stationId: string,
  ): Promise<boolean> {
    const actor = await this.db.user.findUnique({
      where: { id: actorId },
      select: {
        stationId: true,
        managedStation: {
          select: { id: true },
        },
      },
    });

    if (!actor) {
      return false;
    }

    return (
      actor.stationId === stationId ||
      actor.managedStation?.id === stationId
    );
  }
}
