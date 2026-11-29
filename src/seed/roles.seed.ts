
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function seedRoles() {
  console.log("👥 Seeding system roles...");

  const superAdmin = await prisma.role.upsert({
    where: {
      name: "SUPER_ADMIN",
    },
    update: {
      displayName: "Super Administrator",
      description: "Full access to all system modules and operations.",
      isSystem: true,
      isActive: true,
    },
    create: {
      name: "SUPER_ADMIN",
      displayName: "Super Administrator",
      description: "Full access to all system modules and operations.",
      isSystem: true,
      isActive: true,
    },
  });

  // Get every active permission.
  const permissions = await prisma.permission.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  // Assign all permissions to SUPER_ADMIN.
  await prisma.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({
      where: {
        roleId: superAdmin.id,
      },
    });

    if (permissions.length > 0) {
      await tx.rolePermission.createMany({
        data: permissions.map((permission) => ({
          roleId: superAdmin.id,
          permissionId: permission.id,
        })),
        skipDuplicates: true,
      });
    }
  });

  console.log(
    `✅ SUPER_ADMIN created with ${permissions.length} permissions.`
  );
}
