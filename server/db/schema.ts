import { date, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// A Custom Branding case, created from the seller's brief (shared/brief.ts).
export const cases = pgTable("cases", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  customerName: text().notNull(),
  product: text().notNull(),
  quantity: integer().notNull(),
  packaging: text().notNull(),
  deliveryDate: date().notNull(),
  status: text().notNull().default("draft"),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export type Case = typeof cases.$inferSelect;
