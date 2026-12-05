import type { Brief } from "../../shared/brief.ts";
import type { Db } from "../db/client.ts";
import { type Case, cases } from "../db/schema.ts";

// Repository layer: the only place that talks to the cases table.
export class CaseRepository {
  constructor(private readonly db: Db) {}

  async create(brief: Brief): Promise<Case> {
    const [created] = await this.db.insert(cases).values(brief).returning();
    return created;
  }
}
