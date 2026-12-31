import { getDb } from "@/server/db";

export const dynamic = "force-dynamic";

/** Tells scripts/deploy.sh that the site is up and reaches its database. */
export async function GET() {
  try {
    await (await getDb()).command({ ping: 1 });
    return Response.json({ status: "ok" });
  } catch (error) {
    console.error("Health check failed", error);
    return Response.json({ status: "error" }, { status: 503 });
  }
}
