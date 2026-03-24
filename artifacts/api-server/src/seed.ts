import { db } from "@workspace/db";
import { users, categoriesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { logger } from "./lib/logger";

const DEFAULT_CATEGORIES = [
  { name: "أحذية نسائية", slug: "women", icon: "👠" },
  { name: "أحذية رجالية", slug: "men",   icon: "👞" },
  { name: "أحذية رياضية", slug: "sports", icon: "👟" },
  { name: "أحذية أطفال",  slug: "kids",  icon: "🧒" },
];

async function seedCategories() {
  try {
    const existing = await db.select({ id: categoriesTable.id }).from(categoriesTable).limit(1);
    if (existing.length > 0) return;

    await db.insert(categoriesTable).values(DEFAULT_CATEGORIES).onConflictDoNothing();
    logger.info("Default categories created");
  } catch (err) {
    logger.error({ err }, "Failed to seed categories");
  }
}

async function seedDefaultUsers() {
  try {
    const existing = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.role, "admin"))
      .limit(1);

    if (existing.length > 0) return;

    const hash = await bcrypt.hash("admin123", 10);
    await db.insert(users).values([
      { name: "المدير",       email: "admin@glamlab.com",    passwordHash: hash, role: "admin" },
      { name: "موظف المتجر", email: "employee@glamlab.com", passwordHash: hash, role: "employee" },
    ]).onConflictDoNothing();

    logger.info("Default admin and employee accounts created");
  } catch (err) {
    logger.error({ err }, "Failed to seed default users");
  }
}

export async function runSeed() {
  await seedCategories();
  await seedDefaultUsers();
}
