import prisma from "../../config/db";
import type {
  PermissionDefinition,
} from "./authorization.types";

type DatabaseClient = prisma;

export class PermissionService {
  constructor(private readonly db: DatabaseClient) {}

  /**
   * Create a permission.
   */
  async create(input: PermissionDefinition) {
    return this.db.permission.create({
      data: {
        key: input.key,
        name: input.name,
        description: input.description,
        module: input.module,
        action: input.action,
      },
    });
  }

  /**
   * Retrieve all permissions.
   */
  async findAll() {
    return this.db.permission.findMany({
      orderBy: [
        { module: "asc" },
        { action: "asc" },
      ],
    });
  }

  /**
   * Find a permission by its unique key.
   */
  async findByKey(key: string) {
    return this.db.permission.findUnique({
      where: { key },
    });
  }

  /**
   * Retrieve all permissions assigned to a user's active roles.
   */
  async getUserPermissions(userId: string): Promise<string[]> {
    const assignments = await this.db.userRoleAssignment.findMany({
      where: {
        userId,
        role: {
          isActive: true,
        },
      },
      select: {
        role: {
          select: {
            permissions: {
              select: {
                permission: {
                  select: {
                    key: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const permissionKeys = assignments.flatMap((assignment) =>
      assignment.role.permissions.map(
        (rolePermission) => rolePermission.permission.key,
      ),
    );

    return [...new Set(permissionKeys)];
  }

  /**
   * Check whether a user has a specific permission.
   */
  async userHasPermission(
    userId: string,
    permissionKey: string,
  ): Promise<boolean> {
    const assignment = await this.db.userRoleAssignment.findFirst({
      where: {
        userId,
        role: {
          isActive: true,
          permissions: {
            some: {
              permission: {
                key: permissionKey,
              },
            },
          },
        },
      },
      select: {
        userId: true,
      },
    });

    return assignment !== null;
  }

  /**
   * Update permission metadata.
   *
   * Permission keys are intentionally immutable here because
   * they are referenced throughout application authorization logic.
   */
  async update(
    id: string,
    input: Partial<Omit<PermissionDefinition, "key">>,
  ) {
    return this.db.permission.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.module !== undefined && { module: input.module }),
        ...(input.action !== undefined && { action: input.action }),
      },
    });
  }

  /**
   * Delete a permission.
   *
   * The database relation should use the configured referential
   * behavior. Consider restricting deletion of permissions in use.
   */
  async delete(id: string) {
    return this.db.permission.delete({
      where: { id },
    });
  }
}