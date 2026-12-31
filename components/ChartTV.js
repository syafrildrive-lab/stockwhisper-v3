"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gantiTema } from "./ThemeToggle";
import DrawingTV, { pasangGambar } from "./DrawingTV";
import SetelanTV, { namaIndikator } from "./SetelanTV";
// Bar Replay: diadaptasi dari Tradingwise (MIT), lihat ReplayTV.js
import { useReplay, ReplayLapisan, managerReplay, potong, IKON } from "./ReplayTV";
import { useChartSettings, useApplyChartSettings, ChartOverlay, ChartSettingsButton, ChartSettingsModal } from "./ChartSettings";

const DAFTAR = [
  "ema","sma","bb","ichimoku","keltner","donchian","parabolic-sar",
  "supertrend","williams-alligator","envelope","ma-cross","ma-ribbon",
  "zigzag","vwap","hull-suite","ssl-channel","alpha-trend","half-trend",
  "ut-bot","chandelier-exit","rsi","macd","stoch","stoch-rsi","adx",
  "atr","cci","mfi","obv","momentum","roc","williams-r",
  "awesome-oscillator","dmi","aroon","vortex","tsi","squeeze-momentum",
  "wavetrend","qqe-mod","macd-4c","rvol","chaikin-mf","bb-percent-b",
  "connors-rsi","relative-volume-at-time"
];

const GRUP_INDIKATOR = ["Favorit", "Bawaan", "Trend", "Momentum", "Volume", "Volatilitas", "Support & Pivot", "Pola & Sinyal", "Lainnya", "Semua"];
function grupIndikator(id) {
  if (DAFTAR.includes(id)) return "Bawaan";
  if (/volume|vwap|obv|money-flow|accumulation|distribution|chaikin-mf|mfi|klinger|ease-of-movement|force-index/.test(id)) return "Volume";
  if (/bollinger|atr|volatility|keltner|donchian|envelope|std|variance|range|bandwidth|chaikin-volatility/.test(id)) return "Volatilitas";
  if (/pivot|support|resistance|fib|gann|supply|demand|order-block|liquidity|smc|smart-money|ict/.test(id)) return "Support & Pivot";
  if (/pattern|candle|doji|hammer|engulfing|harami|star|signal|buy|sell|breakout|reversal|divergence|scalp|strategy|alert/.test(id)) return "Pola & Sinyal";
  if (/rsi|macd|stoch|cci|momentum|roc|williams|awesome|tsi|qqe|oscillator|squeeze|wave|aroon|vortex|dmi|adx|elder|fisher|connors/.test(id)) return "Momentum";
  if (/ema|sma|ma-|moving-average|ichimoku|supertrend|parabolic|alligator|trend|hull|ribbon|cross|channel|cloud|ssl|alpha|half|chandelier|zigzag/.test(id)) return "Trend";
  return "Lainnya";
}

function singkat(v) {
  if (v == null || isNaN(v)) return "-";
  if (Math.abs(v) >= 1e9) return (v / 1e9).toFixed(2) + "B";
  if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(2) + "M";
  return fmt(v);
}
function fmt(v) {
  if (v == null || isNaN(v)) return "-";
  if (Math.abs(v) >= 1000) return v.toFixed(0);
  if (Math.abs(v) >= 10) return v.toFixed(2);
  return v.toFixed(3);
}

// terapkan warna pilihan ke series indikator; kembalikan daftar warna asli untuk tab Corak
const LABEL_GARIS = {
  "ichimoku": ["Tenkan-sen","Kijun-sen","Senkou Span A","Senkou Span B","Chikou Span"],
  "bb": ["Upper","Basis","Lower"],
  "keltner": ["Upper","Basis","Lower"],
  "donchian": ["Upper","Basis","Lower"],
  "envelope": ["Upper","Basis","Lower"],
  "macd": ["MACD","Signal","Histogram"],
  "stoch": ["%K","%D"],
  "stoch-rsi": ["%K","%D"],
  "adx": ["ADX","+DI","-DI"],
  "dmi": ["ADX","+DI","-DI"],
  "aroon": ["Aroon Up","Aroon Down"],
  "vortex": ["VI+","VI-"],
  "williams-alligator": ["Jaw","Teeth","Lips"],
  "ma-cross": ["MA Cepat","MA Lambat"],
  "ssl-channel": ["SSL Up","SSL Down"],
};
function warnai(series, pilihan, id) {
  const hasil = [];
  series.forEach((s, n) => {
    const opsi = s.options(), data = s.data();
    const bening = w => w === "transparent" || /^rgba\(.*,\s*0(\.0+)?\)$/.test(w) || /^#.{6}00$/.test(w);
    if (!data.some(d => d.value != null || d.close != null)) return;
    if (opsi.lineVisible === false && !opsi.pointMarkersVisible) return;
    const kunciOpsi = ["color", "lineColor", "topLineColor", "bottomLineColor"].filter(k => opsi[k] && !bening(opsi[k]));
    const titik = [...new Set(data.map(d => d.color).filter(w => w && !bening(w)))];
    const semua = titik.length > 6;
    const penuh = data.length > 0 && data.every(d => d.color);
    const asli = semua ? ["*"] : [...new Set([...(penuh ? [] : kunciOpsi.map(k => opsi[k])), ...titik])];
    asli.forEach((w, i) => hasil.push({ kunci: n + "|" + w, asli: semua ? titik[0] : w, label: ((LABEL_GARIS[id] || [])[n] || opsi.title || "Garis " + (n + 1)) + (asli.length > 1 ? " (" + (i + 1) + ")" : "") }));
    const ganti = w => pilihan[n + "|" + (semua ? "*" : w)];
    kunciOpsi.forEach(k => { const w = ganti(opsi[k]); if (w) s.applyOptions({ [k]: w }); });
    if (titik.some(ganti)) s.setData(data.map(d => d.color && d.color !== "transparent" && ganti(d.color) ? { ...d, color: ganti(d.color) } : d));
  });
  return hasil;
}


// daftar SEMUA objek milik satu instance indikator: series, primitive (fill/awan/box/label/tanda X), marker, tabel, price line
function daftarObjek(renderer, series, tanpaSkala) {
  const milik = [...new Set([...series, ...(renderer?.series?.() || [])])];
  const o = {
    sembunyi: false,
    series: milik.map(s => ({ s, visible: s.options().visible !== false })),
    priceLine: milik.flatMap(s => (s.priceLines?.() || []).map(g => ({ g, garis: g.options().lineVisible, label: g.options().axisLabelVisible }))),
    primitive: (renderer?.attached || []).map(a => a.primitive),
    marker: (renderer?.markerPlugins || []).map(m => ({ plugin: m.plugin, isi: [...m.plugin.markers()] })),
    tabel: (renderer?.tables || []).map(t => t.el),
  };
  // tiap primitive diberi flag: saat disembunyikan tidak menggambar apa pun dan tidak ikut autoscale
  o.primitive.forEach(p => ["paneViews", "priceAxisViews", "timeAxisViews", "priceAxisPaneViews", "timeAxisPaneViews", "autoscaleInfo", "hitTest"].forEach(k => {
    const asli = p[k];
    if (asli) p[k] = (...a) => o.sembunyi || (tanpaSkala && k === "autoscaleInfo") ? (k === "autoscaleInfo" || k === "hitTest" ? null : []) : asli.apply(p, a);
  }));
  return o;
}
function tampilkanObjek(o, tampil) {
  o.sembunyi = !tampil;
  o.marker.forEach(m => { try { m.plugin.setMarkers(tampil ? m.isi : []); } catch (e) {} });
  o.priceLine.forEach(x => { try { x.g.applyOptions({ lineVisible: tampil && x.garis, axisLabelVisible: tampil && x.label }); } catch (e) {} });
  o.tabel.forEach(el => { el.style.display = tampil ? "" : "none"; });
  // terakhir: applyOptions series sekaligus memicu gambar ulang chart
  o.series.forEach(x => { try { x.s.applyOptions({ visible: tampil && x.visible }); } catch (e) {} });
}

function gabung(bars, tf) {
  if (tf === "D") return bars;
  const bulan = { W: 0, M: 1, "3M": 3, "6M": 6, "12M": 12 }[tf];
  const hasil = [];
  for (const b of bars) {
    const d = new Date(b.time * 1000);
    let kunci;
    if (tf === "W") { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); kunci = x.getTime(); }
    else kunci = Date.UTC(d.getUTCFullYear(), Math.floor(d.getUTCMonth() / bulan) * bulan, 1);
    const akhir = hasil[hasil.length - 1];
    if (akhir && akhir.kunci === kunci) { akhir.high = Math.max(akhir.high, b.high); akhir.low = Math.min(akhir.low, b.low); akhir.close = b.close; akhir.volume += b.volume; }
    else hasil.push({ kunci, time: Math.floor(kunci / 1000), open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume });
  }
  return hasil.map(({ kunci, ...b }) => b);
}

function heikin(bars) {
  const hasil = [];
  for (const b of bars) {
    const close = (b.open + b.high + b.low + b.close) / 4;
    const prev = hasil[hasil.length - 1];
    const open = prev ? (prev.open + prev.close) / 2 : (b.open + b.close) / 2;
    hasil.push({ time: b.time, open, high: Math.max(b.high, open, close), low: Math.min(b.low, open, close), close, volume: b.volume });
  }
  return hasil;
}

const TIPE = [["bars","Bars"],["candles","Candles"],["hollow","Hollow candles"],["line","Line"],["markers","Line with markers"],["step","Step line"],["area","Area"],["baseline","Baseline"],["columns","Columns"],["heikin","Heikin Ashi"]];

function IkonTipe({ t }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };
  const isi = {
    bars: <><path {...p} d="M6 3v12M3 7h3M6 12h3M13 5v10M10 9h3M13 13h3" /></>,
    candles: <><path {...p} d="M6 2v3M6 13v3M13 4v2M13 11v3" /><rect x="4" y="5" width="4" height="8" {...p} /><rect x="11" y="6" width="4" height="5" {...p} /></>,
    hollow: <><path {...p} d="M6 2v3M6 13v3M13 4v2M13 11v3" /><rect x="4" y="5" width="4" height="8" {...p} strokeDasharray="1.5 1.5" /><rect x="11" y="6" width="4" height="5" {...p} /></>,
    line: <polyline {...p} points="2,13 7,7 10,10 16,4" />,
    markers: <><polyline {...p} points="2,13 7,7 11,10 16,4" /><circle cx="7" cy="7" r="1.8" {...p} /><circle cx="11" cy="10" r="1.8" {...p} /></>,
    step: <polyline {...p} points="2,14 6,14 6,8 11,8 11,4 16,4" />,
    area: <><polyline {...p} points="2,13 7,7 10,10 16,4" /><path d="M2 13 L7 7 L10 10 L16 4 L16 15 L2 15 Z" fill="currentColor" opacity=".35" stroke="none" /></>,
    baseline: <><polyline {...p} points="2,12 6,6 9,13 13,7 16,9" /><path {...p} strokeDasharray="2 2" d="M2 10h14" /></>,
    columns: <><rect x="3" y="8" width="3" height="7" {...p} /><rect x="8" y="4" width="3" height="11" {...p} /><rect x="13" y="10" width="3" height="5" {...p} /></>,
    heikin: <><path {...p} d="M6 2v3M6 13v3M13 4v2M13 10v3" /><rect x="4" y="5" width="4" height="8" {...p} /><rect x="11" y="6" width="4" height="4" {...p} /><path {...p} d="M11 15h4" /></>,
  }[t];
  return <svg width="18" height="18" viewBox="0 0 18 18" style={{ display: "block" }}>{isi}</svg>;
}



