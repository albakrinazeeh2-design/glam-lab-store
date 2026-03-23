import { db } from "@workspace/db";
import { users } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { logger } from "./lib/logger";

export async function seedDefaultUsers() {
  try {
    const adminEmail = "admin@glamlab.com";
    const employeeEmail = "employee@glamlab.com";

    const existing = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.role, "admin"))
      .limit(1);

    if (existing.length > 0) {
      return;
    }

    const hash = await bcrypt.hash("admin123", 10);
    await db.insert(users).values([
      { name: "المدير", email: adminEmail, passwordHash: hash, role: "admin" },
      { name: "موظف المتجر", email: employeeEmail, passwordHash: hash, role: "employee" },
    ]).onConflictDoNothing();

    logger.info("Default admin and employee accounts created");
  } catch (err) {
    logger.error({ err }, "Failed to seed default users");
  }
}
