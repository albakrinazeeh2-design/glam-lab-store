import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, productsTable } from "@workspace/db/schema";
import { eq, desc, count, sum } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const ADMIN_TOKEN = "glamlab-admin-authenticated";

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
    const [totalOrdersResult] = await db.select({ count: count() }).from(ordersTable);
    const [pendingOrdersResult] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(eq(ordersTable.status, "pending"));
    const [totalProductsResult] = await db.select({ count: count() }).from(productsTable);
    const [revenueResult] = await db
      .select({ total: sum(ordersTable.total) })
      .from(ordersTable)
      .where(eq(ordersTable.status, "delivered"));

    const recentOrders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(5);

    res.json({
      totalOrders: totalOrdersResult.count,
      pendingOrders: pendingOrdersResult.count,
      totalProducts: totalProductsResult.count,
      totalRevenue: Number(revenueResult.total ?? 0),
      recentOrders: recentOrders.map((o) => ({
        ...o,
        total: Number(o.total),
        createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get admin stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
