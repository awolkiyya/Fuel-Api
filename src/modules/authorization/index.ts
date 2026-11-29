import { prisma } from "../../lib/prisma";

import { AuthorizationService } from "./authorization.service";
import { PermissionService } from "./permission.service";
import { RoleService } from "./role.service";

export const authorizationService =
  new AuthorizationService(prisma);

export const permissionService =
  new PermissionService(prisma);

export const roleService =
  new RoleService(prisma);