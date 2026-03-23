import { Router } from "express";
import { db } from "@workspace/db";
import { promotions } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/promotions", async (_req, res) => {
  try {
    const all = await db.select().from(promotions).orderBy(promotions.createdAt);
    return res.json(all.map(p => ({
      ...p,
      startDate: p.startDate?.toISOString() ?? null,
      endDate: p.endDate?.toISOString() ?? null,
      createdAt: p.createdAt.toISOString(),
    })));
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/promotions", async (req, res) => {
  try {
    const { name, nameAr, type, discountPercent, description, descriptionAr, bannerColor, active, startDate, endDate } = req.body;
    const [promo] = await db.insert(promotions).values({
      name, nameAr, type, discountPercent: Number(discountPercent),
      description, descriptionAr, bannerColor: bannerColor ?? "#000000",
      active: active ?? false,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
    }).returning();
    return res.status(201).json({ ...promo, createdAt: promo.createdAt.toISOString() });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/promotions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameAr, type, discountPercent, description, descriptionAr, bannerColor, active, startDate, endDate } = req.body;
    const [promo] = await db.update(promotions).set({
      name, nameAr, type, discountPercent: Number(discountPercent),
      description, descriptionAr, bannerColor,
      active: active ?? false,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
    }).where(eq(promotions.id, id)).returning();
    if (!promo) return res.status(404).json({ error: "Not found" });
    return res.json({ ...promo, createdAt: promo.createdAt.toISOString() });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/promotions/:id", async (req, res) => {
  try {
    await db.delete(promotions).where(eq(promotions.id, req.params.id));
    return res.status(204).send();
  } catch (e) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
