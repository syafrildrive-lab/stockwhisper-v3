// Ambil kode sumber indikator: builtin (lokal) dulu, lalu komunitas/pola dari GitHub.
const CDN = "https://cdn.jsdelivr.net/gh/deepentropy/lightweight-charts-indicators@main/src/";
const RAW = "https://raw.githubusercontent.com/deepentropy/lightweight-charts-indicators/main/src/";
const CACHE = {};
let builtin = null;

async function dua(path) {
  for (const base of [CDN, RAW]) {
    try {
      const r = await fetch(base + path);
      if (r.ok) {
        const t = await r.text();
        if (t && t.indexOf("Couldn't find the requested file") !== 0) return t;
      }
    } catch (e) {}
  }
  return "";
}

export async function ambilKode(id) {
  if (CACHE[id]) return CACHE[id];
  try {
    if (builtin === null) {
      const m = await import("lightweight-charts-indicators/sources");
      builtin = m.builtinSource || (() => "");
    }
    const t = builtin(id);
    if (t) return (CACHE[id] = t);
  } catch (e) { builtin = () => ""; }
  let t = "";
  if (id === "all-patterns") {
    t = await dua("candlestick-port/all-patterns.ts");
  } else {
    t = await dua("community/" + id + ".ts");
    if (!t) t = await dua("candlestick-port/patterns/" + id + ".ts");
    if (!t) t = await dua("candlestick-port/patterns/" + id + "-bearish.ts");
    if (!t) t = await dua("candlestick-port/patterns/" + id + "-bullish.ts");
  }
  if (t) CACHE[id] = t;
  return t;
}

// Penulis & versi dari komentar kepala file sumber, kalau ada.
export function metaKode(teks) {
  const akhir = teks.indexOf("*/");
  const kepala = akhir > 0 && akhir < 4000 ? teks.slice(0, akhir + 2) : teks.slice(0, 2500);
  const awal = String.raw`^\s*(?:\/\/\s*|\*\s*)?`;
  const ambil = (re) => { const m = kepala.match(re); return m ? m[1].replace(/\s+/g, " ").trim() : ""; };
  const penulis =
    ambil(new RegExp(awal + String.raw`Reference:.*?\bby\s+([^.\n*]+?)[\s.*]*$`, "im")) ||
    ambil(new RegExp(awal + String.raw`Original notice:\s*©\s*([^\n]+)$`, "im")) ||
    ambil(new RegExp(awal + String.raw`@author[:\s]+([^\n*]+)`, "i")) ||
    ambil(new RegExp(awal + String.raw`Author[:\s]+([^\n*]+)`, "im")) ||
    ambil(new RegExp(awal + String.raw`©\s*([^\n*]+)`, "im"));
  const versi =
    ambil(new RegExp(awal + String.raw`@version[:\s]+([^\s*]+)`, "im")) ||
    ambil(new RegExp(awal + String.raw`Version[:\s]+([^\n*]+)$`, "im")) ||
    (kepala.match(/\bv\d+(?:\.\d+)*\b/i) || [])[0] || "";
  return { penulis, versi };
}
