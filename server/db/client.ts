import knexBuilder, { type Knex } from "knex";
import pg from "pg";

// Like SCP: `date` columns come back as "YYYY-MM-DD" text, not a Date at local midnight.
pg.types.setTypeParser(pg.types.builtins.DATE, (value: string) => value);

export type Db = Knex;

// Knex keeps a pool of connections and reuses them, instead of connecting for every query.
export function createDb(connectionString: string): Db {
  return knexBuilder({ client: "pg", connection: connectionString });
}
