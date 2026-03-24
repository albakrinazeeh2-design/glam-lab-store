import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable } from "@workspace/db/schema";
import { eq, and, ilike, or, sql } from "drizzle-orm";

const router: IRouter = Router();

const productWithCategory = {
  id: productsTable.id,
  name: productsTable.name,
  description: productsTable.description,
  price: productsTable.price,
  originalPrice: productsTable.originalPrice,
  imageUrl: productsTable.imageUrl,
  images: productsTable.images,
  categoryId: productsTable.categoryId,
  categoryIds: productsTable.categoryIds,
  categoryName: categoriesTable.name,
  sizes: productsTable.sizes,
  colors: productsTable.colors,
  discountPercent: productsTable.discountPercent,
  isNew: productsTable.isNew,
  onSale: productsTable.onSale,
  inStock: productsTable.inStock,
  rating: productsTable.rating,
  reviewCount: productsTable.reviewCount,
};

router.get("/products", async (req, res) => {
  try {
    const { categoryId, search, onSale, isNew } = req.query;
    const conditions: ReturnType<typeof eq>[] = [];

    if (categoryId) {
      const cid = Number(categoryId);
      // Match if primary categoryId OR if cid is in categoryIds array
      conditions.push(
        or(
          eq(productsTable.categoryId, cid),
          sql`${productsTable.categoryIds} @> ${JSON.stringify([cid])}::jsonb`
        ) as any
      );
    }
    if (onSale === "true") conditions.push(eq(productsTable.onSale, true));
    if (isNew === "true") conditions.push(eq(productsTable.isNew, true));

    let rows;
    if (search) {
      rows = await db
        .select(productWithCategory)
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(and(...conditions, ilike(productsTable.name, `%${search}%`)));
    } else {
      rows = await db
        .select(productWithCategory)
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined);
    }
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to list products");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const {
      name, description, price, originalPrice, imageUrl, images,
      categoryId, categoryIds, sizes, colors, discountPercent, isNew, onSale, inStock,
    } = req.body;
    const [product] = await db.insert(productsTable).values({
      name,
      description: description ?? null,
      price: String(price),
      originalPrice: originalPrice != null ? String(originalPrice) : null,
      imageUrl,
      images: images ?? [],
      categoryId,
      categoryIds: categoryIds ?? [],
      sizes: sizes ?? [],
      colors: colors ?? [],
      discountPercent: discountPercent != null ? Number(discountPercent) : 0,
      isNew: isNew ?? false,
      onSale: onSale ?? false,
      inStock: inStock ?? true,
    }).returning();
    const rows = await db
      .select(productWithCategory)
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, product.id));
    res.status(201).json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to create product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const rows = await db
      .select(productWithCategory)
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));
    if (rows.length === 0) { res.status(404).json({ error: "Product not found" }); return; }
    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      name, description, price, originalPrice, imageUrl, images,
      categoryId, categoryIds, sizes, colors, discountPercent, isNew, onSale, inStock,
    } = req.body;
    await db.update(productsTable).set({
      name,
      description: description ?? null,
      price: String(price),
      originalPrice: originalPrice != null ? String(originalPrice) : null,
      imageUrl,
      images: images ?? [],
      categoryId,
      categoryIds: categoryIds ?? [],
      sizes: sizes ?? [],
      colors: colors ?? [],
      discountPercent: discountPercent != null ? Number(discountPercent) : 0,
      isNew: isNew ?? false,
      onSale: onSale ?? false,
      inStock: inStock ?? true,
    }).where(eq(productsTable.id, id));
    const rows = await db
      .select(productWithCategory)
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));
    if (rows.length === 0) { res.status(404).json({ error: "Product not found" }); return; }
    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to update product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete product");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
