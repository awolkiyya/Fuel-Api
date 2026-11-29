import { Prisma, PrismaClient } from "@prisma/client";
import type {
  RoleDefinition,
} from "./authorization.types";

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export class RoleService {
  constructor(private readonly db: DatabaseClient) {}

  /**
   * Create a role.
   */
  async create(input: RoleDefinition) {
    return this.db.role.create({
      data: {
        name: input.name,
        displayName: input.displayName,
        description: input.description,
      },
    });
  }

  /**
   * Retrieve all roles with their permissions.
   */
  async findAll() {
    return this.db.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
      orderBy: {
        displayName: "asc",
      },
    });
  }

  /**
   * Find a role by its unique name.
   */
  async findByName(name: string) {
    return this.db.role.findUnique({
      where: { name },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });
  }

  /**
   * Assign a role to a user.
   */
  async assignRoleToUser(userId: string, roleId: string) {
    const role = await this.db.role.findUnique({
      where: { id: roleId },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!role) {
      throw new Error("Role not found.");
    }

    if (!role.isActive) {
      throw new Error("Cannot assign an inactive role.");
    }

    return this.db.userRoleAssignment.upsert({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
      create: {
        userId,
        roleId,
      },
      update: {},
    });
  }

  /**
   * Remove a role from a user.
   */
  async removeRoleFromUser(userId: string, roleId: string) {
    return this.db.userRoleAssignment.deleteMany({
      where: {
        userId,
        roleId,
      },
    });
  }

  /**
   * Replace all permissions assigned to a role.
   *
   * Runs atomically: either all assignments succeed or none do.
   */
  async syncPermissions(
    roleId: string,
    permissionIds: string[],
  ) {
    return this.db.$transaction(async (tx) => {
      const role = await tx.role.findUnique({
        where: { id: roleId },
        select: { id: true },
      });

      if (!role) {
        throw new Error("Role not found.");
      }

      const uniquePermissionIds = [...new Set(permissionIds)];

      if (uniquePermissionIds.length > 0) {
        const existingPermissions = await tx.permission.count({
          where: {
            id: {
              in: uniquePermissionIds,
            },
          },
        });

        if (existingPermissions !== uniquePermissionIds.length) {
          throw new Error("One or more permissions do not exist.");
        }
      }

      await tx.rolePermission.deleteMany({
        where: { roleId },
      });

      if (uniquePermissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: uniquePermissionIds.map((permissionId) => ({
            roleId,
            permissionId,
          })),
          skipDuplicates: true,
        });
      }

      return tx.role.findUnique({
        where: { id: roleId },
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      });
    });
  }

  /**
   * Add one permission to a role.
   */
  async addPermission(roleId: string, permissionId: string) {
    return this.db.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId,
          permissionId,
        },
      },
      create: {
        roleId,
        permissionId,
      },
      update: {},
    });
  }

  /**
   * Remove one permission from a role.
   */
  async removePermission(roleId: string, permissionId: string) {
    return this.db.rolePermission.deleteMany({
      where: {
        roleId,
        permissionId,
      },
    });
  }

  /**
   * Activate or deactivate a role.
   */
  async setActive(roleId: string, isActive: boolean) {
    return this.db.role.update({
      where: { id: roleId },
      data: { isActive },
    });
  }

  /**
   * Update role metadata.
   *
   * System roles cannot be renamed or deleted through ordinary
   * administrative operations.
   */
  async update(
    roleId: string,
    input: Partial<RoleDefinition>,
  ) {
    const role = await this.db.role.findUnique({
      where: { id: roleId },
      select: {
        id: true,
        isSystem: true,
      },
    });

    if (!role) {
      throw new Error("Role not found.");
    }

    if (role.isSystem && input.name !== undefined) {
      throw new Error("System role names cannot be changed.");
    }

    return this.db.role.update({
      where: { id: roleId },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.displayName !== undefined && {
          displayName: input.displayName,
        }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
      },
    });
  }

  /**
   * Delete a role.
   */
  async delete(roleId: string) {
    const role = await this.db.role.findUnique({
      where: { id: roleId },
      select: {
        id: true,
        isSystem: true,
      },
    });

    if (!role) {
      throw new Error("Role not found.");
    }

    if (role.isSystem) {
      throw new Error("System roles cannot be deleted.");
    }

    return this.db.role.delete({
      where: { id: roleId },
    });
  }
}