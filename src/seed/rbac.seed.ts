import { seedPermissions } from "./permissions.seed";
import { seedRoles } from "./roles.seed";

export async function seedRbac() {
  await seedPermissions();
  await seedRoles();
}