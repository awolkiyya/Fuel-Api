
import { PrismaClient } from "@prisma/client";
import { AuthorizationService } from "../modules/authorization/authorization.service";

export class VehiclePolicy {
  constructor(
    private readonly db: PrismaClient,
    private readonly authorization: AuthorizationService,
  ) {}

  /**
   * Check whether the actor can view a vehicle.
   */
  async canView(
    actorId: string,
    vehicleId: string,
  ): Promise<boolean> {
    const vehicle = await this.db.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        userId: true,
        isDeleted: true,
      },
    });

    if (!vehicle || vehicle.isDeleted) {
      return false;
    }

    if (vehicle.userId === actorId) {
      return this.authorization.hasPermission(
        actorId,
        "vehicles.read.own",
      );
    }

    return this.authorization.hasPermission(
      actorId,
      "vehicles.read",
    );
  }

  /**
   * Check whether the actor can register a vehicle.
   */
  async canCreate(actorId: string, ownerId: string): Promise<boolean> {
    if (actorId === ownerId) {
      return this.authorization.hasPermission(
        actorId,
        "vehicles.create.own",
      );
    }

    return this.authorization.hasPermission(
      actorId,
      "vehicles.create",
    );
  }

  /**
   * Check whether the actor can update a vehicle.
   */
  async canUpdate(
    actorId: string,
    vehicleId: string,
  ): Promise<boolean> {
    const vehicle = await this.db.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        userId: true,
        isDeleted: true,
      },
    });

    if (!vehicle || vehicle.isDeleted) {
      return false;
    }

    if (vehicle.userId === actorId) {
      return this.authorization.hasPermission(
        actorId,
        "vehicles.update.own",
      );
    }

    return this.authorization.hasPermission(
      actorId,
      "vehicles.update",
    );
  }

  /**
   * Check whether the actor can delete a vehicle.
   */
  async canDelete(
    actorId: string,
    vehicleId: string,
  ): Promise<boolean> {
    const vehicle = await this.db.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        userId: true,
        isDeleted: true,
      },
    });

    if (!vehicle || vehicle.isDeleted) {
      return false;
    }

    if (vehicle.userId === actorId) {
      return this.authorization.hasPermission(
        actorId,
        "vehicles.delete.own",
      );
    }

    return this.authorization.hasPermission(
      actorId,
      "vehicles.delete",
    );
  }

  /**
   * Check whether the actor can verify a vehicle.
   *
   * Vehicle owners must not verify their own vehicles.
   */
  async canVerify(
    actorId: string,
    vehicleId: string,
  ): Promise<boolean> {
    const vehicle = await this.db.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        userId: true,
        isVerified: true,
        isDeleted: true,
      },
    });

    if (!vehicle || vehicle.isDeleted) {
      return false;
    }

    if (vehicle.userId === actorId || vehicle.isVerified) {
      return false;
    }

    return this.authorization.hasPermission(
      actorId,
      "vehicles.verify",
    );
  }

  /**
   * Check whether the actor can activate or deactivate a vehicle.
   */
  async canManageStatus(
    actorId: string,
    vehicleId: string,
  ): Promise<boolean> {
    const vehicle = await this.db.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        userId: true,
        isDeleted: true,
      },
    });

    if (!vehicle || vehicle.isDeleted) {
      return false;
    }

    if (vehicle.userId === actorId) {
      return false;
    }

    return this.authorization.hasPermission(
      actorId,
      "vehicles.status.manage",
    );
  }
}
