import "server-only";
import { site } from "@/lib/site";
import { getSession } from "./auth";

export const refuse = (message: string, status = 400, errors?: Record<string, string | undefined>) => Response.json({ message, errors }, { status });

/** Orders stay closed on the live site until payments are connected. */
export const ordersOpen = () => process.env.NODE_ENV !== "production";
export const closed = () => refuse("Ordering isn't open yet. Nothing was saved and you haven't been charged.", 503);

/** The signed-in person, but only for requests sent by this site's own pages. */
export async function caller(request: Request) {
  const origin = request.headers.get("origin");
  if (request.method !== "GET" && origin && origin !== new URL(site.url).origin) return null;
  return (await getSession())?.user ?? null;
}
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return typeof body === "object" && body !== null && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
/** Refuses oversized uploads before reading them into memory. */
export async function readForm(request: Request, max: number): Promise<FormData | null> {
  const length = Number(request.headers.get("content-length"));
  if (!length || length > max + 100_000) return null;
  try {
    return await request.formData();
  } catch {
    return null;
  }
}
export const text = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
