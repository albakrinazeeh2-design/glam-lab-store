import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, cartItemsTable, productsTable } from "@workspace/db/schema";
import { eq, desc, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/orders", async (req, res) => {
  try {
    const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
    res.json(orders.map((o) => ({
      ...o,
      total: Number(o.total),
      shippingCost: Number(o.shippingCost ?? 0),
      createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list orders");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const { sessionId, customerName, phone, address, notes, shippingCost } = req.body;
    if (!sessionId || !customerName || !phone || !address) {
      res.status(400).json({ error: "sessionId, customerName, phone and address are required" });
      return;
    }
    const cartItems = await db
      .select({
        id: cartItemsTable.id,
        productId: cartItemsTable.productId,
        productName: productsTable.name,
        productImage: productsTable.imageUrl,
        price: productsTable.price,
        size: cartItemsTable.size,
        color: cartItemsTable.color,
        quantity: cartItemsTable.quantity,
      })
      .from(cartItemsTable)
      .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.sessionId, sessionId));

    if (cartItems.length === 0) {
      res.status(400).json({ error: "Cart is empty" });
      return;
    }
    const productTotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const shipping = Number(shippingCost) || 0;
    const grandTotal = productTotal + shipping;
    const [order] = await db.insert(ordersTable).values({
      customerName, phone, address, notes: notes ?? null,
      items: cartItems,
      total: String(grandTotal),
      shippingCost: String(shipping),
      status: "pending",
    }).returning();
    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
    res.status(201).json({
      ...order,
      total: Number(order.total),
      shippingCost: Number(order.shippingCost),
      createdAt: order.createdAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create order");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/track", async (req, res) => {
  try {
    const { phone, id } = req.query;
    if (!phone) {
      res.status(400).json({ error: "رقم الهاتف مطلوب" });
      return;
    }
    const conditions = [eq(ordersTable.phone, String(phone).trim())];
    if (id) conditions.push(eq(ordersTable.id, Number(id)));
    const orders = await db
      .select()
      .from(ordersTable)
      .where(and(...conditions))
      .orderBy(desc(ordersTable.createdAt));
    if (orders.length === 0) {
      res.status(404).json({ error: "لم يتم العثور على أي طلبات بهذا الرقم" });
      return;
    }
    res.json(orders.map(o => ({
      id: o.id,
      status: o.status,
      total: Number(o.total),
      shippingCost: Number(o.shippingCost ?? 0),
      createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
      itemCount: Array.isArray(o.items) ? (o.items as unknown[]).length : 0,
      customerName: (o.customerName ?? "").split(" ")[0],
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to track order");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await db.delete(ordersTable).where(eq(ordersTable.id, id)).returning();
    if (result.length === 0) { res.status(404).json({ error: "Order not found" }); return; }
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete order");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const [order] = await db
      .update(ordersTable)
      .set({ status })
      .where(eq(ordersTable.id, id))
      .returning();
    if (!order) { res.status(404).json({ error: "Order not found" }); return; }
    res.json({
      ...order,
      total: Number(order.total),
      createdAt: order.createdAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update order");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
