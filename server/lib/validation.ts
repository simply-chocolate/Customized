import type { Context } from "@oak/oak";
import { z } from "zod";
import { AppError } from "./errors.ts";

// Reads the JSON body and checks it with a Zod schema. Invalid: a 400 with a message per field.
export async function parseBody<T extends z.ZodType>(ctx: Context, schema: T): Promise<z.infer<T>> {
  const body = await ctx.request.body.json().catch(() => null);
  const result = schema.safeParse(body);
  if (!result.success) {
    const { formErrors, fieldErrors } = z.flattenError(result.error);
    throw new AppError("invalid", formErrors[0] ?? "Ugyldige oplysninger", fieldErrors);
  }
  return result.data;
}

// The :id in a URL. Anything but a positive whole number can't be a user, so it's a 404.
export function parseId(value: string | undefined): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new AppError("notFound", "Findes ikke");
  return id;
}
