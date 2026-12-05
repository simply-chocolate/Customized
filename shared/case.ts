import type { Brief } from "./brief.ts";

// A case as the API returns it: the brief plus what the server sets.
export interface Case extends Brief {
  id: number;
  status: string;
  createdAt: string;
}
