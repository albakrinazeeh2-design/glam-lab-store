import { db } from "@workspace/db";
import { users } from "@workspace/db/schema";
import bcrypt from "bcryptjs";

async function seedUsers() {
  const hash = await bcrypt.hash("admin123", 10);
  await db.insert(users).values([
    { name: "المدير", email: "admin@glamlab.com", passwordHash: hash, role: "admin" },
    { name: "موظف المتجر", email: "employee@glamlab.com", passwordHash: hash, role: "employee" },
  ]).onConflictDoNothing();
  console.log("✓ Users seeded: admin@glamlab.com and employee@glamlab.com (password: admin123)");
  process.exit(0);
}

seedUsers().catch(e => { console.error(e); process.exit(1); });
