import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { users } from "@workspace/db/schema";
import { eq, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { authMiddleware, requireRole } from "./auth";

const router: IRouter = Router();

// List all staff (admin + employees) — admin only
router.get("/admin/users", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const rows = await db
      .select({ id: users.id, name: users.name, email: users.email, phone: users.phone, role: users.role, createdAt: users.createdAt })
      .from(users)
      .where(ne(users.role, "customer"))
      .orderBy(users.createdAt);
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to list users");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create a new staff member (admin or employee) — admin only
router.post("/admin/users", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !password || !["admin", "employee"].includes(role)) {
      return res.status(400).json({ error: "name, email, password, and role (admin|employee) are required" });
    }
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) return res.status(400).json({ error: "البريد الإلكتروني مستخدم بالفعل" });

    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({ name, email, phone, passwordHash, role }).returning();
    return res.status(201).json({ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt });
  } catch (err) {
    req.log.error({ err }, "Failed to create user");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update a staff member — admin only
router.put("/admin/users/:id", authMiddleware, requireRole("admin"), async (req: any, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, password, role } = req.body;

    // Can't demote yourself
    if (id === req.user.userId && role && role !== "admin") {
      return res.status(400).json({ error: "لا يمكنك تغيير صلاحياتك الخاصة" });
    }

    if (email) {
      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existing.length > 0 && existing[0].id !== id) {
        return res.status(400).json({ error: "البريد الإلكتروني مستخدم بالفعل" });
      }
    }

    const updates: any = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (role && ["admin", "employee"].includes(role)) updates.role = role;
    if (password) updates.passwordHash = await bcrypt.hash(password, 10);

    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "User not found" });
    return res.json({ id: updated.id, name: updated.name, email: updated.email, phone: updated.phone, role: updated.role, createdAt: updated.createdAt });
  } catch (err) {
    req.log.error({ err }, "Failed to update user");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete a staff member — admin only
router.delete("/admin/users/:id", authMiddleware, requireRole("admin"), async (req: any, res) => {
  try {
    const { id } = req.params;
    if (id === req.user.userId) return res.status(400).json({ error: "لا يمكنك حذف حسابك الخاص" });
    await db.delete(users).where(eq(users.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete user");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
