import type { Knex } from "knex";
import * as m0001 from "./0001_create_cases.ts";
import * as m0002 from "./0002_users.ts";

// Every migration, in order. Append new ones at the end; never rename or reorder them.
// An explicit list (like SCP) instead of scanning the folder, so nothing is loaded from disk by name.
const migrations: Record<string, Knex.Migration> = {
  "0001_create_cases": m0001,
  "0002_users": m0002,
};

export const migrationSource: Knex.MigrationSource<string> = {
  getMigrations: () => Promise.resolve(Object.keys(migrations)),
  getMigrationName: (name) => name,
  getMigration: (name) => Promise.resolve(migrations[name]),
};
