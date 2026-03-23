import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, cartItemsTable, productsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.post("/orders", async (req, res) => {
  try {
    const { sessionId, customerName, phone, address, notes } = req.body;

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

    const total = cartItems.reduce((sum, item) => {
      return sum + Number(item.price) * item.quantity;
    }, 0);

    const [order] = await db
      .insert(ordersTable)
      .values({
        customerName,
        phone,
        address,
        notes: notes ?? null,
        items: cartItems,
        total: String(total),
        status: "pending",
      })
      .returning();

    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

    res.status(201).json({
      ...order,
      total: String(order.total),
      createdAt: order.createdAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create order");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