// --- renderer gambar Pine: line/label/box dari plots __lines__/__labels__/__boxes__ ---
function kumpulGambar(plots) {
  const keluar = { garis: [], label: [], kotak: [], latar: [], mentah: {} };
  const ambil = (v, daftar, dalam) => {
    if (!v || dalam > 6) return;
    if (Array.isArray(v)) { v.forEach(x => ambil(x, daftar, dalam + 1)); return; }
    if (typeof v !== "object") return;
    if (v.value !== undefined && (Array.isArray(v.value) || (v.value && typeof v.value === "object"))) { ambil(v.value, daftar, dalam + 1); return; }
    if (v.data !== undefined) { ambil(v.data, daftar, dalam + 1); return; }
    daftar.push(v);
  };
  const snapshotTerakhir = (plot) => {
    const data = plot && plot.data !== undefined ? plot.data : plot;
    if (!Array.isArray(data)) return data;
    for (let i = data.length - 1; i >= 0; i--) {
      const d = [];
      ambil(data[i], d, 0);
      if (d.length) return data[i];
    }
    return data;
  };
  for (const [kunci, plot] of Object.entries(plots || {})) {
    if (!kunci.startsWith("__")) continue;
    const daftar = []; const hidup = o => !(o && (o.deleted || o.isDeleted || o._deleted));
    const semua = []; ambil(plot && plot.data !== undefined ? plot.data : plot, semua, 0);
    ambil(kunci.includes("bgcolor") ? (plot && plot.data !== undefined ? plot.data : plot) : snapshotTerakhir(plot), daftar, 0);
    keluar.mentah[kunci] = semua.length + "->" + daftar.length;
    if (kunci.includes("line") && !kunci.includes("linefill")) keluar.garis.push(...daftar.filter(hidup));
    else if (kunci.includes("label")) keluar.label.push(...daftar.filter(hidup));
    else if (kunci.includes("box")) keluar.kotak.push(...daftar.filter(hidup));
    else if (kunci.includes("bgcolor")) daftar.forEach((o, i) => keluar.latar.push({ i: o && (o.barIndex ?? o.index ?? i), warna: typeof o === "string" ? o : (o && (o.value ?? o.color ?? o.bgcolor)) }));
  }
  return keluar;
}
function titikDari(o, a, b) {
  // kembalikan {x, y} dari berbagai bentuk field
  const p = o[a] && typeof o[a] === "object" ? o[a] : null;
  if (p) return { x: p.x ?? p.time ?? p.index ?? p.barIndex ?? p.bar_index, y: p.y ?? p.price ?? p.value };
  return { x: o[a] ?? o[a + "Time"] ?? o[a + "Index"], y: o[b] ?? o[b + "Price"] };
}
function warnaDari(v, cadangan) {
  if (!v || typeof v !== "string") return cadangan;
  if (v === "na" || v.includes("NaN")) return null;
  return v;
}

