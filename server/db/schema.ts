import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// A Custom Branding case. The brief's fields are added together with their validation.
export const cases = pgTable("cases", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  customerName: text().notNull(),
  status: text().notNull().default("draft"),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
