// Read by drizzle-kit (`deno task db:generate`), not by the app.
export default {
  dialect: "postgresql",
  schema: "./server/db/schema.ts",
  out: "./server/db/migrations",
  casing: "snake_case", // customerName in TypeScript → customer_name in the database
  dbCredentials: { url: Deno.env.get("DATABASE_URL")! },
};
