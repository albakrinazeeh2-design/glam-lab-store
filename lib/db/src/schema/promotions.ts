import { pgTable, text, timestamp, uuid, integer, boolean } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

export const promotions = pgTable("promotions", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  type: text("type", { enum: ["black_friday", "eid_al_fitr", "eid_al_adha", "national_day", "new_year", "back_to_school", "summer_sale", "custom"] }).notNull(),
  discountPercent: integer("discount_percent").notNull().default(10),
  description: text("description"),
  descriptionAr: text("description_ar"),
  bannerColor: text("banner_color").default("#000000"),
  active: boolean("active").notNull().default(false),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  productIds: integer("product_ids").array().default(sql`ARRAY[]::integer[]`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPromotionSchema = createInsertSchema(promotions);
export const selectPromotionSchema = createSelectSchema(promotions);
export type Promotion = typeof promotions.$inferSelect;
export type NewPromotion = typeof promotions.$inferInsert;
