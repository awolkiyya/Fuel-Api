
import "dotenv/config";

import {
  PrismaClient,
  UserRole,
  UserStatus,
  Gender,
} from "@prisma/client";

import bcrypt from "bcrypt";

import { seedRejectionReasons } from "./rejectionReason.seed";
import { seedOrganizationalUnits } from "./organizationalUnit.seeder";
import { seedPermissions } from "./permissions.seed";
import { seedRoles } from "./roles.seed";

// Optional sample data:
// import { seedVehicles } from "./vehicles.seed";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@system.com";
  const adminPhone = "0900000000";

  console.log("🌱 Database seeding started...");

  // =====================================================
  // 1. ORGANIZATIONAL UNITS
  // =====================================================

  console.log("🏢 Seeding organizational units...");

  await seedOrganizationalUnits();

  // =====================================================
  // 2. PERMISSIONS
  // =====================================================

  console.log("🔐 Seeding permissions...");

  await seedPermissions();

  // =====================================================
  // 3. SUPER ADMIN ROLE
  // =====================================================

  console.log("👥 Seeding SUPER_ADMIN role...");

  await seedRoles();

  // =====================================================
  // 4. SYSTEM ADMINISTRATOR
  // =====================================================

  console.log("👤 Checking system administrator...");

  let admin = await prisma.user.findUnique({
    where: {
      email: adminEmail,
    },
  });

  if (!admin) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;

    if (!initialPassword) {
      throw new Error(
        "ADMIN_INITIAL_PASSWORD environment variable is required."
      );
    }

    const hashedPassword = await bcrypt.hash(initialPassword, 10);

    admin = await prisma.user.create({
      data: {
        full_name: "System Admin",
        email: adminEmail,
        phone: adminPhone,
        password: hashedPassword,
        role: UserRole.admin,
        status: UserStatus.ACTIVE,
        gender: Gender.MALE,
        profile_image: null,
      },
    });

    console.log("✅ System administrator created.");
  } else {
    console.log("ℹ️ System administrator already exists.");
  }

  // =====================================================
  // 5. ASSIGN SUPER ADMIN ROLE
  // =====================================================

  console.log("🔑 Assigning SUPER_ADMIN role...");

  const superAdminRole = await prisma.role.findUnique({
    where: {
      name: "SUPER_ADMIN",
    },
  });

  if (!superAdminRole) {
    throw new Error(
      "SUPER_ADMIN role not found. Check the roles seeder."
    );
  }

  await prisma.userRoleAssignment.upsert({
    where: {
      userId_roleId: {
        userId: admin.id,
        roleId: superAdminRole.id,
      },
    },
    update: {},
    create: {
      userId: admin.id,
      roleId: superAdminRole.id,
      assignedBy: "SYSTEM",
    },
  });

  console.log("✅ SUPER_ADMIN role assigned.");

  // =====================================================
  // 6. MASTER DATA
  // =====================================================

  console.log("📋 Seeding master data...");

  await seedRejectionReasons();

  // =====================================================
  // 7. OPTIONAL SAMPLE DATA
  // =====================================================

  // await seedVehicles(admin.id);

  // =====================================================
  // COMPLETED
  // =====================================================

  console.log("✅ Database seeded successfully.");
}

main()
  .catch((error) => {
    console.error("❌ Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
