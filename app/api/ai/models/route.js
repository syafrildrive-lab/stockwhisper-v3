import { jsonTolakAuth, sudahUnlock } from "@/lib/ai-auth";
import { getSemuaModel } from "@/lib/ai-models";

export const dynamic = "force-dynamic";

export async function GET(req) {
  if (!sudahUnlock(req)) return jsonTolakAuth();
  const models = await getSemuaModel();
  return Response.json({ models }, { headers: { "Cache-Control": "no-store" } });
}
