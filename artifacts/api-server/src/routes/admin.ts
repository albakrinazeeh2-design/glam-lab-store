import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, productsTable, settingsTable } from "@workspace/db/schema";
import { eq, desc, count, sum, gt, and } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const ADMIN_TOKEN = "glamlab-admin-authenticated";

const RESET_KEY = "stats_reset_at";

async function getResetDate(): Promise<Date | null> {
  const rows = await db.select().from(settingsTable).where(eq(settingsTable.key, RESET_KEY));
  if (rows.length === 0 || !rows[0].value) return null;
  return new Date(rows[0].value);
}

router.post("/admin/login", async (req, res) => {
  try {
    const { password } = req.body;
    if (password !== ADMIN_PASSWORD) {
      res.status(401).json({ error: "كلمة المرور غير صحيحة" });
      return;
    }
    res.json({ success: true, token: ADMIN_TOKEN });
  } catch (err) {
    req.log.error({ err }, "Admin login error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/stats", async (req, res) => {
  try {
    const resetDate = await getResetDate();
    const afterReset = resetDate ? gt(ordersTable.createdAt, resetDate) : undefined;

    const [totalOrdersResult] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(afterReset);

    const [pendingOrdersResult] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(afterReset
        ? and(afterReset, eq(ordersTable.status, "pending"))
        : eq(ordersTable.status, "pending"));

    const [totalProductsResult] = await db.select({ count: count() }).from(productsTable);

    const [revenueResult] = await db
      .select({
        totalAmount: sum(ordersTable.total),
        totalShipping: sum(ordersTable.shippingCost),
      })
      .from(ordersTable)
      .where(afterReset
        ? and(afterReset, eq(ordersTable.status, "delivered"))
        : eq(ordersTable.status, "delivered"));

    const productRevenue = Number(revenueResult.totalAmount ?? 0) - Number(revenueResult.totalShipping ?? 0);

    const recentOrders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(5);

    res.json({
      totalOrders: totalOrdersResult.count,
      pendingOrders: pendingOrdersResult.count,
      totalProducts: totalProductsResult.count,
      totalRevenue: productRevenue,
      statsResetAt: resetDate?.toISOString() ?? null,
      recentOrders: recentOrders.map((o) => ({
        ...o,
        total: Number(o.total),
        shippingCost: Number(o.shippingCost ?? 0),
        createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get admin stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/stats/reset", async (req, res) => {
  try {
    const now = new Date().toISOString();
    const existing = await db.select().from(settingsTable).where(eq(settingsTable.key, RESET_KEY));
    if (existing.length > 0) {
      await db.update(settingsTable).set({ value: now, updatedAt: new Date() }).where(eq(settingsTable.key, RESET_KEY));
    } else {
      await db.insert(settingsTable).values({ key: RESET_KEY, value: now });
    }
    res.json({ success: true, resetAt: now });
  } catch (err) {
    req.log.error({ err }, "Failed to reset stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
