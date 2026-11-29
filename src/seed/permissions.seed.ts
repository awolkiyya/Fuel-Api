
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type PermissionDefinition = {
  module: string;
  action: string;
  displayName: string;
  description?: string;
};

const permissionDefinitions: PermissionDefinition[] = [
  // ============================================================
  // DASHBOARD
  // ============================================================
  { module: "dashboard", action: "view", displayName: "View Dashboard" },

  // ============================================================
  // USER MANAGEMENT
  // ============================================================
  { module: "users", action: "view", displayName: "View Users" },
  { module: "users", action: "create", displayName: "Create Users" },
  { module: "users", action: "update", displayName: "Update Users" },
  { module: "users", action: "delete", displayName: "Delete Users" },
  { module: "users", action: "activate", displayName: "Activate Users" },
  { module: "users", action: "deactivate", displayName: "Deactivate Users" },
  { module: "users", action: "assign_role", displayName: "Assign User Roles" },
  { module: "users", action: "assign_scope", displayName: "Assign Organizational Scope" },

  // ============================================================
  // ROLE MANAGEMENT
  // ============================================================
  { module: "roles", action: "view", displayName: "View Roles" },
  { module: "roles", action: "create", displayName: "Create Roles" },
  { module: "roles", action: "update", displayName: "Update Roles" },
  { module: "roles", action: "delete", displayName: "Delete Roles" },
  { module: "roles", action: "assign_permission", displayName: "Assign Permissions to Roles" },

  // ============================================================
  // PERMISSION MANAGEMENT
  // ============================================================
  { module: "permissions", action: "view", displayName: "View Permissions" },

  // ============================================================
  // ORGANIZATIONAL UNITS
  // ============================================================
  { module: "organizational_units", action: "view", displayName: "View Organizational Units" },
  { module: "organizational_units", action: "create", displayName: "Create Organizational Units" },
  { module: "organizational_units", action: "update", displayName: "Update Organizational Units" },
  { module: "organizational_units", action: "delete", displayName: "Delete Organizational Units" },
  { module: "organizational_units", action: "assign_user", displayName: "Assign Users to Organizational Units" },

  // ============================================================
  // STATION MANAGEMENT
  // ============================================================
  { module: "stations", action: "view", displayName: "View Stations" },
  { module: "stations", action: "create", displayName: "Create Stations" },
  { module: "stations", action: "update", displayName: "Update Stations" },
  { module: "stations", action: "delete", displayName: "Delete Stations" },
  { module: "stations", action: "approve", displayName: "Approve Stations" },
  { module: "stations", action: "assign_manager", displayName: "Assign Station Manager" },

  // ============================================================
  // FUEL MANAGEMENT
  // ============================================================
  { module: "fuels", action: "view", displayName: "View Fuels" },
  { module: "fuels", action: "create", displayName: "Create Fuels" },
  { module: "fuels", action: "update", displayName: "Update Fuels" },
  { module: "fuels", action: "delete", displayName: "Delete Fuels" },
  { module: "fuels", action: "update_price", displayName: "Update Fuel Prices" },

  // ============================================================
  // TANK MANAGEMENT
  // ============================================================
  { module: "tanks", action: "view", displayName: "View Tanks" },
  { module: "tanks", action: "create", displayName: "Create Tanks" },
  { module: "tanks", action: "update", displayName: "Update Tanks" },
  { module: "tanks", action: "delete", displayName: "Delete Tanks" },
  { module: "tanks", action: "refill", displayName: "Refill Tanks" },
  { module: "tanks", action: "adjust_stock", displayName: "Adjust Tank Stock" },
  { module: "tanks", action: "view_audit", displayName: "View Tank Audit History" },

  // ============================================================
  // DISPENSER MANAGEMENT
  // ============================================================
  { module: "dispensers", action: "view", displayName: "View Dispensers" },
  { module: "dispensers", action: "create", displayName: "Create Dispensers" },
  { module: "dispensers", action: "update", displayName: "Update Dispensers" },
  { module: "dispensers", action: "delete", displayName: "Delete Dispensers" },

  // ============================================================
  // NOZZLE MANAGEMENT
  // ============================================================
  { module: "nozzles", action: "view", displayName: "View Nozzles" },
  { module: "nozzles", action: "create", displayName: "Create Nozzles" },
  { module: "nozzles", action: "update", displayName: "Update Nozzles" },
  { module: "nozzles", action: "delete", displayName: "Delete Nozzles" },

  // ============================================================
  // VEHICLE MANAGEMENT
  // ============================================================
  { module: "vehicles", action: "view", displayName: "View Vehicles" },
  { module: "vehicles", action: "create", displayName: "Register Vehicles" },
  { module: "vehicles", action: "update", displayName: "Update Vehicles" },
  { module: "vehicles", action: "delete", displayName: "Delete Vehicles" },
  { module: "vehicles", action: "verify", displayName: "Verify Vehicles" },
  { module: "vehicles", action: "reject", displayName: "Reject Vehicle Registration" },

  // ============================================================
  // DRIVER MANAGEMENT
  // ============================================================
  { module: "drivers", action: "view", displayName: "View Drivers" },
  { module: "drivers", action: "create", displayName: "Create Drivers" },
  { module: "drivers", action: "update", displayName: "Update Drivers" },
  { module: "drivers", action: "delete", displayName: "Delete Drivers" },
  { module: "drivers", action: "verify_license", displayName: "Verify Driver License" },

  // ============================================================
  // ORGANIZATION MANAGEMENT
  // ============================================================
  { module: "organizations", action: "view", displayName: "View Organizations" },
  { module: "organizations", action: "create", displayName: "Create Organizations" },
  { module: "organizations", action: "update", displayName: "Update Organizations" },
  { module: "organizations", action: "delete", displayName: "Delete Organizations" },

  // ============================================================
  // BUSINESS LICENSE MANAGEMENT
  // ============================================================
  { module: "business_licenses", action: "view", displayName: "View Business Licenses" },
  { module: "business_licenses", action: "create", displayName: "Create Business Licenses" },
  { module: "business_licenses", action: "update", displayName: "Update Business Licenses" },
  { module: "business_licenses", action: "approve", displayName: "Approve Business Licenses" },
  { module: "business_licenses", action: "reject", displayName: "Reject Business Licenses" },
  { module: "business_licenses", action: "renew", displayName: "Renew Business Licenses" },

  // ============================================================
  // FUEL REQUEST MANAGEMENT
  // ============================================================
  { module: "fuel_requests", action: "view", displayName: "View Fuel Requests" },
  { module: "fuel_requests", action: "create", displayName: "Create Fuel Requests" },
  { module: "fuel_requests", action: "verify", displayName: "Verify Fuel Requests" },
  { module: "fuel_requests", action: "approve", displayName: "Approve Fuel Requests" },
  { module: "fuel_requests", action: "assign", displayName: "Assign Fuel Requests" },
  { module: "fuel_requests", action: "reject", displayName: "Reject Fuel Requests" },
  { module: "fuel_requests", action: "cancel", displayName: "Cancel Fuel Requests" },
  { module: "fuel_requests", action: "dispense", displayName: "Dispense Fuel" },
  { module: "fuel_requests", action: "complete", displayName: "Complete Fuel Requests" },

  // ============================================================
  // TRANSACTION MANAGEMENT
  // ============================================================
  { module: "transactions", action: "view", displayName: "View Transactions" },
  { module: "transactions", action: "create", displayName: "Create Transactions" },
  { module: "transactions", action: "update", displayName: "Update Transactions" },
  { module: "transactions", action: "refund", displayName: "Refund Transactions" },
  { module: "transactions", action: "export", displayName: "Export Transactions" },

  // ============================================================
  // QUOTA MANAGEMENT
  // ============================================================
  { module: "quotas", action: "view", displayName: "View Fuel Quotas" },
  { module: "quotas", action: "create", displayName: "Create Fuel Quotas" },
  { module: "quotas", action: "update", displayName: "Update Fuel Quotas" },
  { module: "quotas", action: "assign", displayName: "Assign Fuel Quotas" },
  { module: "quotas", action: "cancel", displayName: "Cancel Fuel Quotas" },

  // ============================================================
  // CAMERA AND SURVEILLANCE
  // ============================================================
  { module: "cameras", action: "view", displayName: "View Cameras" },
  { module: "cameras", action: "create", displayName: "Register Cameras" },
  { module: "cameras", action: "update", displayName: "Update Cameras" },
  { module: "cameras", action: "delete", displayName: "Delete Cameras" },
  { module: "cameras", action: "view_stream", displayName: "View Camera Streams" },

  // ============================================================
  // AI SURVEILLANCE
  // ============================================================
  { module: "surveillance", action: "view", displayName: "View AI Surveillance" },
  { module: "surveillance", action: "view_events", displayName: "View AI Events" },
  { module: "surveillance", action: "manage_alerts", displayName: "Manage Surveillance Alerts" },

  // ============================================================
  // CONGESTION MANAGEMENT
  // ============================================================
  { module: "congestion", action: "view", displayName: "View Congestion" },
  { module: "congestion", action: "manage", displayName: "Manage Congestion" },

  // ============================================================
  // RISK MANAGEMENT
  // ============================================================
  { module: "risks", action: "view", displayName: "View Risks" },
  { module: "risks", action: "investigate", displayName: "Investigate Risks" },
  { module: "risks", action: "resolve", displayName: "Resolve Risks" },

  // ============================================================
  // REPORT MANAGEMENT
  // ============================================================
  { module: "reports", action: "view", displayName: "View Reports" },
  { module: "reports", action: "export", displayName: "Export Reports" },

  // ============================================================
  // NOTIFICATIONS
  // ============================================================
  { module: "notifications", action: "view", displayName: "View Notifications" },
  { module: "notifications", action: "create", displayName: "Create Notifications" },
  { module: "notifications", action: "send", displayName: "Send Notifications" },

  // ============================================================
  // SETTINGS
  // ============================================================
  { module: "settings", action: "view", displayName: "View Settings" },
  { module: "settings", action: "update", displayName: "Update Settings" },

  // ============================================================
  // AUDIT LOGS
  // ============================================================
  { module: "audit_logs", action: "view", displayName: "View Audit Logs" },
  { module: "audit_logs", action: "export", displayName: "Export Audit Logs" },
];

export async function seedPermissions() {
  console.log("🔐 Seeding permissions...");

  for (const permission of permissionDefinitions) {
    const name = `${permission.module}.${permission.action}`;

    await prisma.permission.upsert({
      where: { name },
      update: {
        module: permission.module,
        action: permission.action,
        displayName: permission.displayName,
        description: permission.description,
        isActive: true,
      },
      create: {
        name,
        module: permission.module,
        action: permission.action,
        displayName: permission.displayName,
        description: permission.description,
        isActive: true,
      },
    });
  }

  console.log(
    `✅ ${permissionDefinitions.length} permissions seeded successfully.`
  );
}
