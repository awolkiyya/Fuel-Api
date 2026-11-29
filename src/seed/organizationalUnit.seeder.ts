
import {
  Prisma,
  PrismaClient,
  OrganizationalUnitType,
} from "@prisma/client";

const prisma = new PrismaClient();

export async function seedOrganizationalUnits(
  client: PrismaClient = prisma
): Promise<void> {
  console.log("🏢 Seeding organizational units...");

  await client.$transaction(
    async (tx: Prisma.TransactionClient) => {
      // =====================================================
      // 1. CITY
      // =====================================================

      const city = await tx.organizationalUnit.upsert({
        where: {
          code: "ADAMA",
        },
        update: {
          name: "Adama",
          type: OrganizationalUnitType.CITY,
          parentId: null,
          isActive: true,
        },
        create: {
          name: "Adama",
          code: "ADAMA",
          type: OrganizationalUnitType.CITY,
          parentId: null,
          isActive: true,
        },
      });

      // =====================================================
      // 2. SUBCITIES
      // =====================================================

      const subcitiesData = [
        {
          key: "Abbaa Gadaa",
          name: "Kutaa Magaalaa Abbaa Gadaa",
          code: "ADM-AG",
        },
        {
          key: "Boolee",
          name: "Kutaa Magaalaa Boolee",
          code: "ADM-BO",
        },
        {
          key: "Daabee",
          name: "Kutaa Magaalaa Daabee",
          code: "ADM-DA",
        },
        {
          key: "Bokkuu Shanan",
          name: "Kutaa Magaalaa Bokkuu Shanan",
          code: "ADM-BS",
        },
        {
          key: "Luugoo",
          name: "Kutaa Magaalaa Luugoo",
          code: "ADM-LG",
        },
        {
          key: "Dambalaa",
          name: "Kutaa Magaalaa Dambalaa",
          code: "ADM-DM",
        },
      ];

      const subcities: Record<string, string> = {};

      for (const item of subcitiesData) {
        const subcity = await tx.organizationalUnit.upsert({
          where: {
            code: item.code,
          },
          update: {
            name: item.name,
            type: OrganizationalUnitType.SUBCITY,
            parentId: city.id,
            isActive: true,
          },
          create: {
            name: item.name,
            code: item.code,
            type: OrganizationalUnitType.SUBCITY,
            parentId: city.id,
            isActive: true,
          },
        });

        subcities[item.key] = subcity.id;
      }

      // =====================================================
      // 3. WEREDAS
      // =====================================================

      const weredas: Record<
        string,
        { name: string; code: string }[]
      > = {
        "Abbaa Gadaa": [
          { name: "Aanaa Buttaa", code: "ADM-AG-W01" },
          { name: "Aanaa Badhaatuu", code: "ADM-AG-W02" },
          { name: "Aanaa Odaa", code: "ADM-AG-W03" },
          { name: "Aanaa Dagaagaa", code: "ADM-AG-W04" },
        ],

        "Boolee": [
          { name: "Aanaa Dhaddacha Araaraa", code: "ADM-BO-W01" },
          { name: "Aanaa Dhagaa Adii", code: "ADM-BO-W02" },
          { name: "Aanaa Gooroo", code: "ADM-BO-W03" },
        ],

        "Daabee": [
          { name: "Aanaa Caffee", code: "ADM-DA-W01" },
          { name: "Aanaa Hangaatuu", code: "ADM-DA-W02" },
          { name: "Aanaa Daabee Dongorree", code: "ADM-DA-W03" },
        ],

        "Bokkuu Shanan": [
          { name: "Aanaa Torban Oboo", code: "ADM-BS-W01" },
          { name: "Aanaa Aroorettii", code: "ADM-BS-W02" },
          { name: "Aanaa Awaash Malkaa Sa'aa", code: "ADM-BS-W03" },
        ],

        "Luugoo": [
          { name: "Aanaa Barreechaa", code: "ADM-LG-W01" },
          { name: "Aanaa Migiraa", code: "ADM-LG-W02" },
          { name: "Aanaa Dirree Nagaa", code: "ADM-LG-W03" },
        ],

        "Dambalaa": [
          { name: "Aanaa Irreechaa", code: "ADM-DM-W01" },
          { name: "Aanaa Malkaa Adaamaa", code: "ADM-DM-W02" },
          { name: "Aanaa Wanjii", code: "ADM-DM-W03" },
        ],
      };

      for (const [subcityName, items] of Object.entries(weredas)) {
        const parentId = subcities[subcityName];

        if (!parentId) {
          throw new Error(`Sub-city not found: ${subcityName}`);
        }

        for (const wereda of items) {
          await tx.organizationalUnit.upsert({
            where: {
              code: wereda.code,
            },
            update: {
              name: wereda.name,
              type: OrganizationalUnitType.WEREDA,
              parentId,
              isActive: true,
            },
            create: {
              name: wereda.name,
              code: wereda.code,
              type: OrganizationalUnitType.WEREDA,
              parentId,
              isActive: true,
            },
          });
        }
      }
    }
  );

  console.log("-----------------------------------");
  console.log("✅ Organizational units seeded successfully.");
  console.log("-----------------------------------");
  console.log("City:       1");
  console.log("Sub-cities: 6");
  console.log("Weredas:    19");
  console.log("Total:      26");
  console.log("-----------------------------------");
}
