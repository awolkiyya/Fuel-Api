
import { prisma } from "../lib/prisma";
import { authorizationService } from "../modules/authorization";

import { UserPolicy } from "./user.policy";
import { TransactionPolicy } from "./transaction.policy";
import { VehiclePolicy } from "./vehicle.policy";

export const userPolicy = new UserPolicy(
  prisma,
  authorizationService,
);

export const transactionPolicy = new TransactionPolicy(
  prisma,
  authorizationService,
);

export const vehiclePolicy = new VehiclePolicy(
  prisma,
  authorizationService,
);
