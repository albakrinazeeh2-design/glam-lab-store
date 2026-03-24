import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: varchar("value", { length: 500 }),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Setting = typeof settingsTable.$inferSelect;
