import { jsonTolakAuth, sudahUnlock } from "@/lib/ai-auth";
import { GATEWAY_CHAT_URL, OPENROUTER_CHAT_URL, cariModel } from "@/lib/ai-models";

export const dynamic = "force-dynamic";

const ROLES = new Set(["system", "user", "assistant"]);
const MAKS_PESAN = 40;
const MAKS_PANJANG = 12000;

function rapikanPesan(messages) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAKS_PESAN) return null;
  const out = [];
  for (const m of messages) {
    if (!m || typeof m !== "object") return null;
    if (!ROLES.has(m.role)) return null;
    if (typeof m.content !== "string") return null;
    if (!m.content.trim() || m.content.length > MAKS_PANJANG) return null;
    out.push({ role: m.role, content: m.content });
  }
  return out;
}

export async function POST(req) {
  if (!sudahUnlock(req)) return jsonTolakAuth();

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Body tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const model = await cariModel(body?.model);
  if (!model) {
    return Response.json(
      { error: "Model tidak diizinkan." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const messages = rapikanPesan(body?.messages);
  if (!messages) {
    return Response.json(
      { error: "Pesan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  let url;
  let key;
  if (model.provider === "openrouter") {
    if (!model.id.endsWith(":free")) {
      return Response.json(
        { error: "Model tidak diizinkan." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    url = OPENROUTER_CHAT_URL;
    key = process.env.OPENROUTER_API_KEY;
  } else if (model.provider === "gateway") {
    url = GATEWAY_CHAT_URL;
    key = process.env.AI_GATEWAY_API_KEY;
  } else {
    return Response.json(
      { error: "Model tidak diizinkan." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!key) {
    return Response.json(
      { error: "Provider belum dikonfigurasi di server." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({ model: model.id, messages }),
      cache: "no-store",
    });
    if (!r.ok) {
      return Response.json(
        { error: "Provider membalas error (" + r.status + "). Coba model lain atau lagi nanti." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }
    const j = await r.json();
    const content = j?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return Response.json(
        { error: "Jawaban provider kosong." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }
    return Response.json(
      { message: { role: "assistant", content }, model: model.id },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json(
      { error: "Gagal menghubungi provider." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
