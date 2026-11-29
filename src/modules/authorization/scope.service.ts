
import {
    OrganizationalUnitType,
    PrismaClient,
  } from "@prisma/client";
  
  export interface UserScopeInfo {
    id: string;
    name: string;
    code: string;
    type: OrganizationalUnitType;
    parentId: string | null;
  }
  
  export interface ScopeAccessResult {
    allowed: boolean;
    reason?: string;
    matchedScope?: UserScopeInfo;
  }
  
  export class ScopeService {
    constructor(private readonly db: PrismaClient) {}
  
    /**
     * Retrieve all active organizational scopes assigned to a user.
     */
    async getUserScopes(userId: string): Promise<UserScopeInfo[]> {
      const assignments = await this.db.userScope.findMany({
        where: {
          userId,
          organizationalUnit: {
            isActive: true,
          },
        },
        select: {
          organizationalUnit: {
            select: {
              id: true,
              name: true,
              code: true,
              type: true,
              parentId: true,
            },
          },
        },
      });
  
      return assignments.map(
        (assignment) => assignment.organizationalUnit,
      );
    }
  
    /**
     * Check whether a user has an assigned scope.
     *
     * A scope grants access to itself and its descendants.
     */
    async canAccessUnit(
      userId: string,
      targetUnitId: string,
    ): Promise<boolean> {
      const result = await this.checkUnitAccess(
        userId,
        targetUnitId,
      );
  
      return result.allowed;
    }
  
    /**
     * Detailed organizational-unit access check.
     */
    async checkUnitAccess(
      userId: string,
      targetUnitId: string,
    ): Promise<ScopeAccessResult> {
      const target = await this.db.organizationalUnit.findUnique({
        where: { id: targetUnitId },
        select: {
          id: true,
          name: true,
          code: true,
          type: true,
          parentId: true,
          isActive: true,
        },
      });
  
      if (!target || !target.isActive) {
        return {
          allowed: false,
          reason: "Organizational unit not found or inactive.",
        };
      }
  
      const assignedScopes = await this.getUserScopes(userId);
  
      if (assignedScopes.length === 0) {
        return {
          allowed: false,
          reason: "User has no active organizational scope.",
        };
      }
  
      const targetAncestors = await this.getAncestorIds(targetUnitId);
  
      const matchedScope = assignedScopes.find(
        (scope) =>
          scope.id === targetUnitId ||
          targetAncestors.includes(scope.id),
      );
  
      if (!matchedScope) {
        return {
          allowed: false,
          reason: "Target unit is outside the user's assigned scope.",
        };
      }
  
      return {
        allowed: true,
        matchedScope,
      };
    }
  
    /**
     * Check whether a user can access a station.
     *
     * Station scope is resolved through its assigned wereda
     * or other organizational unit.
     */
    async canAccessStation(
      userId: string,
      stationId: string,
    ): Promise<boolean> {
      const station = await this.db.station.findUnique({
        where: { id: stationId },
        select: {
          id: true,
          organizationalUnitId: true,
        },
      });
  
      if (!station?.organizationalUnitId) {
        return false;
      }
  
      return this.canAccessUnit(
        userId,
        station.organizationalUnitId,
      );
    }
  
    /**
     * Retrieve all descendant organizational units.
     *
     * Example:
     * City -> all subcities and weredas.
     * Subcity -> all its weredas.
     */
    async getDescendantUnits(
      unitId: string,
    ): Promise<UserScopeInfo[]> {
      const root = await this.db.organizationalUnit.findUnique({
        where: { id: unitId },
        select: {
          id: true,
          isActive: true,
        },
      });
  
      if (!root || !root.isActive) {
        return [];
      }
  
      const descendants: UserScopeInfo[] = [];
      let currentParentIds = [unitId];
  
      while (currentParentIds.length > 0) {
        const children = await this.db.organizationalUnit.findMany({
          where: {
            parentId: {
              in: currentParentIds,
            },
            isActive: true,
          },
          select: {
            id: true,
            name: true,
            code: true,
            type: true,
            parentId: true,
          },
        });
  
        if (children.length === 0) {
          break;
        }
  
        descendants.push(...children);
        currentParentIds = children.map((child) => child.id);
      }
  
      return descendants;
    }
  
    /**
     * Retrieve all organizational units accessible to a user.
     *
     * Includes the user's assigned units and all descendants.
     */
    async getAccessibleUnits(
      userId: string,
    ): Promise<UserScopeInfo[]> {
      const assignedScopes = await this.getUserScopes(userId);
  
      const accessibleUnits = new Map<string, UserScopeInfo>();
  
      for (const scope of assignedScopes) {
        accessibleUnits.set(scope.id, scope);
  
        const descendants = await this.getDescendantUnits(scope.id);
  
        for (const descendant of descendants) {
          accessibleUnits.set(descendant.id, descendant);
        }
      }
  
      return [...accessibleUnits.values()];
    }
  
    /**
     * Retrieve all accessible organizational-unit IDs.
     */
    async getAccessibleUnitIds(userId: string): Promise<string[]> {
      const units = await this.getAccessibleUnits(userId);
  
      return units.map((unit) => unit.id);
    }
  
    /**
     * Assign an organizational scope to a user.
     */
    async assignScope(
      userId: string,
      organizationalUnitId: string,
    ) {
      const [user, unit] = await Promise.all([
        this.db.user.findUnique({
          where: { id: userId },
          select: { id: true },
        }),
        this.db.organizationalUnit.findUnique({
          where: { id: organizationalUnitId },
          select: {
            id: true,
            isActive: true,
          },
        }),
      ]);
  
      if (!user) {
        throw new Error("User not found.");
      }
  
      if (!unit || !unit.isActive) {
        throw new Error("Organizational unit not found or inactive.");
      }
  
      return this.db.userScope.upsert({
        where: {
          userId_organizationalUnitId: {
            userId,
            organizationalUnitId,
          },
        },
        create: {
          userId,
          organizationalUnitId,
        },
        update: {},
      });
    }
  
    /**
     * Remove an organizational scope from a user.
     */
    async removeScope(
      userId: string,
      organizationalUnitId: string,
    ) {
      return this.db.userScope.deleteMany({
        where: {
          userId,
          organizationalUnitId,
        },
      });
    }
  
    /**
     * Replace all organizational scopes assigned to a user.
     */
    async syncScopes(
      userId: string,
      organizationalUnitIds: string[],
    ) {
      return this.db.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true },
        });
  
        if (!user) {
          throw new Error("User not found.");
        }
  
        const uniqueIds = [...new Set(organizationalUnitIds)];
  
        if (uniqueIds.length > 0) {
          const units = await tx.organizationalUnit.findMany({
            where: {
              id: { in: uniqueIds },
              isActive: true,
            },
            select: { id: true },
          });
  
          if (units.length !== uniqueIds.length) {
            throw new Error(
              "One or more organizational units do not exist or are inactive.",
            );
          }
        }
  
        await tx.userScope.deleteMany({
          where: { userId },
        });
  
        if (uniqueIds.length > 0) {
          await tx.userScope.createMany({
            data: uniqueIds.map((organizationalUnitId) => ({
              userId,
              organizationalUnitId,
            })),
          });
        }
  
        return tx.userScope.findMany({
          where: { userId },
          include: {
            organizationalUnit: true,
          },
        });
      });
    }
  
    /**
     * Get all ancestor IDs of an organizational unit.
     *
     * Example:
     * Wereda -> Subcity -> City.
     */
    private async getAncestorIds(
      unitId: string,
    ): Promise<string[]> {
      const ancestors: string[] = [];
      const visited = new Set<string>();
  
      let current = await this.db.organizationalUnit.findUnique({
        where: { id: unitId },
        select: { parentId: true },
      });
  
      while (current?.parentId) {
        const parentId = current.parentId;
  
        if (visited.has(parentId)) {
          throw new Error(
            "Circular organizational hierarchy detected.",
          );
        }
  
        visited.add(parentId);
        ancestors.push(parentId);
  
        current = await this.db.organizationalUnit.findUnique({
          where: { id: parentId },
          select: { parentId: true },
        });
      }
  
      return ancestors;
    }
  }
  