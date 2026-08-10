import "dotenv/config"; // Must be at the top to load .env variables
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hashPassword } from "../src/infrastructure/auth/password";
import { FIELD_CATALOG } from "../src/domain/entities/field-config";

// Set up the PostgreSQL pool and Prisma adapter for Neon
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running the seed script."
    );
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.adminUser.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash },
    create: {
      email: email.toLowerCase(),
      passwordHash,
      name: "Admin",
    },
  });

  console.log(`Admin user ready: ${admin.email}`);

  const defaultOptions: {
    group: string;
    value: string;
    label: string;
    description?: string;
    sortOrder: number;
  }[] = [
    // Crew / van size — Move Details step
    { group: "crew-size", value: "self-loading", label: "Self Loading", description: "Van only — you load and unload", sortOrder: 0 },
    { group: "crew-size", value: "1-man-van", label: "1 Man + Van", description: "One driver/loader with the van", sortOrder: 1 },
    { group: "crew-size", value: "2-man-van", label: "2 Man + Van", description: "Two-person crew with the van", sortOrder: 2 },
    { group: "crew-size", value: "3-man-van", label: "3 Man + Van", description: "Three-person crew with the van", sortOrder: 3 },

    // Property type — locked group (values must stay HOUSE/FLAT/OFFICE, see
    // LOCKED_GROUPS in the admin API routes); admins may relabel or hide these.
    { group: "property-type", value: "HOUSE", label: "House", sortOrder: 0 },
    { group: "property-type", value: "FLAT", label: "Flat", sortOrder: 1 },
    { group: "property-type", value: "OFFICE", label: "Office", sortOrder: 2 },

    // Office size — shown when property type is Office
    { group: "office-size", value: "small", label: "Small", description: "1–10 desks", sortOrder: 0 },
    { group: "office-size", value: "medium", label: "Medium", description: "11–30 desks", sortOrder: 1 },
    { group: "office-size", value: "large", label: "Large", description: "30+ desks", sortOrder: 2 },

    // Packing service type — shown when a packing service is requested
    { group: "packing-type", value: "full", label: "Full packing service", sortOrder: 0 },
    { group: "packing-type", value: "partial", label: "Partial packing", description: "Fragile items only", sortOrder: 1 },
    { group: "packing-type", value: "materials-only", label: "Packing materials only", description: "Self-pack", sortOrder: 2 },

    // Bedroom counts — shown for houses and flats. `value` is the number
    // stored on the request, so it must stay a plain digit string.
    { group: "bedrooms", value: "0", label: "Studio", sortOrder: 0 },
    { group: "bedrooms", value: "1", label: "1 bedroom", sortOrder: 1 },
    { group: "bedrooms", value: "2", label: "2 bedrooms", sortOrder: 2 },
    { group: "bedrooms", value: "3", label: "3 bedrooms", sortOrder: 3 },
    { group: "bedrooms", value: "4", label: "4 bedrooms", sortOrder: 4 },
    { group: "bedrooms", value: "5", label: "5+ bedrooms", sortOrder: 5 },

    // Room-by-room inventory checklist items — Inventory step. These match
    // what used to be hardcoded in step-inventory.tsx; seeding them here
    // means the checklist looks exactly the same as before, but every item
    // is now editable from /admin/inventory-items.
    { group: "inventory-house-living", value: "sofa", label: "Sofa", sortOrder: 0 },
    { group: "inventory-house-living", value: "tv", label: "TV & stand", sortOrder: 1 },
    { group: "inventory-house-living", value: "coffee", label: "Coffee table", sortOrder: 2 },
    { group: "inventory-house-living", value: "bookshelf", label: "Bookshelf", sortOrder: 3 },
    { group: "inventory-house-living", value: "armchair", label: "Armchair", sortOrder: 4 },
    { group: "inventory-house-living", value: "rug", label: "Rug", sortOrder: 5 },

    { group: "inventory-house-kitchen", value: "fridge", label: "Fridge / freezer", sortOrder: 0 },
    { group: "inventory-house-kitchen", value: "washer", label: "Washing machine", sortOrder: 1 },
    { group: "inventory-house-kitchen", value: "dishwasher", label: "Dishwasher", sortOrder: 2 },
    { group: "inventory-house-kitchen", value: "dining", label: "Dining table & chairs", sortOrder: 3 },
    { group: "inventory-house-kitchen", value: "microwave", label: "Microwave", sortOrder: 4 },

    { group: "inventory-house-bedroom", value: "bed", label: "Bed frame & mattress", sortOrder: 0 },
    { group: "inventory-house-bedroom", value: "wardrobe", label: "Wardrobe", sortOrder: 1 },
    { group: "inventory-house-bedroom", value: "drawers", label: "Chest of drawers", sortOrder: 2 },
    { group: "inventory-house-bedroom", value: "bedside", label: "Bedside table", sortOrder: 3 },

    { group: "inventory-house-garage", value: "tools", label: "Tools / workbench", sortOrder: 0 },
    { group: "inventory-house-garage", value: "bikes", label: "Bicycles", sortOrder: 1 },
    { group: "inventory-house-garage", value: "boxes", label: "Storage boxes", sortOrder: 2 },
    { group: "inventory-house-garage", value: "lawnmower", label: "Lawnmower", sortOrder: 3 },

    { group: "inventory-house-garden", value: "patio", label: "Patio furniture", sortOrder: 0 },
    { group: "inventory-house-garden", value: "bbq", label: "BBQ", sortOrder: 1 },
    { group: "inventory-house-garden", value: "shed", label: "Shed contents", sortOrder: 2 },
    { group: "inventory-house-garden", value: "pots", label: "Plant pots", sortOrder: 3 },

    { group: "inventory-flat-main", value: "sofa", label: "Sofa", sortOrder: 0 },
    { group: "inventory-flat-main", value: "tv", label: "TV & stand", sortOrder: 1 },
    { group: "inventory-flat-main", value: "coffee", label: "Coffee table", sortOrder: 2 },
    { group: "inventory-flat-main", value: "bookshelf", label: "Bookshelf", sortOrder: 3 },

    { group: "inventory-flat-kitchen", value: "fridge", label: "Fridge / freezer", sortOrder: 0 },
    { group: "inventory-flat-kitchen", value: "washer", label: "Washing machine", sortOrder: 1 },
    { group: "inventory-flat-kitchen", value: "microwave", label: "Microwave", sortOrder: 2 },
    { group: "inventory-flat-kitchen", value: "dining", label: "Small dining table", sortOrder: 3 },

    { group: "inventory-flat-bedroom", value: "bed", label: "Bed frame & mattress", sortOrder: 0 },
    { group: "inventory-flat-bedroom", value: "wardrobe", label: "Wardrobe", sortOrder: 1 },
    { group: "inventory-flat-bedroom", value: "bedside", label: "Bedside table", sortOrder: 2 },

    { group: "inventory-flat-balcony", value: "furniture", label: "Balcony furniture", sortOrder: 0 },
    { group: "inventory-flat-balcony", value: "boxes", label: "Storage boxes", sortOrder: 1 },
    { group: "inventory-flat-balcony", value: "bike", label: "Bicycle", sortOrder: 2 },

    { group: "inventory-office-furniture", value: "desks", label: "Desks", sortOrder: 0 },
    { group: "inventory-office-furniture", value: "chairs", label: "Office chairs", sortOrder: 1 },
    { group: "inventory-office-furniture", value: "filing", label: "Filing cabinets", sortOrder: 2 },
    { group: "inventory-office-furniture", value: "reception", label: "Reception furniture", sortOrder: 3 },
    { group: "inventory-office-furniture", value: "sofas", label: "Waiting-area sofas", sortOrder: 4 },

    { group: "inventory-office-it", value: "desktops", label: "Desktop computers", sortOrder: 0 },
    { group: "inventory-office-it", value: "servers", label: "Servers / server racks", sortOrder: 1 },
    { group: "inventory-office-it", value: "printers", label: "Printers / copiers", sortOrder: 2 },
    { group: "inventory-office-it", value: "networking", label: "Networking equipment", sortOrder: 3 },

    { group: "inventory-office-meeting", value: "table", label: "Meeting table", sortOrder: 0 },
    { group: "inventory-office-meeting", value: "chairs", label: "Meeting chairs", sortOrder: 1 },
    { group: "inventory-office-meeting", value: "screen", label: "Whiteboard / screen", sortOrder: 2 },
    { group: "inventory-office-meeting", value: "av", label: "AV equipment", sortOrder: 3 },
  ];

  for (const option of defaultOptions) {
    await prisma.quoteOption.upsert({
      where: { group_value: { group: option.group, value: option.value } },
      update: {},
      create: { ...option, enabled: true },
    });
  }

  console.log(`Seeded ${defaultOptions.length} default quote form options`);

  // One FieldConfig row per catalog entry, seeded with the code defaults —
  // sortOrder follows catalog order within each step, and only sets a value
  // if the row doesn't already exist (admin edits are never overwritten by
  // re-running the seed).
  const sortOrderByStep = new Map<string, number>();
  for (const entry of FIELD_CATALOG) {
    const sortOrder = sortOrderByStep.get(entry.step) ?? 0;
    sortOrderByStep.set(entry.step, sortOrder + 1);

    await prisma.fieldConfig.upsert({
      where: { fieldKey: entry.key },
      update: {},
      create: {
        step: entry.step,
        fieldKey: entry.key,
        label: entry.defaultLabel,
        required: true,
        enabled: true,
        sortOrder,
      },
    });
  }

  console.log(`Seeded ${FIELD_CATALOG.length} default quote form field configs`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });