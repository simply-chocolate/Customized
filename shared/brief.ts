import { z } from "zod";

// The seller's brief. Used by the backend to validate requests, and later by the form in web/.
export const briefSchema = z.object({
  customerName: z.string().trim().min(1),
  product: z.string().trim().min(1),
  quantity: z.number().int().positive().max(2_147_483_647), // the biggest number a Postgres `integer` column holds
  packaging: z.string().trim().min(1),
  deliveryDate: z.iso.date(), // "YYYY-MM-DD"
});

export type Brief = z.infer<typeof briefSchema>;
