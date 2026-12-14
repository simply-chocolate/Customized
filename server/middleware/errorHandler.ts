import type { Middleware } from "@oak/oak";
import { AppError } from "../lib/errors.ts";

// Runs first, around every route: an AppError becomes its status and { error, fields }.
// Anything else is passed on, and Oak answers 500 (and logs it).
export const errorHandler: Middleware = async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    ctx.response.status = error.status;
    ctx.response.body = { error: error.message, fields: error.fields };
  }
};
