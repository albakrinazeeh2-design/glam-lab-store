import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable } from "@workspace/db/schema";
import { eq, and, ilike } from "drizzle-orm";

const router: IRouter = Router();

router.get("/products", async (req, res) => {
  try {
    const { categoryId, search, onSale, isNew } = req.query;

    const conditions: ReturnType<typeof eq>[] = [];

    if (categoryId) {
      conditions.push(eq(productsTable.categoryId, Number(categoryId)));
    }
    if (onSale === "true") {
      conditions.push(eq(productsTable.onSale, true));
    }
    if (isNew === "true") {
      conditions.push(eq(productsTable.isNew, true));
    }

    let rows;
    if (search) {
      rows = await db
        .select({
          id: productsTable.id,
          name: productsTable.name,
          description: productsTable.description,
          price: productsTable.price,
          originalPrice: productsTable.originalPrice,
          imageUrl: productsTable.imageUrl,
          images: productsTable.images,
          categoryId: productsTable.categoryId,
          categoryName: categoriesTable.name,
          sizes: productsTable.sizes,
          colors: productsTable.colors,
          isNew: productsTable.isNew,
          onSale: productsTable.onSale,
          inStock: productsTable.inStock,
          rating: productsTable.rating,
          reviewCount: productsTable.reviewCount,
        })
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(
          and(
            ...conditions,
            ilike(productsTable.name, `%${search}%`)
          )
        );
    } else {
      rows = await db
        .select({
          id: productsTable.id,
          name: productsTable.name,
          description: productsTable.description,
          price: productsTable.price,
          originalPrice: productsTable.originalPrice,
          imageUrl: productsTable.imageUrl,
          images: productsTable.images,
          categoryId: productsTable.categoryId,
          categoryName: categoriesTable.name,
          sizes: productsTable.sizes,
          colors: productsTable.colors,
          isNew: productsTable.isNew,
          onSale: productsTable.onSale,
          inStock: productsTable.inStock,
          rating: productsTable.rating,
          reviewCount: productsTable.reviewCount,
        })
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

router.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const rows = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        images: productsTable.images,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        sizes: productsTable.sizes,
        colors: productsTable.colors,
        isNew: productsTable.isNew,
        onSale: productsTable.onSale,
        inStock: productsTable.inStock,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));

    if (rows.length === 0) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get product");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
