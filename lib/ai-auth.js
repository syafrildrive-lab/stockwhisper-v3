import crypto from "crypto";

export const AI_COOKIE = "sw_ai_session";
export const AI_MAX_AGE = 7 * 24 * 60 * 60;

function aiPin() {
  return process.env.AI_PIN || "";
}

export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function pinCocok(input) {
  const pin = aiPin();
  if (!pin) return false;
  return safeEqual(input, pin);
}

export function buatToken(pin) {
  const exp = Date.now() + AI_MAX_AGE * 1000;
  const sig = crypto.createHmac("sha256", pin).update(String(exp)).digest("hex");
  return `${exp}.${sig}`;
}

export function tokenValid(token) {
  const pin = aiPin();
  if (!pin || typeof token !== "string") return false;
  const titik = token.indexOf(".");
  if (titik <= 0) return false;
  const exp = token.slice(0, titik);
  const sig = token.slice(titik + 1);
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  const harap = crypto.createHmac("sha256", pin).update(exp).digest("hex");
  return safeEqual(sig, harap);
}

export function sudahUnlock(req) {
  const token = req.cookies?.get?.(AI_COOKIE)?.value;
  return tokenValid(token);
}

export function opsiCookie() {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: AI_MAX_AGE,
  };
}

export function jsonTolakAuth() {
  return Response.json(
    { error: "Belum unlock. Masukkan PIN dulu." },
    { status: 401, headers: { "Cache-Control": "no-store" } }
  );
}