function daftarOutput(kode) {
  const keluar = [];
  for (const baris of String(kode || "").split("\n")) {
    const m = baris.match(/\b(plotcandle|plotbar|plotshape|plotchar|plotarrow|plot|bgcolor|hline)\s*\(/);
    if (!m) continue;
    const t = baris.match(/title\s*=\s*"([^"]+)"/) || baris.match(/,\s*"([^"]+)"/);
    const judul = t ? t[1] : m[1];
    if (!keluar.includes(judul)) keluar.push(judul);
  }
  return keluar;
}
function grupTF(tf) {
  const t = String(tf || "D");
  if (t === "D") return "Hari";
  if (t === "W") return "Minggu";
  if (t === "M") return "Bulan";
  const n = parseInt(t);
  if (!isNaN(n)) return n >= 60 ? "Jam" : "Menit";
  return "Hari";
}

// Hook setelan ada di komponen sendiri supaya bisa dipasang ulang tiap data berubah (lewat key),
// jadi High/Low/Last dihitung dari bar cursor. Price line buatannya ikut dicabut saat dilepas.
function PasangSetelan(props) {
  const garis = useRef([]);
  const pulih = useRef(null);
  useEffect(() => {
    const s = props.candleRef.current;
    if (!s) return;
    const buat = s.createPriceLine;
    s.createPriceLine = o => { const g = buat.call(s, o); garis.current.push([s, g]); return g; };
    pulih.current = () => { s.createPriceLine = buat; };
  });
  useApplyChartSettings(props);
  useEffect(() => { pulih.current?.(); pulih.current = null; });
  useEffect(() => () => { garis.current.forEach(([s, g]) => { try { s.removePriceLine(g); } catch (e) {} }); }, []);
  return null;
}

export default function ChartTV({ ticker, onTicker }) {
  const kotak = useRef(null);
  const [status, setStatus] = useState("");
  const [ohlc, setOhlc] = useState(null);
  const [pineBuka, setPineBuka] = useState(false);
  const [pineSlots, setPineSlots] = useState(() => {
    const kosong = () => ({ kode: "", input: {}, aktif: true });
    try {
      const lama = JSON.parse(localStorage.getItem("swPineSlots"));
      if (Array.isArray(lama) && lama.length) return [0,1,2,3,4].map(i => ({ ...kosong(), ...(lama[i] || {}) }));
      const a = [kosong(), kosong(), kosong(), kosong(), kosong()];
      a[0].kode = localStorage.getItem("swPineKode") || "";
      a[0].input = JSON.parse(localStorage.getItem("swPineInput")) || {};
      return a;
    } catch (e) { return [kosong(), kosong(), kosong(), kosong(), kosong()]; }
  });
  const [pineSlot, setPineSlot] = useState(0);
  const pineKode = pineSlots[pineSlot]?.kode || "";
  const pineInput = pineSlots[pineSlot]?.input || {};
  function simpanSlot(idx, ubah) { setPineSlots(prev => { const a = prev.map((x, i) => i === idx ? { ...x, ...ubah } : x); try { localStorage.setItem("swPineSlots", JSON.stringify(a)); } catch (e) {} return a; }); }
  function setPineKode(v) { simpanSlot(pineSlot, { kode: typeof v === "function" ? v(pineKode) : v }); }
  function setPineInput(v) { simpanSlot(pineSlot, { input: typeof v === "function" ? v(pineInput) : v }); }
  const [pineStatus, setPineStatus] = useState("");
  const [pineTab, setPineTab] = useState("kode");
  function ubahInput(judul, nilai) { setPineInput({ ...pineInput, [judul]: nilai }); }
  function daftarInput(kode) {
    const hasil = []; const re = /input(?:\.(\w+))?\s*\(/g; let m;
    const konst = {};
    for (const mm of kode.matchAll(/^([A-Z_][A-Z0-9_]*)\s*=\s*(.+)$/gm)) konst[mm[1]] = mm[2].trim();
    const selesaikan = v => { let x = (v || "").trim(); for (let n = 0; n < 5 && konst[x]; n++) x = konst[x].trim(); return x; };
    const warna = { red:"#f23645", green:"#089981", blue:"#2962ff", orange:"#ff9800", purple:"#9c27b0", yellow:"#ffeb3b", white:"#ffffff", black:"#000000", gray:"#787b86", grey:"#787b86", teal:"#089981", lime:"#00e676", aqua:"#00bcd4", fuchsia:"#e040fb", maroon:"#880e4f", navy:"#1a237e", olive:"#808000", silver:"#c0c0c0" };
    while ((m = re.exec(kode))) {
      let i = re.lastIndex, dalam = 1, kutip = null;
      while (i < kode.length && dalam > 0) { const c = kode[i]; if (kutip) { if (c === kutip && kode[i-1] !== "\\") kutip = null; } else if (c === '"' || c === "'") kutip = c; else if (c === "(" || c === "[") dalam++; else if (c === ")" || c === "]") dalam--; i++; }
      const isi = kode.slice(re.lastIndex, i - 1);
      const args = []; let cur = "", d2 = 0, q2 = null;
      for (const c of isi) { if (q2) { cur += c; if (c === q2) q2 = null; } else if (c === '"' || c === "'") { q2 = c; cur += c; } else if (c === "(" || c === "[") { d2++; cur += c; } else if (c === ")" || c === "]") { d2--; cur += c; } else if (c === "," && d2 === 0) { args.push(cur.trim()); cur = ""; } else cur += c; }
      if (cur.trim()) args.push(cur.trim());
      const bernama = {}; const pos = [];
      for (const a of args) { const mm = a.match(/^(\w+)\s*=\s*([\s\S]+)$/); if (mm && !a.startsWith("==")) bernama[mm[1]] = mm[2].trim(); else pos.push(a); }
      const lepas = v => v == null ? null : v.replace(/^["']|["']$/g, "");
      const judul = lepas(selesaikan(bernama.title ?? pos[1]));
      if (!judul) continue;
      let tipe = m[1] || "auto"; const mentah = selesaikan(bernama.defval ?? pos[0] ?? "");
      let def = lepas(mentah);
      if (tipe === "auto") tipe = mentah === "true" || mentah === "false" ? "bool" : /^["']/.test(mentah) ? "string" : /^-?\d+$/.test(mentah) ? "int" : /^-?[\d.]+$/.test(mentah) ? "float" : mentah.startsWith("color.") ? "color" : "string";
      if (tipe === "bool") def = mentah === "true";
      else if (tipe === "int" || tipe === "float") def = Number(mentah);
      else if (tipe === "color" || /^#[0-9a-f]{6}/i.test(mentah)) { tipe = "color"; def = /^#[0-9a-f]{6}/i.test(mentah) ? mentah.slice(0,7) : warna[mentah.replace("color.", "")] || "#2962ff"; }
      else if (tipe === "source") def = mentah;
      let opsi = null;
      if (bernama.options) { const sumber = selesaikan(bernama.options); opsi = sumber.replace(/^\[|\]$/g, "").split(",").map(x => lepas(selesaikan(x))).filter(Boolean); }
      if (tipe === "source") opsi = ["open","high","low","close","hl2","hlc3","ohlc4","hlcc4"];
      hasil.push({ judul, tipe, def, opsi, grup: lepas(selesaikan(bernama.group)) || "" });
    }
    return hasil;
  }
  const pineSeriesRef = useRef([]);
  const pineGambarRef = useRef(null);
  const kanvasPineRef = useRef(null);
  useEffect(() => {
    let hidup = true;
    const gambarUlang = () => {
      if (!hidup) return;
      requestAnimationFrame(gambarUlang);
      const cv = kanvasPineRef.current, d = dataRef.current, g = pineGambarRef.current;
      if (!cv) return;
      const induk = cv.parentElement;
      if (!induk) return;
      const lebar = induk.clientWidth, tinggi = induk.clientHeight;
      if (cv.width !== lebar || cv.height !== tinggi) { cv.width = lebar; cv.height = tinggi; }
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, lebar, tinggi);
      if (!d || !g) return;
      const bars = d.bars, ts = d.chart.timeScale();
      const jarak = bars.length > 1 ? (bars[bars.length - 1].time - bars[bars.length - 2].time) || 86400 : 86400;
      const keX = (x) => {
        if (x == null || isNaN(x)) return null;
        let idx; if(x>1e9){const t=x>1e11?x/1000:x;let lo=0,hi=bars.length-1;if(t<=bars[0].time)idx=(t-bars[0].time)/jarak;else if(t>=bars[hi].time)idx=hi+(t-bars[hi].time)/jarak;else{while(hi-lo>1){const mid=(lo+hi)>>1;if(bars[mid].time<=t)lo=mid;else hi=mid;}idx=lo+(t-bars[lo].time)/((bars[hi].time-bars[lo].time)||jarak);}}else idx=x;
        // x kecil tapi ternyata waktu bar persis: cocokkan
        return ts.logicalToCoordinate(idx);
      };
      const keY = (y) => (y == null || isNaN(y)) ? null : d.candle.priceToCoordinate(y);
      for (const o of (g.latar || [])) {
        const w = warnaDari(typeof o.warna === "string" ? o.warna : null, null);
        if (!w) continue;
        const x = keX(o.i); if (x == null) continue;
        const x2 = keX(o.i + 1);
        const lebarBar = x2 != null && x2 > x ? x2 - x : 6;
        const _a=w.split(","); if(_a.length===4&&parseFloat(_a[3])>=0.99)continue; ctx.globalAlpha = /rgba\(|#[0-9a-f]{8}\b/i.test(w) ? 1 : 0.15;
        ctx.fillStyle = w;
        ctx.fillRect(x - lebarBar / 2, 0, lebarBar, tinggi);
        ctx.globalAlpha = 1;
      }
      // kotak dulu (order block) biar di belakang
      for (const o of g.kotak) {
        if (o._deleted || o.deleted) continue;
        const a = titikDari(o, "x1", "y1"), b = titikDari(o, "x2", "y2");
        const kiri = o.left ?? a.x, kanan = o.right ?? b.x, atas = Math.max(o.top ?? a.y, o.bottom ?? b.y), bawah = Math.min(o.top ?? a.y, o.bottom ?? b.y);
        const tKiri = kiri > 1e11 ? kiri/1000 : kiri; const wrn = String(o.bgcolor || o.bgColor || o.backgroundColor || o.background_color || o.color || ""); let tembus = false, diAtas = false, diBawah = false; for (const bb of bars) { if (bb.time <= tKiri) continue; if (bb.close > atas) { if (diBawah) { tembus = true; break; } diAtas = true; } if (bb.close < bawah) { if (diAtas) { tembus = true; break; } diBawah = true; } if (wrn.includes("00ff68") && bb.close < bawah) { tembus = true; break; } if (wrn.includes("f77c80") && bb.close > atas) { tembus = true; break; } } if (tembus) continue; let x1 = keX(kiri), x2 = keX(kanan);
        const y1 = keY(atas), y2 = keY(bawah);
        if (x1 == null || y1 == null || y2 == null) continue;
        if (x2 == null || ["r","lr","both","right","left_right"].includes(String(o.extend || ""))) x2 = lebar;
        const isi = warnaDari(o.bgcolor || o.bgColor || o.backgroundColor || o.background_color || o.color, "rgba(41,98,255,.15)");
        if (isi) { ctx.fillStyle = isi; ctx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); }
        const tepi = warnaDari(o.border_color || o.borderColor, null);
        if (tepi) { ctx.strokeStyle = tepi; ctx.lineWidth = o.border_width || o.borderWidth || 1; ctx.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); }
      }
      for (const o of g.garis) {
        if (o._deleted || o.deleted) continue;
        const a = titikDari(o, "x1", "y1"), b = titikDari(o, "x2", "y2");
        let x1 = keX(a.x), x2 = keX(b.x);
        const y1 = keY(a.y), y2 = keY(b.y);
        if (x1 == null || y1 == null || y2 == null) continue;
        if (x2 == null || ["r","lr","both","right","left_right"].includes(String(o.extend || ""))) x2 = lebar;
        if (["l","lr","both","left","left_right"].includes(String(o.extend || ""))) x1 = 0;
        const w = warnaDari(o.color, "#2962ff"); if (!w) continue;
        ctx.strokeStyle = w; ctx.lineWidth = o.width || 1;
        const gaya = String(o.style || "");
        ctx.setLineDash(gaya.includes("dashed") ? [6, 4] : gaya.includes("dotted") ? [2, 3] : []);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.textAlign = "center";
      for (const o of g.label) {
        if (o._deleted || o.deleted) continue;
        const teks = o.text ?? o.title ?? "";
        if (!teks) continue;
        const a = titikDari(o, "x", "y");
        const x = keX(a.x ?? o.x1), y = keY(a.y ?? o.y1);
        if (x == null || y == null) continue;
        const ukuran = String(o.size || "").includes("tiny") ? 9 : String(o.size || "").includes("large") ? 14 : 11;
        ctx.font = "bold " + ukuran + "px sans-serif";
        const gaya = String(o.style || "");
        const dy = gaya.includes("label_down") || gaya.includes("down") ? -6 : gaya.includes("label_up") || gaya.includes("up") ? ukuran + 6 : 4;
        const latar = warnaDari(o.color, null);
        if (latar) {
          const wTeks = ctx.measureText(teks).width + 8;
          ctx.fillStyle = latar;
          ctx.fillRect(x - wTeks / 2, y + dy - ukuran - 2, wTeks, ukuran + 6);
        }
        ctx.fillStyle = warnaDari(o.textcolor || o.textColor, "#d1d4dc") || "#d1d4dc";
        ctx.fillText(teks, x, y + dy);
      }
    };
    requestAnimationFrame(gambarUlang);
    return () => { hidup = false; };
  }, []);
  // replay: hasil yang dihitung dengan data lebih panjang dari cursor harus dibuang
  const pineBasiRef = useRef(0);
  const pineSibukRef = useRef(false);
  const pineAntreRef = useRef(false);
  const pineUlangRef = useRef(null);
  function bersihkanPine() {
    const d = dataRef.current;
    if (d) pineSeriesRef.current.forEach(x => { try { d.chart.removeSeries(x); } catch (e) {} });
    pineSeriesRef.current = [];
    pineGambarRef.current = null;
  }
  async function jalankanPine(slotsBaru, diam) {
    if (pineSibukRef.current) { pineAntreRef.current = true; return; }
    pineSibukRef.current = true;
    try { await hitungPine(slotsBaru, diam); }
    finally {
      pineSibukRef.current = false;
      if (pineAntreRef.current) { pineAntreRef.current = false; setTimeout(() => pineUlangRef.current?.(), 0); }
      else if (dataRef.current) { pineKosongRef.current = []; buangPaneKosong(dataRef.current.chart); aturPorsi(dataRef.current.chart); }
    }
  }
  pineUlangRef.current = () => jalankanPine(undefined, true);
  async function hitungPine(slotsBaru, diam) {
    const asli = dataRef.current;
    if (!asli) { setPineStatus("chart belum siap"); return; }
    const d = { ...asli, bars: asli.bars.slice() }; // salinan: bars asli bisa berubah saat replay jalan
    const basi = pineBasiRef.current;
    const jalan = (slotsBaru || pineSlots).map((x, i) => ({ ...x, no: i + 1 })).filter(x => x.aktif !== false && x.kode.trim() && (!x.vis || x.vis[grupTF(tf)] !== false));
    if (!jalan.length) { try { pineSeriesRef.current.forEach(x => { try { d.chart.removeSeries(x); } catch (e) {} }); pineSeriesRef.current = []; pineGambarRef.current = null; } catch (e) {} setPineStatus("semua slot kosong / nonaktif"); return; }
    setPineStatus("menjalankan " + jalan.length + " slot...");
    try {
      const { PineTS, Indicator } = await import("pinets");
      const geser = Math.max(0, d.bars.length - 2000); const candles = d.bars.slice(geser).map(b => ({ open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume, openTime: b.time * 1000 }));
      pineSeriesRef.current.forEach(x => { try { d.chart.removeSeries(x); } catch (e) {} });
      pineSeriesRef.current = [];
      const warnaCadangan = ["#2962ff", "#ff6d00", "#089981", "#f23645", "#9c27b0", "#00bcd4"];
      const gambar = { garis: [], label: [], kotak: [], latar: [], kunci: [] };
      let n = 0; const gagal = []; const jenis = [];
      for (const slot of jalan) {
        try {
          const kodeJalan = slot.kode.replace(/input\.timeframe\(([^)]*)\)/g, (m) => m.replace(/defval\s*=\s*(["'])\1/, 'defval="D"').replace(/\(\s*(["'])\1/, '("D"'));
          let argPine = kodeJalan;
          if (Indicator) { try { const ov = {}; for (const it of daftarInput(slot.kode)) { const v = it.judul in slot.input ? slot.input[it.judul] : it.def; if (it.tipe === "timeframe" && !v) ov[it.judul] = "D"; else if (it.judul in slot.input && v !== "") ov[it.judul] = v; } argPine = new Indicator(kodeJalan, ov); } catch (e) { argPine = kodeJalan; } }
          const hasil = await new PineTS(candles, "IDX:" + kode, tf).run(argPine);
          const g = kumpulGambar(hasil.plots);
          gambar.garis.push(...g.garis); gambar.label.push(...g.label); gambar.kotak.push(...g.kotak); gambar.latar.push(...(/bgcolor\s*\(/.test(slot.kode) ? (g.latar || []).map(o => ({ ...o, i: o.i + geser })) : [])); gambar.kunci.push(...Object.entries(g.mentah || {}).map(([k,v]) => k + ":" + v));
          for (const [judul, plot] of Object.entries(hasil.plots || {})) {
            if (judul.startsWith("__")) continue;
            if (slot.sembunyi && slot.sembunyi[judul]) continue;
            const gaya = String(plot.options?.style || "");
            jenis.push(slot.no + "/" + judul + ":" + (gaya || "?") + "(" + (plot.data || []).length + ")");
            if (gaya === "background") {
              (plot.data || []).forEach((p, i) => { const w = p && typeof p === "object" ? (typeof p.value === "string" ? p.value : (p.color || p.options?.color)) : (typeof p === "string" ? p : null); if (w && w !== "na") gambar.latar.push({ i: i + geser, warna: w, judul }); });
              continue;
            }
            if (gaya === "barcolor" || gaya === "candle" || gaya === "bar") continue;
            const contohCandle = (plot.data || []).find((p) => p && typeof p.value === "object" && p.value && ("open" in p.value || "close" in p.value));
        if (contohCandle) {
          const cd = (plot.data || []).map((p, i) => {
            const v = p && p.value; if (!v || !d.bars[i + geser]) return null;
            const o = Number(v.open), h = Number(v.high), l = Number(v.low), c = Number(v.close);
            if (![o,h,l,c].every(Number.isFinite)) return null;
            const op = p.options || {};
            const warna = op.color || v.color || undefined;
            return { time: d.bars[i + geser].time, open: o, high: h, low: l, close: c, color: warna, wickColor: op.wickcolor || op.wickColor || warna, borderColor: op.bordercolor || op.borderColor || warna };
          }).filter(Boolean);
          if (cd.length) {
            const seriC = d.chart.addSeries(d.LW.CandlestickSeries, { title: judul, priceLineVisible: false, lastValueVisible: false, autoscaleInfoProvider: () => null }, 0);
            seriC.setData(cd); pineSeriesRef.current.push(seriC); n++;
          }
          continue;
        }
        const data = (plot.data || []).map((p, i) => {
              const v = p && typeof p === "object" ? p.value : p;
              return typeof v === "number" && isFinite(v) && d.bars[i + geser] ? { time: d.bars[i + geser].time, value: v } : null;
            }).filter(Boolean);
            if (!data.length) continue;
            const opsi = plot.options || {};
            const overlay = opsi.overlay ?? hasil.indicator?.overlay ?? true;
            if (!overlay) simpanPorsi(d.chart);
            const kosong = overlay ? null : pineKosongRef.current.shift();
            const paneIndex = overlay ? 0 : kosong ? kosong.paneIndex() : d.chart.panes().length;
            const histo = String(opsi.style || "").includes("histogram");
            const seri = d.chart.addSeries(histo ? d.LW.HistogramSeries : d.LW.LineSeries, {
              color: opsi.color || warnaCadangan[n % warnaCadangan.length],
              lineWidth: Math.min(4, Math.max(1, opsi.linewidth || 2)),
              title: judul, priceLineVisible: false,
              autoscaleInfoProvider: overlay ? () => null : undefined,
            }, paneIndex);
            seri.setData(data);
            pineSeriesRef.current.push(seri);
            if (!overlay) aturPorsi(d.chart);
            n++;
          }
        } catch (e) { gagal.push("slot " + slot.no + ": " + e.message); }
      }
      if (basi !== pineBasiRef.current) { bersihkanPine(); pineAntreRef.current = true; return; }
      pineGambarRef.current = (gambar.garis.length || gambar.label.length || gambar.kotak.length || gambar.latar.length) ? gambar : null;
      const jmlGambar = gambar.garis.length + gambar.label.length + gambar.kotak.length + gambar.latar.length;
      const datar = d.bars.filter(b => !b.volume || (b.high === b.low && b.open === b.close)).length;
      const datar200 = d.bars.slice(-200).filter(b => !b.volume || (b.high === b.low && b.open === b.close)).length;
      setPineStatus((gagal.length ? "error " + gagal.join(" | ") + " — " : "") + jalan.length + " slot, " + n + " plot, " + gambar.garis.length + " garis, " + gambar.label.length + " label, " + gambar.kotak.length + " kotak, " + gambar.latar.length + " latar [" + jenis.join(", ") + "], bar " + d.bars.length + " datar " + datar + " (200 terakhir " + datar200 + ") DEL-K " + gambar.kotak.filter(o=>o._deleted).length + "/" + gambar.kotak.length + " DEL-G " + gambar.garis.filter(o=>o._deleted).length + "/" + gambar.garis.length + " DEL-L " + gambar.label.filter(o=>o._deleted).length + "/" + gambar.label.length + " UNIK-K " + new Set(gambar.kotak.map(o=>o.id)).size + "/" + gambar.kotak.length + " UNIK-G " + new Set(gambar.garis.map(o=>o.id)).size + "/" + gambar.garis.length + " UNIK-L " + new Set(gambar.label.map(o=>o.id)).size + "/" + gambar.label.length + " MENTAH " + gambar.kunci.join(",") + " WARNA-K " + [...new Set(gambar.kotak.map(o => o.bgcolor || o.bgColor || o.backgroundColor || o.color))].join(",") + " EXT-K " + [...new Set(gambar.kotak.map(o => String(o.extend)))].join(",") + " KUNCI-K " + Object.keys(gambar.kotak[0] || {}).join("/"));
      if (!diam && (n + jmlGambar) && !datar) setPineBuka(false);
    } catch (e) { setPineStatus("error: " + e.message); }
  }
  function hapusPine() {
    const d = dataRef.current;
    if (d) pineSeriesRef.current.forEach(x => { try { d.chart.removeSeries(x); } catch (e) {} });
    pineSeriesRef.current = [];
    pineGambarRef.current = null;
    setPineStatus("plot Pine dihapus");
  }
  const [buka, setBuka] = useState(false);
  const [tf, setTf] = useState("D");
  const [menuTf, setMenuTf] = useState(false);
  const [menuTipe, setMenuTipe] = useState(false);
  const [tipe, setTipe] = useState(() => { try { return localStorage.getItem("swTipeTV") || "candles"; } catch (e) { return "candles"; } });
  const [tipeFav, setTipeFav] = useState(() => { try { const f = JSON.parse(localStorage.getItem("swTipeFavoritTV")); if (Array.isArray(f)) return f; } catch (e) {} return []; });
  function pilihTipe(t) { setTipe(t); try { localStorage.setItem("swTipeTV", t); } catch (e) {} }
  function bintangTipe(t) { setTipeFav(prev => { const baru = prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]; try { localStorage.setItem("swTipeFavoritTV", JSON.stringify(baru)); } catch (e) {} return baru; }); }
  const [tfFav, setTfFav] = useState(() => { try { const f = JSON.parse(localStorage.getItem("swTfFavoritTV")); if (Array.isArray(f)) return f; } catch (e) {} return ["D", "W", "M", "3M", "6M", "12M"]; });
  function bintangTf(t) { setTfFav(prev => { const baru = prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]; try { localStorage.setItem("swTfFavoritTV", JSON.stringify(baru)); } catch (e) {} return baru; }); }

  const [kode, setKode] = useState(ticker);
  const [ketik, setKetik] = useState(ticker);
  useEffect(() => { setKode(ticker); setKetik(ticker); }, [ticker]);
  useEffect(() => { if (onTicker && kode) onTicker(kode); }, [kode]);
  const [terang, setTerang] = useState(false);
  const terangRef = useRef(false);
  const chartRef = useRef(null);
  const [gambarG, setGambarG] = useState(null);
  const [sheetGambar, setSheetGambar] = useState(false);
  useEffect(() => { const baca = () => { const t = document.documentElement.dataset.theme === "light"; terangRef.current = t; setTerang(t); }; baca(); window.addEventListener("sw-tema", baca); return () => window.removeEventListener("sw-tema", baca); }, []);
  useLayoutEffect(() => { const c = chartRef.current; if (c) c.applyOptions({ layout: { background: { color: terang ? "#ffffff" : "#131722" }, textColor: terang ? "#475569" : "#d1d4dc" }, grid: { vertLines: { color: terang ? "#e0e3eb" : "#1e222d" }, horzLines: { color: terang ? "#e0e3eb" : "#1e222d" } } }); }, [terang]);
  const [cari, setCari] = useState("");
  const [grupInd, setGrupInd] = useState("Favorit");
  const [indFav, setIndFav] = useState(() => { try { const f = JSON.parse(localStorage.getItem("swIndikatorFavoritTV")); if (Array.isArray(f)) return f; } catch (e) {} return []; });
  function bintangInd(id) { setIndFav(prev => { const baru = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]; try { localStorage.setItem("swIndikatorFavoritTV", JSON.stringify(baru)); } catch (e) {} return baru; }); }
  const [semua, setSemua] = useState(DAFTAR);
  const [totalInd, setTotalInd] = useState(null);
  const daftarRef = useRef(false);
  function muatDaftar() {
    if (daftarRef.current) return;
    daftarRef.current = true;
    import("./DaftarIndikator").then((m) => {
      const gabung = [...DAFTAR, ...m.default.filter((id) => !DAFTAR.includes(id))];
      setSemua(gabung);
      setTotalInd(gabung.length);
    }).catch(() => { daftarRef.current = false; });
  }
  useEffect(() => { muatDaftar(); }, []);
  const [versi, setVersi] = useState(0);
  const [posisi, setPosisi] = useState({ atas: [], tinggi: [], idPane: {}, idWarna: {} });
  const dataRef = useRef(null);
  const pasangRef = useRef({});
  const porsiRef = useRef({});     // porsi tinggi tiap pane bawah, kunci = id indikator / pineN
  const pineKosongRef = useRef([]); // tempat pane Pine selagi dihitung ulang
  const muatRef = useRef(null);
  const [siapData, setSiapData] = useState(0);
  const atur = useChartSettings();
  const candleRef = useRef(null);
  const [nama, setNama] = useState("");
  const apiReplay = useRef(null);
  const replay = useReplay({ api: apiReplay, kode, tf });
  const [aktif, setAktif] = useState(() => {
    try {
      const s = localStorage.getItem("swIndikatorTV");
      if (s) return JSON.parse(s);
    } catch (e) {}
    return ["ema", "rsi", "macd"];
  });

  function toggle(id) {
    if (!aktif.includes(id)) {
      try {
        const s = JSON.parse(localStorage.getItem("swSembunyiTV")) || [];
        localStorage.setItem("swSembunyiTV", JSON.stringify(s.filter(x => x !== id)));
      } catch (e) {}
    }
    setAktif(prev => {
      const baru = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try { localStorage.setItem("swIndikatorTV", JSON.stringify(baru)); } catch (e) {}
      return baru;
    });
  }

  useEffect(() => {
    let chart = null, mati = false, jam = null, lepasResize = null, gambar = null;
    const el = kotak.current;
    const tinggi = () => window.innerWidth > window.innerHeight ? Math.max(280, window.innerHeight - 130) : Math.max(440, window.innerHeight - 230);
    el.style.height = tinggi() + "px";
    // ganti ticker: keluar replay dulu. Ganti interval/tipe: cursor dipertahankan.
    if (replay.posisiRef.current && replay.posisiRef.current.kode !== kode) { replay.lepas(); pineBasiRef.current++; pineGambarRef.current = null; }
    (async () => {
      try {
        const r = await fetch("/api/chart?ticker=" + kode);
        const j = await r.json();
        if (j.error) throw new Error(j.error);
        if (!mati) setNama(j.name || j.longName || j.shortName || j.nama || "");
        const barsMentah = (j.candles || [])
          .filter(c => c && c.o != null && c.h != null && c.l != null && c.c != null)
          .map(c => ({
            time: Math.floor(c.t > 1e12 ? c.t / 1000 : c.t),
            open: c.o, high: c.h, low: c.l, close: c.c,
            volume: c.v || 0,
          }))
          .sort((a, b) => a.time - b.time)
          .filter((c, i, a) => i === 0 || c.time !== a[i - 1].time);
        if (!barsMentah.length) throw new Error("candle kosong");
        const bentuk = harian => tipe === "heikin" ? heikin(gabung(harian, tf)) : gabung(harian, tf).map(b => ({ ...b }));
        const cursorAwal = replay.posisiRef.current?.kode === kode ? replay.posisiRef.current.cursor : null;
        const bars = bentuk(potong(barsMentah, cursorAwal)); // array ini diubah isinya saat replay
        const LW = await import("lightweight-charts");
        const { loadIndicator } = await import("lightweight-charts-indicators/loader");
        const { IndicatorRenderer } = await import("lightweight-charts-indicators/render");
        const { DrawingManager } = await import("lightweight-charts-drawing");
        if (mati) return;
        chart = LW.createChart(el, {
          width: el.clientWidth, height: tinggi(), rightPriceScale: { minimumWidth: 44 },
        layout: { background: { color: terangRef.current ? "#ffffff" : "#131722" }, textColor: terangRef.current ? "#475569" : "#d1d4dc", fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif', fontSize: 12, fontFamily: getComputedStyle(document.body).fontFamily },
        grid: { vertLines: { color: terangRef.current ? "#e0e3eb" : "#1e222d" }, horzLines: { color: terangRef.current ? "#e0e3eb" : "#1e222d" } },
          timeScale: { timeVisible: false }, handleScale: { axisPressedMouseMove: { price: true, time: true }, pinch: true }, handleScroll: { vertTouchDrag: true, horzTouchDrag: true, pressedMouseMove: true },
        });
        chartRef.current = chart;
        let lebar = el.clientWidth;
        const saatResize = () => {
          if (el.clientWidth === lebar) return;
          lebar = el.clientWidth;
          el.style.height = tinggi() + "px";
          chart.applyOptions({ width: lebar, height: tinggi() });
        };
        window.addEventListener("resize", saatResize);
        lepasResize = () => window.removeEventListener("resize", saatResize);
        const pf = { type: "price", precision: 0, minMove: 1 };
        let candle;
        if (tipe === "bars") { candle = chart.addSeries(LW.BarSeries, { upColor: "#26a69a", downColor: "#ef5350", priceFormat: pf }); candle.setData(bars); }
        else if (tipe === "line" || tipe === "markers" || tipe === "step") { candle = chart.addSeries(LW.LineSeries, { color: "#2962ff", lineWidth: 2, lineType: tipe === "step" ? 1 : 0, pointMarkersVisible: tipe === "markers", priceFormat: pf }); candle.setData(bars.map(b => ({ time: b.time, value: b.close }))); }
        else if (tipe === "area") { candle = chart.addSeries(LW.AreaSeries, { lineColor: "#2962ff", topColor: "rgba(41,98,255,.35)", bottomColor: "rgba(41,98,255,.02)", lineWidth: 2, priceFormat: pf }); candle.setData(bars.map(b => ({ time: b.time, value: b.close }))); }
        else if (tipe === "baseline") { candle = chart.addSeries(LW.BaselineSeries, { baseValue: { type: "price", price: bars[0] ? bars[0].close : 0 }, topLineColor: "#26a69a", topFillColor1: "rgba(38,166,154,.28)", topFillColor2: "rgba(38,166,154,.02)", bottomLineColor: "#ef5350", bottomFillColor1: "rgba(239,83,80,.02)", bottomFillColor2: "rgba(239,83,80,.28)", lineWidth: 2, priceFormat: pf }); candle.setData(bars.map(b => ({ time: b.time, value: b.close }))); }
        else if (tipe === "columns") { candle = chart.addSeries(LW.HistogramSeries, { priceFormat: pf }); candle.setData(bars.map(b => ({ time: b.time, value: b.close, color: b.close >= b.open ? "#26a69a" : "#ef5350" }))); }
        else { candle = chart.addSeries(LW.CandlestickSeries, { upColor: tipe === "hollow" ? "transparent" : "#26a69a", downColor: "#ef5350", borderVisible: tipe === "hollow", borderUpColor: "#26a69a", borderDownColor: "#ef5350", wickUpColor: "#26a69a", wickDownColor: "#ef5350", priceFormat: pf }); candle.setData(bars); }
        const vol = chart.addSeries(LW.HistogramSeries, {
          priceFormat: { type: "volume" },
          priceScaleId: "",
          lastValueVisible: false,
          priceLineVisible: false,
        });
        vol.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
        vol.setData(bars.map(b => ({
          time: b.time, value: b.volume,
          color: b.close >= b.open ? "rgba(38,166,154,.5)" : "rgba(239,83,80,.5)",
        })));

        chart.timeScale().applyOptions({ rightOffset: 3 });
        if (bars.length < 60) chart.timeScale().fitContent(); else chart.timeScale().setVisibleLogicalRange({ from: bars.length - 120, to: bars.length + 5 });
        dataRef.current = { chart, bars, candle, loadIndicator, IndicatorRenderer, LW, harian: barsMentah, salinan: bars.slice() };
        candleRef.current = candle;
        const ManagerGambar = managerReplay(DrawingManager, () => replay.posisiRef.current?.kode === kode && !dataRef.current?.penuh ? replay.posisiRef.current.cursor : null);
        gambar = pasangGambar(ManagerGambar, chart, candle, bars, kode, tf);
        setGambarG(gambar);
        const idxWaktu = new Map(bars.map((b, i) => [b.time, i]));
        let iLegend = bars.length - 1;
        const tampilOhlc = (i) => { const b = bars[i]; if (!b) return; iLegend = i; const prev = bars[i - 1]; setOhlc({ ...b, persen: prev ? (b.close / prev.close - 1) * 100 : 0 }); };
        tampilOhlc(bars.length - 1);
        // potong / kembalikan data di series yang sama (null = data penuh)
        dataRef.current.terapkan = (cursor) => {
          const baru = bentuk(potong(barsMentah, cursor));
          bars.length = 0;
          for (const b of baru) bars.push(b);
          const garis = tipe === "line" || tipe === "markers" || tipe === "step" || tipe === "area" || tipe === "baseline";
          if (tipe === "baseline") candle.applyOptions({ baseValue: { type: "price", price: bars[0] ? bars[0].close : 0 } });
          if (garis) candle.setData(bars.map(b => ({ time: b.time, value: b.close })));
          else if (tipe === "columns") candle.setData(bars.map(b => ({ time: b.time, value: b.close, color: b.close >= b.open ? "#26a69a" : "#ef5350" })));
          else candle.setData(bars);
          vol.setData(bars.map(b => ({ time: b.time, value: b.volume, color: b.close >= b.open ? "rgba(38,166,154,.5)" : "rgba(239,83,80,.5)" })));
          idxWaktu.clear();
          bars.forEach((b, i) => idxWaktu.set(b.time, i));
          dataRef.current.salinan = bars.slice();
          dataRef.current.penuh = cursor == null;
          tampilOhlc(bars.length - 1);
        };
        dataRef.current.penuh = cursorAwal == null;
        if (cursorAwal != null && (pineSeriesRef.current.length || pineGambarRef.current)) { pineBasiRef.current++; pineSeriesRef.current = []; pineGambarRef.current = null; setTimeout(() => pineUlangRef.current?.(), 0); }
        chart.subscribeCrosshairMove((p) => { if (p && p.time != null && idxWaktu.has(p.time)) tampilOhlc(idxWaktu.get(p.time)); else tampilOhlc(bars.length - 1); });
        setSiapData(n => n + 1);
        jam = setInterval(() => {
          if (chart.panes().some(p => !p.getHeight())) return; // pane baru belum di-layout
          let y = 0;
          const atas = [], tinggiPane = [], idPane = {}, idWarna = {};
          const idNilai = {};
          chart.panes().forEach(p => { atas.push(y); tinggiPane.push(p.getHeight()); y += p.getHeight() + 1; });
          for (const [id, p] of Object.entries(pasangRef.current)) {
            idPane[id] = p.pane; idWarna[id] = p.warna;
            idNilai[id] = p.series.flatMap(x => {
              try {
                const o = x.options();
                if (o.visible === false || (o.lineVisible === false && !o.pointMarkersVisible)) return [];
                const t = x.dataByIndex(iLegend, -1), v = t?.value ?? t?.close;
                return v == null ? [] : [{ teks: singkat(v), warna: t.color || o.color || o.lineColor || o.topLineColor }];
              } catch (e) { return []; }
            });
          }
          const baru = { atas, tinggi: tinggiPane, idPane, idWarna, idNilai };
          setPosisi(lama => JSON.stringify(lama) === JSON.stringify(baru) ? lama : baru);
        }, 250);
      } catch (e) {
        if (!mati) setStatus("gagal: " + e.message);
      }
    })();
    return () => { mati = true; clearInterval(jam); if (chart) { try { simpanPorsi(chart); } catch (e) {} } pineKosongRef.current = []; if (lepasResize) lepasResize(); if (gambar) gambar.hapus(); setGambarG(null); dataRef.current = null; pasangRef.current = {}; if (chart) chart.remove(); chartRef.current = null; };
  }, [kode, tf, tipe]);

  // pasang indikator di chart yang sama: tanpa ambil data lagi dan tanpa buat ulang chart
  useEffect(() => {
    const d = dataRef.current;
    if (!d) return;
    let usang = false;
    (async () => {
      const muat = await Promise.all(aktif.map(id => d.loadIndicator(id).catch(() => null)));
      if (usang || dataRef.current !== d) return;
      muatRef.current = { d, ids: aktif, muat };
      pasangIndikator();
    })();
    return () => { usang = true; };
  }, [siapData, aktif.join(","), versi, atur.s.indValues]);

  // Tinggi pane dikunci lewat stretch factor. setHeight() tidak dipakai karena ia menghitung dari
  // tinggi yang sudah di-layout, sedangkan pane yang baru dibuat masih 0 px.
  function kunciPane(chart) {
    const milik = {};
    Object.entries(pasangRef.current).forEach(([id, p]) => { if (p.pane) milik[p.pane] = id; });
    let n = 0;
    return chart.panes().map((p, i) => i ? milik[i] || "pine" + n++ : "harga");
  }
  function simpanPorsi(chart) {
    const panes = chart.panes();
    if (panes.length < 2 || !panes[0].getStretchFactor) return;
    const total = panes.reduce((a, p) => a + p.getStretchFactor(), 0);
    kunciPane(chart).forEach((k, i) => { if (i) porsiRef.current[k] = panes[i].getStretchFactor() / total; });
  }
  function aturPorsi(chart) {
    const panes = chart.panes();
    if (!panes[0]?.setStretchFactor) return;
    const tinggi = Math.max(200, (kotak.current?.clientHeight || 440) - 28);
    const kunci = kunciPane(chart).slice(1);
    const bawaan = Math.min(90 / tinggi, 0.6 / Math.max(1, kunci.length));
    let porsi = kunci.map(k => porsiRef.current[k] || bawaan);
    const jumlah = porsi.reduce((a, b) => a + b, 0);
    if (jumlah > 0.7) porsi = porsi.map(x => x * 0.7 / jumlah); // pane harga minimal 30%
    porsi.forEach((x, i) => panes[i + 1].setStretchFactor(x * tinggi));
    panes[0].setStretchFactor((1 - Math.min(jumlah, 0.7)) * tinggi);
  }
  function buangPaneKosong(chart) {
    const dipakai = new Set(Object.values(pasangRef.current).map(p => p.pane));
    for (let i = chart.panes().length - 1; i > 0; i--) if (!dipakai.has(i) && !chart.panes()[i].getSeries().length) { try { chart.removePane(i); } catch (e) {} }
  }

  function pasangIndikator() {
      const d = dataRef.current;
      if (!d || muatRef.current?.d !== d) return;
      const { ids, muat } = muatRef.current;
      const { chart, bars, IndicatorRenderer } = d;
      const baca = (k, kosong) => { try { return JSON.parse(localStorage.getItem(k)) || kosong; } catch (e) { return kosong; } };
      const rentang = chart.timeScale().getVisibleLogicalRange();
      simpanPorsi(chart);
      Object.values(pasangRef.current).forEach(({ renderer, series, objek }) => {
        if (objek) objek.sembunyi = true; // primitive lama yang tertinggal jadi mati
        try { renderer?.clear?.(); } catch (e) {}
        series.forEach(s => { try { chart.removeSeries(s); } catch (e) {} });
      });
      pasangRef.current = {};
      buangPaneKosong(chart);
      const data = bars.map(b => ({ ...b })); // salinan baru: jangan sampai library memakai cache array lama
      const tersembunyi = baca("swSembunyiTV", []), setelan = baca("swSetelanTV", {}), pilihan = baca("swWarnaTV", {});
      const masalah = [];
      let pane = 1;
      ids.forEach((id, n) => {
        const entry = muat[n];
        if (!entry) { masalah.push(id + " kosong"); return; }
        const sebelum = new Set(chart.panes().flatMap(p => p.getSeries()));
        let renderer = null, di = 0, warna = [], overlay = false;
        try {
          const result = entry.calculate(data, (setelan[id] || {}));
          overlay = !!(result && result.metadata && result.metadata.overlay);
          renderer = new IndicatorRenderer(chart, { paneIndex: overlay ? 0 : pane, preserveEmptyPane: !overlay && tersembunyi.includes(id) });
          renderer.render({ ...entry, overlay }, result, data, overlay ? { autoscale: false } : undefined);
        } catch (e) { masalah.push(id + " GAGAL: " + e.message); }
        const series = [];
        chart.panes().forEach((p, i) => p.getSeries().forEach(s => { if (!sebelum.has(s)) { series.push(s); di = i; } }));
        try {
          if (series[0]) series[0].applyOptions({ lastValueVisible: true, priceLineVisible: false });
          warna = warnai(series, pilihan[id] || {}, id);
          if (!atur.s.indValues) series.forEach(x => x.applyOptions({ lastValueVisible: false }));
        } catch (e) { masalah.push(id + ": " + e.message); }
        // indikator gagal di data pendek: pane-nya tetap disediakan supaya yang lain tidak melar
        if (!overlay && !di && porsiRef.current[id] && chart.addPane) { chart.addPane(true); di = chart.panes().length - 1; }
        if (di) pane = di + 1;
        const objek = daftarObjek(renderer, series, overlay);
        // apa pun milik indikator di pane harga tidak ikut menentukan skala harga
        objek.series.forEach(({ s }) => { try { if (overlay || s.getPane().paneIndex() === 0) s.applyOptions({ autoscaleInfoProvider: () => null }); } catch (e) {} });
        if (tersembunyi.includes(id)) tampilkanObjek(objek, false);
        pasangRef.current[id] = { renderer, series, objek, pane: di, warna };
      });
      aturPorsi(chart);
      if (rentang) chart.timeScale().setVisibleLogicalRange(rentang);
      setStatus(masalah.join(", "));
  }

  // dipakai ReplayTV: potong data, hitung ulang semua indikator, atur posisi layar
  apiReplay.current = {
    data: () => dataRef.current,
    kotak: () => kotak.current?.getBoundingClientRect(),
    tampilkan: (cursor, { fokus, rentang, tetap } = {}) => {
      const d = dataRef.current;
      if (!d?.terapkan) return;
      const ts = d.chart.timeScale();
      const lama = ts.getVisibleLogicalRange();
      const nLama = d.bars.length, akhirLama = d.bars[nLama - 1]?.time;
      const adaPine = pineSeriesRef.current.length || pineGambarRef.current || pineSibukRef.current;
      const panePine = pineKosongRef.current.length + d.chart.panes().filter((p, i) => i && p.getSeries().some(s => pineSeriesRef.current.includes(s))).length;
      d.terapkan(cursor);
      if (fokus) d.chart.priceScale("right").applyOptions({ autoScale: true });
      const mundur = cursor == null || fokus || d.bars[d.bars.length - 1]?.time < akhirLama;
      if (adaPine) {
        const punyaPane = pineSeriesRef.current.some(x => { try { return x.getPane().paneIndex() > 0; } catch (e) { return false; } });
        if (mundur) pineBasiRef.current++;
        if (mundur || punyaPane) bersihkanPine();
      }
      const bersih = panePine && !pineSeriesRef.current.length;
      pasangIndikator();
      if (bersih && d.chart.addPane) {
        pineKosongRef.current = Array.from({ length: panePine }, () => d.chart.addPane(true));
        aturPorsi(d.chart);
      }
      const n = d.bars.length;
      if (rentang) ts.setVisibleLogicalRange(rentang);
      else if (tetap && lama) ts.setVisibleLogicalRange(lama);
      else if (lama) {
        const lebar = lama.to - lama.from;
        if (fokus || cursor == null) ts.setVisibleLogicalRange({ from: n + 4 - lebar, to: n + 4 });
        else if (lama.to >= nLama - 1.5) ts.setVisibleLogicalRange({ from: lama.from + n - nLama, to: lama.to + n - nLama });
        else ts.setVisibleLogicalRange(lama);
      }
      if (adaPine) pineUlangRef.current();
    },
  };

  function sembunyikan(id, ya) {
    const t = pasangRef.current[id];
    if (!t || !t.objek) { setVersi(v => v + 1); return; }
    tampilkanObjek(t.objek, !ya);
  }

  const kunciData = siapData + "|" + (replay.aktif && !replay.memilih ? replay.cursor : "penuh");
  const cariInd = cari.trim().toLowerCase();
  const tampilSemua = semua.filter(id => cariInd ? (id + " " + namaIndikator(id)).toLowerCase().includes(cariInd) : grupInd === "Semua" ? true : grupInd === "Favorit" ? indFav.includes(id) : grupIndikator(id) === grupInd);

  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", gap: 2, alignItems: "center", padding: "4px 2px", overflowX: "auto", whiteSpace: "nowrap", background: terang ? "#ffffff" : "#131722", borderRadius: "8px 8px 0 0", margin: "0 -10px" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 2, paddingLeft: 6 }}>
          <span style={{ color: "#787b86", fontSize: 14 }}>{"\u2315"}</span>
          <input value={ketik} onChange={e => setKetik(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            onKeyDown={e => { if (e.key === "Enter") { setStatus(""); setKode(ketik || kode); e.target.blur(); } }}
            onBlur={() => { if (ketik && ketik !== kode) { setStatus(""); setKode(ketik); } else setKetik(kode); }}
            style={{ width: 58, background: "transparent", border: 0, outline: "none", color: terang ? "#131722" : "#d1d4dc", fontWeight: 700, fontSize: 14, padding: "6px 2px", textTransform: "uppercase" }} />
        </span>
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        {(() => { const tampilTf = ["D", "W", "M", "3M", "6M", "12M"].filter(t => tfFav.includes(t) || t === tf); return (<>
          {tampilTf.map(t => (
            <button key={t} onClick={() => { if (tampilTf.length === 1) setMenuTf(!menuTf); else { setStatus(""); setTf(t); } }} style={{ flexShrink: 0, background: tf === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: tf === t ? (terang ? "#131722" : "#fff") : "#787b86", border: 0, borderRadius: 6, padding: "6px 7px", fontSize: 13, cursor: "pointer" }}>{t}</button>
          ))}
          {true && (
            <button aria-label="Semua timeframe" onClick={() => { setMenuTf(!menuTf); setMenuTipe(false); }} style={{ flexShrink: 0, background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 4px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{ transform: menuTf ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s ease" }}><polyline points="2,4 6,8 10,4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </>); })()}
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        {(() => { const tampilTipe = TIPE.filter(([t]) => tipeFav.includes(t) || t === tipe); return (<>
          {tampilTipe.map(([t, label]) => (
            <button key={t} title={label} aria-label={label} onClick={() => { if (tampilTipe.length === 1) { setMenuTipe(!menuTipe); setMenuTf(false); } else pilihTipe(t); }} style={{ flexShrink: 0, background: tipe === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: tipe === t ? "#26a69a" : "#787b86", border: 0, borderRadius: 6, padding: "6px 6px", cursor: "pointer", display: "flex", alignItems: "center" }}><IkonTipe t={t} /></button>
          ))}
          {true && (
            <button aria-label="Semua tipe chart" onClick={() => { setMenuTipe(!menuTipe); setMenuTf(false); }} style={{ flexShrink: 0, background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 4px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{ transform: menuTipe ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s ease" }}><polyline points="2,4 6,8 10,4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </>); })()}
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        <button
          onClick={() => { setBuka(!buka); if (!buka) muatDaftar(); }}
          style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 8px", fontSize: 13, cursor: "pointer" }}
        >
          <span style={{ fontSize: 16, fontWeight: 700, backgroundImage: "linear-gradient(90deg,#a855f7,#2962ff)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{"\u0192\u2093"}</span> <span style={{ backgroundImage: "linear-gradient(90deg,#7b61ff,#2962ff)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{aktif.length}</span>
        </button>
        <button onClick={() => setPineBuka(true)} style={{ flexShrink: 0, background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 8px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}><svg width="22" height="22" viewBox="0 0 26 26" fill="none" style={{ display: "block" }}><defs><linearGradient id="pineGrad" x1="0" y1="0" x2="26" y2="26"><stop offset="0" stopColor="#a855f7" /><stop offset="1" stopColor="#2962ff" /></linearGradient></defs><path d="M13 3.5 L17.5 9 H15 L18.5 13.5 H16 L19.5 18 H14.5 V21.5 H11.5 V18 H6.5 L10 13.5 H7.5 L11 9 H8.5 Z" stroke="url(#pineGrad)" strokeWidth="1.7" strokeLinejoin="round" /><path d="M4.5 20 L10.5 14 L13.5 16.5 L20.5 9.5 M17 9.5 H20.5 V13" stroke="#4f6df5" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 4 V7 M2.5 5.5 H5.5" stroke="#2f80ed" strokeWidth="1.8" strokeLinecap="round" /><path d="M22 2.5 V5.5 M20.5 4 H23.5" stroke="#a855f7" strokeWidth="1.8" strokeLinecap="round" /><path d="M22 20.5 V23.5 M20.5 22 H23.5" stroke="#f23645" strokeWidth="1.8" strokeLinecap="round" /></svg></button>
        <button aria-label="Bar Replay" title="Bar Replay" onClick={() => replay.setMenu(true)} style={{ background: "transparent", color: replay.aktif ? "#5b8cff" : terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 8px", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center" }}><svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" style={{ display: "block" }}><path d={IKON.replay} /></svg></button>
        <button aria-label="Gambar" onClick={() => setSheetGambar(true)} style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 8px", cursor: "pointer", flexShrink: 0 }}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" style={{ display: "block" }}><path d="M3 17l1-4L14 3l3 3L7 16zM12 5l3 3" /></svg></button>
        <ChartSettingsButton onClick={atur.open} style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 8px", cursor: "pointer", display: "flex", alignItems: "center", flexShrink: 0 }} />
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        <button aria-label="Mode gelap terang" onClick={gantiTema} style={{ flexShrink: 0, background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 10px", fontSize: 15, cursor: "pointer" }}>{terang ? "\u263e" : "\u2600"}</button>
      </div>
      {(menuTf || menuTipe) && <div onClick={() => { setMenuTf(false); setMenuTipe(false); }} style={{ position: "fixed", inset: 0, zIndex: 59 }} />}
        {menuTf && (
        <div style={{ position: "absolute", top: 40, left: 70, zIndex: 60, width: 230, maxWidth: "82vw", borderRadius: 8, padding: "6px 0", background: terang ? "#ffffff" : "#1e222d", color: terang ? "#131722" : "#d1d4dc", boxShadow: "0 8px 28px rgba(0,0,0,.45)", border: `1px solid ${terang ? "#e0e3eb" : "#2a2e39"}` }}>
          <div style={{ fontSize: 11, letterSpacing: 1, color: "#787b86", padding: "6px 14px" }}>HARIAN</div>
          {[["D", "1 hari"], ["W", "1 minggu"], ["M", "1 bulan"], ["3M", "3 bulan"], ["6M", "6 bulan"], ["12M", "12 bulan"]].map(([t, label]) => (
            <div key={t} onClick={() => { setStatus(""); setTf(t); setMenuTf(false); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 8px 9px 14px", cursor: "pointer", fontSize: 14, background: tf === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent" }}>
              <span>{label}</span>
              <button aria-label={"Favorit " + t} onClick={e => { e.stopPropagation(); bintangTf(t); }} style={{ background: "transparent", border: 0, padding: "2px 8px", fontSize: 16, cursor: "pointer", color: tfFav.includes(t) ? "#f5a623" : "#787b86" }}>{tfFav.includes(t) ? "\u2605" : "\u2606"}</button>
            </div>
          ))}
        </div>
      )}
      {menuTipe && (
        <div style={{ position: "absolute", top: 40, left: 120, zIndex: 60, width: 250, maxWidth: "86vw", maxHeight: "70vh", overflowY: "auto", borderRadius: 8, padding: "6px 0", background: terang ? "#ffffff" : "#1e222d", color: terang ? "#131722" : "#d1d4dc", boxShadow: "0 8px 28px rgba(0,0,0,.45)", border: `1px solid ${terang ? "#e0e3eb" : "#2a2e39"}` }}>
          {TIPE.map(([t, label]) => (
            <div key={t} onClick={() => { pilihTipe(t); setMenuTipe(false); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 8px 9px 14px", cursor: "pointer", fontSize: 14, background: tipe === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ color: "#787b86" }}><IkonTipe t={t} /></span>{label}</span>
              <button aria-label={"Favorit " + label} onClick={e => { e.stopPropagation(); bintangTipe(t); }} style={{ background: "transparent", border: 0, padding: "2px 8px", fontSize: 16, cursor: "pointer", color: tipeFav.includes(t) ? "#f5a623" : "#787b86" }}>{tipeFav.includes(t) ? "\u2605" : "\u2606"}</button>
            </div>
          ))}
        </div>
      )}

      {status && <div style={{ fontSize: 12, color: "#f85149", padding: "4px 2px", maxHeight: 32, overflow: "hidden" }}>{/lower than the chart timeframe/.test(status) ? "Ada indikator setingan Time Frame D, gak bisa di timeframe ini. Balik ke D atau ubah setingannya." : status}</div>}
      {buka && (
        <><style>{".sw-panel *{animation:none!important;transition:none!important;text-shadow:none!important}.sw-panel.terang{color:#111827!important}.sw-panel.terang input::placeholder{color:#4b5563;opacity:1}"}</style>
        <div style={{ position: "fixed", top: 110, left: 0, right: 0, bottom: 0, zIndex: 80, background: "rgba(0,0,0,.55)", display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={() => setBuka(false)}>
          <div className={"sw-panel" + (terang ? " terang" : "")} onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 560, height: "calc(100dvh - 118px)", display: "flex", flexDirection: "column", background: terang ? "#ffffff" : "#1e222d", color: terang ? "#131722" : "#d1d4dc", borderRadius: "14px 14px 0 0", padding: "14px 14px 8px", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 10 }}>
              <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 20, fontWeight: 700 }}>Indicators</span>
                {totalInd ? <span style={{ fontSize: 12, fontWeight: 400, opacity: .65 }}>{totalInd.toLocaleString("id-ID")} indikator</span> : null}
              </span>
              <button aria-label="Tutup" onClick={() => setBuka(false)} style={{ background: "transparent", border: 0, fontSize: 20, cursor: "pointer", color: terang ? "#131722" : "#d1d4dc", width: 44, height: 44 }}>{"\u00d7"}</button>
            </div>
            <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari indikator..."
              style={{ width: "100%", boxSizing: "border-box", background: terang ? "#f0f3fa" : "#2a2e39", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 8, padding: "10px 12px", fontSize: 15, outline: "none" }} />
            <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "12px 0 8px", whiteSpace: "nowrap" }}>
              {GRUP_INDIKATOR.map(g => (
                <button key={g} onClick={() => setGrupInd(g)} style={{ background: grupInd === g && !cariInd ? (terang ? "#131722" : "#d1d4dc") : "transparent", color: grupInd === g && !cariInd ? (terang ? "#ffffff" : "#131722") : (terang ? "#131722" : "#d1d4dc"), border: `1px solid ${terang ? "#d6dcde" : "#434651"}`, borderRadius: 999, minHeight: 44, padding: "0 14px", fontSize: 14, cursor: "pointer", flexShrink: 0 }}>{g === "Favorit" ? "\u2605 Favorit" : g}</button>
              ))}
            </div>
            <div key={grupInd + "|" + cariInd} style={{ flex: 1, overflowY: "auto", overscrollBehavior: "contain" }}>
              {[...new Set(tampilSemua)].slice(0, 300).map(id => (
                <div key={id} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44, padding: "0 4px" }}>
                  <button aria-label={"Favorit " + namaIndikator(id)} onClick={() => bintangInd(id)} style={{ background: "transparent", border: 0, width: 44, height: 44, padding: 0, fontSize: 17, cursor: "pointer", color: indFav.includes(id) ? "#f5a623" : "#787b86", flexShrink: 0 }}>{indFav.includes(id) ? "\u2605" : "\u2606"}</button>
                  <span onClick={() => toggle(id)} style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", cursor: "pointer", fontSize: 15, color: aktif.includes(id) ? "#2962ff" : "inherit", fontWeight: aktif.includes(id) ? 700 : 400 }}>{namaIndikator(id)}</span>
                  {aktif.includes(id) && <span style={{ color: "#2962ff", fontSize: 15, flexShrink: 0 }}>{"\u2713"}</span>}
                </div>
              ))}
              {tampilSemua.length > 300 && <div style={{ color: terang ? "#4b5563" : "#9598a1", padding: "8px 4px" }}>+{tampilSemua.length - 300} lagi, ketik buat nyaring</div>}
              {!tampilSemua.length && <div style={{ color: terang ? "#4b5563" : "#9598a1", padding: "8px 4px" }}>{grupInd === "Favorit" && !cariInd ? "belum ada favorit, bintangin dari kelompok lain" : "nggak ketemu"}</div>}
            </div>
          </div>
        </div></>
      )}
      {pineBuka && (
        <div style={{ position: "fixed", top: 110, left: 0, right: 0, bottom: 0, zIndex: 90, background: "rgba(0,0,0,.55)", display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={() => setPineBuka(false)}>
          <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 640, height: "calc(100dvh - 118px)", display: "flex", flexDirection: "column", background: terang ? "#ffffff" : "#1e222d", color: terang ? "#131722" : "#d1d4dc", borderRadius: "14px 14px 0 0", padding: "14px 14px 10px", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 10 }}>
              <span style={{ fontSize: 20, fontWeight: 700 }}>Pine Script v13</span>
              <button aria-label="Tutup" onClick={() => setPineBuka(false)} style={{ background: "transparent", border: 0, fontSize: 20, cursor: "pointer", color: "inherit", padding: "2px 6px" }}>{"\u00d7"}</button>
            </div>
            <div style={{ display: "flex", gap: 6, paddingBottom: 10, alignItems: "center" }}>
              {pineSlots.map((x, i) => <button key={i} onClick={() => { setPineSlot(i); setPineStatus(""); }} style={{ flex: 1, padding: "8px 0", borderRadius: 8, border: "1px solid #787b86", cursor: "pointer", fontSize: 14, fontWeight: 700, background: pineSlot === i ? "#2962ff" : "transparent", color: pineSlot === i ? "#fff" : "inherit", opacity: x.aktif === false ? .45 : 1 }}>{i + 1}{x.kode.trim() ? " \u25cf" : ""}</button>)}
              <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, paddingLeft: 4 }}><input type="checkbox" checked={pineSlots[pineSlot]?.aktif !== false} onChange={e => simpanSlot(pineSlot, { aktif: e.target.checked })} style={{ width: 20, height: 20 }} />Aktif</label>
            </div>
            <div style={{ display: "flex", gap: 8, paddingBottom: 10 }}>
              {[["kode","Kode"],["input","Input"],["corak","Corak"],["vis","Visibilitas"]].map(([t, label]) => <button key={t} onClick={() => setPineTab(t)} style={{ flex: 1, padding: "9px 2px", borderRadius: 8, border: "1px solid #787b86", cursor: "pointer", fontSize: 13, fontWeight: 700, background: pineTab === t ? "#2962ff" : "transparent", color: pineTab === t ? "#fff" : "inherit" }}>{label}</button>)}
            </div>
            {pineTab === "corak" ? (
              <div style={{ flex: 1, overflowY: "auto", paddingRight: 2 }}>
                {daftarOutput(pineKode).length === 0 && <div style={{ color: "#787b86", fontSize: 14, padding: 8 }}>Gak ada output plot/bgcolor yang kebaca dari kode slot ini.</div>}
                {daftarOutput(pineKode).map(judul => (
                  <label key={judul} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 2px", fontSize: 14 }}>
                    <input type="checkbox" checked={!(pineSlots[pineSlot]?.sembunyi || {})[judul]} onChange={e => simpanSlot(pineSlot, { sembunyi: { ...(pineSlots[pineSlot]?.sembunyi || {}), [judul]: !e.target.checked } })} style={{ width: 22, height: 22 }} />
                    {judul}
                  </label>
                ))}
                <div style={{ color: "#787b86", fontSize: 12, padding: "10px 2px" }}>Yang di-uncheck gak digambar pas Jalankan semua. Garis/kotak/label dari SMC gak masuk daftar ini, itu diatur dari tab Input.</div>
              </div>
            ) : pineTab === "vis" ? (
              <div style={{ flex: 1, overflowY: "auto", paddingRight: 2 }}>
                {["Menit", "Jam", "Hari", "Minggu", "Bulan"].map(g => (
                  <label key={g} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 2px", fontSize: 14 }}>
                    <input type="checkbox" checked={(pineSlots[pineSlot]?.vis || {})[g] !== false} onChange={e => simpanSlot(pineSlot, { vis: { ...(pineSlots[pineSlot]?.vis || {}), [g]: e.target.checked } })} style={{ width: 22, height: 22 }} />
                    {g}
                  </label>
                ))}
                <div style={{ color: "#787b86", fontSize: 12, padding: "10px 2px" }}>Slot ini cuma jalan di timeframe yang dicentang.</div>
              </div>
            ) : pineTab === "input" ? (
              <div style={{ flex: 1, overflowY: "auto", paddingRight: 2 }}>
                {daftarInput(pineKode).length === 0 && <div style={{ color: "#787b86", fontSize: 14, padding: 8 }}>Script ini gak punya input, atau kodenya masih kosong.</div>}
                {daftarInput(pineKode).map((it, idx, arr) => {
                  const nilai = it.judul in pineInput ? pineInput[it.judul] : it.def;
                  const gaya = { background: terang ? "#f0f3fa" : "#131722", color: "inherit", border: "1px solid #787b86", borderRadius: 8, padding: "8px 10px", fontSize: 14, maxWidth: "46%" };
                  return (<div key={idx}>
                    {it.grup && it.grup !== (arr[idx-1] || {}).grup && <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: .5, color: "#787b86", padding: "14px 2px 4px", textTransform: "uppercase" }}>{it.grup}</div>}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "7px 2px" }}>
                      <span style={{ fontSize: 14 }}>{it.judul}</span>
                      {it.tipe === "bool" ? <input type="checkbox" checked={!!nilai} onChange={e => ubahInput(it.judul, e.target.checked)} style={{ width: 22, height: 22 }} />
                      : it.opsi ? <select value={nilai} onChange={e => ubahInput(it.judul, e.target.value)} style={gaya}>{it.opsi.map(o => <option key={o} value={o}>{o}</option>)}</select>
                      : it.tipe === "color" ? <input type="color" value={/^#[0-9a-f]{6}$/i.test(nilai) ? nilai : "#2962ff"} onChange={e => ubahInput(it.judul, e.target.value)} style={{ width: 52, height: 34, border: 0, background: "transparent" }} />
                      : (it.tipe === "int" || it.tipe === "float") ? <input type="number" step={it.tipe === "int" ? 1 : "any"} value={nilai} onChange={e => ubahInput(it.judul, it.tipe === "int" ? parseInt(e.target.value) || 0 : parseFloat(e.target.value) || 0)} style={{ ...gaya, width: 110 }} />
                      : <input type="text" value={nilai} onChange={e => ubahInput(it.judul, e.target.value)} style={{ ...gaya, width: 150 }} />}
                    </div>
                  </div>);
                })}
                <button onClick={() => setPineInput({})} style={{ marginTop: 14, background: "transparent", color: "#f23645", border: "1px solid #f23645", borderRadius: 8, padding: "10px 14px", fontSize: 14, cursor: "pointer" }}>Reset ke bawaan</button>
              </div>
            ) : (
            <textarea value={pineKode} onDoubleClick={e => e.target.select()} onChange={e => setPineKode(e.target.value)} placeholder={"//@version=6\nindicator(\"EMA Cross\", overlay=true)\nplot(ta.ema(close, 9), \"Fast\", color.blue)\nplot(ta.ema(close, 21), \"Slow\", color.red)"} spellCheck={false}
              style={{ flex: 1, width: "100%", boxSizing: "border-box", resize: "none", background: terang ? "#f0f3fa" : "#131722", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 8, padding: 12, fontSize: 13, fontFamily: "monospace", outline: "none" }} />)}
            {pineStatus && <div style={{ fontSize: 13, padding: "8px 2px 0", color: pineStatus.startsWith("error") ? "#f23645" : "#787b86" }}>{pineStatus}</div>}
            <div style={{ display: "flex", gap: 8, paddingTop: 10 }}>
              <button onClick={() => jalankanPine()} style={{ flex: 1, background: "#2962ff", color: "#fff", border: 0, borderRadius: 8, padding: "12px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Jalankan semua</button>
              <button onClick={() => { simpanSlot(pineSlot, { kode: "", input: {} }); setPineStatus(""); }} style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: "1px solid #787b86", borderRadius: 8, padding: "12px 14px", fontSize: 15, cursor: "pointer" }}>Kosongkan</button>
              <button onClick={hapusPine} style={{ background: "transparent", color: "#f23645", border: "1px solid #f23645", borderRadius: 8, padding: "12px 14px", fontSize: 15, cursor: "pointer" }}>Hapus plot</button>
            </div>
          </div>
        </div>
      )}
      <ChartSettingsModal c={atur} terang={terang} />
      {ohlc && <div style={{ fontSize: 12, padding: "4px 12px", margin: "0 -10px", background: terang ? "#ffffff" : "#131722", color: terang ? "#131722" : "#d1d4dc" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          {atur.s.logo && <span style={{ width: 18, height: 18, borderRadius: 9, background: "#2962ff", color: "#fff", fontSize: 9, fontWeight: 700, display: "grid", placeItems: "center", flexShrink: 0, position: "relative", overflow: "hidden" }}>{kode.slice(0, 2)}<img src={"https://assets.stockbit.com/logos/companies/" + kode + ".png"} alt="" onError={e => { e.currentTarget.style.display = "none"; }} style={{ position: "absolute", inset: 0, width: 18, height: 18, borderRadius: 9, background: "#fff", objectFit: "contain" }} /></span>}
          <b>{kode}</b>
          {atur.s.company && <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{nama}</span>}
        </div>
        <div style={{ color: ohlc.persen >= 0 ? "#089981" : "#f23645" }}>
          {atur.s.ohlc && <>O{fmt(ohlc.open)} H{fmt(ohlc.high)} L{fmt(ohlc.low)} C{fmt(ohlc.close)} </>}
          {atur.s.volume && <>Vol {singkat(ohlc.volume)} </>}
          {atur.s.ret && <>{ohlc.persen >= 0 ? "+" : ""}{ohlc.persen.toFixed(2).replace(".", ",")}%</>}
        </div>
      </div>}
      <div style={{ position: "relative", background: terang ? "#ffffff" : "#131722", borderRadius: 8, overflow: "hidden", margin: "0 -10px", display: "flex" }} >
        <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
        <div ref={kotak} style={{ width: "100%" }} />
        <DrawingTV g={gambarG} terang={terang} kode={kode} buka={sheetGambar} tutup={() => setSheetGambar(false)} />
        <PasangSetelan key={"setelan" + kunciData} chartRef={chartRef} candleRef={candleRef} candles={dataRef.current?.salinan} s={atur.s} terang={terang} hollow={tipe === "hollow"} />
        <ChartOverlay key={"lapis" + kunciData} chartRef={chartRef} candles={dataRef.current?.salinan} s={atur.s} terang={terang} symbol={kode} />
        <canvas ref={kanvasPineRef} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }} />
        <ReplayLapisan r={replay} api={apiReplay} kode={kode} terang={terang} siapData={siapData} />


        <SetelanTV favorit={indFav} onBintang={bintangInd} inputs={atur.s.inputs} values={atur.s.values} aktif={aktif} posisi={posisi} terang={terang} onSembunyi={sembunyikan} onUbah={() => setVersi(v => v + 1)} onHapus={toggle} terang={terang} pine={pineSlots} onPineMata={(i) => { const baru = pineSlots.map((x, j) => j === i ? { ...x, aktif: x.aktif === false } : x); simpanSlot(i, { aktif: baru[i].aktif }); jalankanPine(baru); }} onPineGir={(i) => { try { setPineSlot(i); } catch (e) {} setPineTab("input"); setPineBuka(true); }} onPineHapus={(i) => { if (confirm("Kosongkan slot Pine " + (i + 1) + "?")) { const baru = pineSlots.map((x, j) => j === i ? { ...x, kode: "", aktif: false } : x); simpanSlot(i, { kode: "", aktif: false }); jalankanPine(baru); } }} />
        </div>
      </div>
    </div>
  );
}
