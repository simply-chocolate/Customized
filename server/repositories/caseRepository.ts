import type { Brief } from "../../shared/brief.ts";
import type { Case } from "../../shared/case.ts";
import type { Db } from "../db/client.ts";

// The row as Postgres returns it (snake_case columns).
interface CaseRow {
  id: number;
  customer_name: string;
  product: string;
  quantity: number;
  packaging: string;
  delivery_date: string;
  status: string;
  created_at: Date;
}

const toCase = (row: CaseRow): Case => ({
  id: row.id,
  customerName: row.customer_name,
  product: row.product,
  quantity: row.quantity,
  packaging: row.packaging,
  deliveryDate: row.delivery_date,
  status: row.status,
  createdAt: row.created_at.toISOString(),
});

// Repository layer: the only place that talks to the cases table.
export class CaseRepository {
  constructor(private readonly db: Db) {}

  async create(brief: Brief): Promise<Case> {
    const [row] = await this.db<CaseRow>("cases")
      .insert({
        customer_name: brief.customerName,
        product: brief.product,
        quantity: brief.quantity,
        packaging: brief.packaging,
        delivery_date: brief.deliveryDate,
      })
      .returning("*");
    return toCase(row);
  }
}
