import type { Brief } from "../../../shared/brief.ts";
import type { Case } from "../../../shared/case.ts";
import { request } from "./client.ts";

export const createCase = (brief: Brief) => request<Case>("POST", "/api/cases", brief);
