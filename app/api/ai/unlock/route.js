import { NextResponse } from "next/server";
import { AI_COOKIE, buatToken, opsiCookie, pinCocok } from "@/lib/ai-auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const pinEnv = process.env.AI_PIN;
  if (!pinEnv) {
    return NextResponse.json(
      { error: "PIN belum dikonfigurasi di server." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
  const pin = body?.pin;
  if (typeof pin !== "string" || !/^\d{6}$/.test(pin) || !pinCocok(pin)) {
    return NextResponse.json(
      { error: "PIN salah." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(AI_COOKIE, buatToken(pinEnv), opsiCookie());
  return res;
}
