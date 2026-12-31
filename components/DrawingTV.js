"use client";
// Pola crosshair (kursor gaya trackpad, langkah, snap), bottom sheet, dan toolbar pilihan diadaptasi dari
// Tradingwise (github.com/Nipzy12/Tradingwise), lisensi MIT. Mesin gambar: lightweight-charts-drawing.
import { useEffect, useRef, useState } from "react";
import { buildNewDrawing, defaultStyleFor, OVERLAY_SPECS } from "lightweight-charts-drawing";

const baca = (k, kosong) => { try { return JSON.parse(localStorage.getItem(k)) ?? kosong; } catch (e) { return kosong; } };
const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const STATISTIK = ["price-range", "bars-range", "time-span", "distance", "angle", "volume"];
// field statistik (nama ala TradingView); hanya dipakai kalau ada di gaya bawaan tool
const RINGKAS = { alwaysShowStats: false, showDistance: false, showPipsPriceRange: false, showDateRange: false, showDateTimeRange: false };
const ringkas = kind => { const d = defaultStyleFor(kind) || {}; return Object.fromEntries(Object.entries(RINGKAS).filter(([k]) => k in d)); };

// Terapkan setelan toolbar ke SEMUA bagian gaya: level (fib/gann), garis tren, dst.
function gayaPenuh(kind, gaya, patch) {
  const isiNilai = (lama, baru) => typeof lama === "number" ? { solid: 0, dotted: 1, dashed: 2 }[baru] ?? baru : baru;
  const jalan = (o, level) => {
    const h = { ...o };
    for (const [k, v] of Object.entries(o)) {
      if (Array.isArray(v)) h[k] = v.map(x => x && typeof x === "object" ? jalan(x, true) : x);
      else if (v && typeof v === "object") h[k] = jalan(v, false);
      else if ("width" in patch && typeof v === "number" && /width$/i.test(k) && !/^(box|min|max)/i.test(k)) h[k] = patch.width;
      else if ("lineStyle" in patch && /linestyle$/i.test(k)) h[k] = isiNilai(v, patch.lineStyle);
      else if ("color" in patch && /color$/i.test(k) && !/background|fill|label|stats/i.test(k)) h[k] = patch.color;
      else if ("backgroundColor" in patch && /(background|fill)color$/i.test(k) && !/label|stats|text/i.test(k)) h[k] = patch.backgroundColor;
    }
    // level sering tidak membawa field sendiri di gaya bawaan, jadi ditambahkan
    if (level) for (const k of ["width", "lineStyle", "color"]) if (k in patch && !(k in h)) h[k] = patch[k];
    return h;
  };
  return { ...jalan({ ...defaultStyleFor(kind), ...gaya }, false), ...patch };
}

export function pasangGambar(DrawingManager, chart, series, bars, kode, tf) {
  const kunci = "sw-draw-" + kode, draf = { on: false, id: null };
  // (1) gambar tidak boleh ikut menentukan skala harga: matikan autoscaleInfo milik primitive library
  const pasangAsli = series.attachPrimitive;
  series.attachPrimitive = prim => { prim.autoscaleInfo = () => null; return pasangAsli.call(series, prim); };
  let m;
  try {
    m = new DrawingManager(chart, series, {
      bars: () => bars, clampToPane: true, secondFingerPinch: true, touchHitTolerance: 22,
      // teks "distance" terpotong dibuang; statistik hanya saat menggambar / ada yang dipilih
      formatLabel: l => l.id === "distance" || (STATISTIK.includes(l.id) && !draf.on && !m?.selection?.().length) ? "" : undefined,
    });
  } finally { series.attachPrimitive = pasangAsli; }
  try { const s = localStorage.getItem(kunci); if (s) m.importJSON(s); } catch (e) {}
  // gambar lama: kotak info tidak lagi selalu tampil
  m.drawings?.().forEach(x => { const r = ringkas(x.kind); if (Object.keys(r).some(k => x.style?.[k] !== r[k])) m.update({ ...x, style: { ...x.style, ...r } }); });
  m.setInterval(/^\d/.test(tf) ? tf : "1" + tf);
  // selama pratinjau (draf) belum jadi, jangan disimpan
  const simpan = () => { if (!draf.on) try { localStorage.setItem(kunci, m.exportJSON()); } catch (e) {} };
  const lepas = [m.on("change", simpan), m.on("gestureEnd", simpan)];
  return { m, chart, series, bars, draf, intraday: /^\d+[mhH]$/.test(tf), hapus: () => { lepas.forEach(f => f()); m.destroy(); } };
}

const TAB = ["Favorit", "Peralatan", "Peralatan Tren", "Gann dan Fibonacci"];
const GARIS = "M4 16L16 4", KOTAK = "M3 5h14v10H3z", FIB = "M2 4h16M2 8h16M2 12h16M2 16h16", BULAT = "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12z";
const ALAT = [
  ["cursor", "Cursor", "M5 3l11 8-5 1 3 6-2.5 1-3-6-3.5 3.5z", 1], ["rectangle", "Rectangle", KOTAK, 1], ["text", "Text", "M4 5V4h12v1M10 4v12M8 16h4", 1],
  ["circle", "Circle", BULAT, 1], ["ellipse", "Ellipse", BULAT, 1], ["triangle", "Triangle", "M10 3l7 13H3z", 1], ["price-range", "Price Range", "M10 3v14M7 6l3-3 3 3M7 14l3 3 3-3", 1], ["date-range", "Date Range", "M3 10h14M6 7l-3 3 3 3M14 7l3 3-3 3", 1],
  ["trend-line", "Trend Line", GARIS, 2], ["horizontal-line", "Horizontal Line", "M2 10h16", 2], ["vertical-line", "Vertical Line", "M10 2v16", 2], ["ray", "Ray", "M4 16L18 2M4 16h1", 2],
  ["extended-line", "Extended Line", "M1 19L19 1", 2], ["info-line", "Info Line", GARIS + "M12 14h5", 2], ["arrow", "Arrow", GARIS + "M9 4h7v7", 2], ["horizontal-ray", "Horizontal Ray", "M5 10h13M4 9v2", 2], ["cross-line", "Cross Line", "M2 10h16M10 2v16", 2], ["parallel-channel", "Parallel Channel", "M2 13L12 3M8 17L18 7", 2],
  ["fib-retracement", "Fib Retracement", FIB, 3], ["fib-time-zone", "Fib Time Zone", "M3 2v16M6 2v16M11 2v16M18 2v16", 3], ["trend-based-fib-extension", "Fib Extension", FIB + "M3 18L17 2", 3], ["gann-fan", "Gann Fan", "M3 17L17 3M3 17L17 9M3 17L9 3", 3], ["gann-box", "Gann Box", KOTAK + "M3 5l14 10", 3],
];
const BENTUK = ["rectangle", "circle", "ellipse", "triangle", "parallel-channel"];
const BISA_PANJANG = ["trend-line", "ray", "extended-line", "info-line", "rectangle", "parallel-channel", "fib-retracement"];
const WARNA = ["#2962ff", "#f23645", "#089981", "#ff9800", "#9c27b0", "#ffeb3b", "#787b86", "#ffffff", "#131722"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const GAYA_GARIS = [["solid", "Penuh", "none"], ["dashed", "Putus", "6 4"], ["dotted", "Titik", "1.5 3.5"]];
const PANJANG = [["Kanan", false, true], ["Kiri", true, false], ["Keduanya", true, true], ["Tidak", false, false]];
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const HURUF = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif';
let ukur;
const lebarTeks = t => { ukur ||= document.createElement("canvas").getContext("2d"); ukur.font = "11px " + HURUF; return ukur.measureText(t).width; };
// ikon toolbar (24x24); ukuran ikut tw-mobile-draw.css
const IB = ({ d, isi, dash, besar = 20 }) => <svg viewBox="0 0 24 24" fill={isi ? "currentColor" : "none"} stroke={isi ? "none" : "currentColor"} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: besar, height: besar }}><path d={d} strokeDasharray={dash} /></svg>;
const IKON = {
  grip: "M7 4h3v3H7zM14 4h3v3h-3zM7 10.500h3v3H7zM14 10.500h3v3h-3zM7 17h3v3H7zM14 17h3v3h-3z",
  template: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  pensil: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  ember: "M5 11l7-7 7 7-7 7zM5 11h14M20.500 15c1 1.600 1.500 2.400 1.500 3a1.500 1.500 0 0 1-3 0c0-.600.500-1.400 1.500-3z",
  panjang: "M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4",
  hapus: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  lain: "M4 10.500h3v3H4zM10.500 10.500h3v3h-3zM17 10.500h3v3h-3z",
};
const Ikon = ({ d }) => <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

export default function DrawingTV({ g, terang, kode, buka, tutup }) {
  const [alat, setAlat] = useState(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [titik, setTitik] = useState([]);
  const [geser, setGeser] = useState(false);
  const [sel, setSel] = useState(null);
  const [teks, setTeks] = useState(null);
  const [magnet, setMagnet] = useState(() => baca("sw-draw-magnet", "off"));
  const [fav, setFav] = useState(() => baca("sw-draw-favorit", []));
  const [tab, setTab] = useState("Peralatan Tren");
  const [, segarkan] = useState(0);
  const jari = useRef(null), turun = useRef(0), tampil = useRef(true);
  const [menu, setMenu] = useState(null); // menu turunan toolbar
  const [letak, setLetak] = useState(null); // posisi toolbar kalau digeser manual
  const [tersimpan, setTersimpan] = useState(false);
  const bungkus = useRef(null), seret = useRef(null), muncul = useRef(0);
  useEffect(() => { setMenu(null); setLetak(null); setTersimpan(false); muncul.current = Date.now(); }, [sel, alat]);
  useEffect(() => {
    if (!menu) return;
    const luar = e => { if (!bungkus.current?.contains(e.target)) setMenu(null); };
    document.addEventListener("pointerdown", luar, true);
    return () => document.removeEventListener("pointerdown", luar, true);
  }, [menu]);

  useEffect(() => {
    setAlat(null); setSel(null); setTeks(null); setTitik([]); jari.current = null;
    if (!g) return;
    const ulang = () => segarkan(n => n + 1);
    g.m.setDrawingsVisible(tampil.current);
    const lepas = [g.m.on("selection", ids => { setSel(ids[0] || null); g.m.redraw?.(); }), g.m.on("change", ulang), g.m.on("gestureEnd", ulang), g.m.on("textEdit", d => setTeks({ id: d.id, teks: d.text || "" }))];
    g.chart.timeScale().subscribeVisibleLogicalRangeChange(ulang);
    return () => { lepas.forEach(f => f()); try { g.chart.timeScale().unsubscribeVisibleLogicalRangeChange(ulang); } catch (e) {} };
  }, [g]);
  useEffect(() => { g?.m.setMagnet(magnet); tulis("sw-draw-magnet", magnet); }, [g, magnet]);

  // posisi layar -> {time, price}, x menempel ke bar; magnet menempel ke OHLC
  function titikDi(p) {
    const { chart, series, bars } = g, ts = chart.timeScale(), n = bars.length;
    let i = Math.round(ts.coordinateToLogical(p.x) ?? n - 1);
    // bar terdekat bisa jatuh di luar panel (tepi kiri/kanan): pakai bar yang masih terlihat
    const xi = ts.logicalToCoordinate(i);
    if (xi != null && xi > ts.width()) i--; else if (xi != null && xi < 0) i++;
    const jarak = n > 1 ? bars[n - 1].time - bars[n - 2].time : 86400;
    const time = i < 0 ? bars[0].time + i * jarak : i < n ? bars[i].time : bars[n - 1].time + (i - n + 1) * jarak;
    let y = p.y, price = series.coordinateToPrice(y);
    if (magnet !== "off" && bars[i]) {
      const dekat = [bars[i].open, bars[i].high, bars[i].low, bars[i].close].map(v => ({ v, y: series.priceToCoordinate(v) })).filter(a => a.y != null && a.y >= 0 && a.y <= chart.panes()[0].getHeight()).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0];
      if (dekat && (magnet === "strong" || Math.abs(dekat.y - p.y) <= 14)) { price = dekat.v; y = dekat.y; }
    }
    return { x: ts.logicalToCoordinate(i) ?? p.x, y, i, pt: { time, price } };
  }
  // waktu titik gambar -> x layar (termasuk di luar data)
  function xDari(time) {
    const { chart, bars } = g, n = bars.length, jarak = n > 1 ? bars[n - 1].time - bars[n - 2].time : 86400;
    const i = time >= bars[n - 1].time ? n - 1 + (time - bars[n - 1].time) / jarak : time <= bars[0].time ? (time - bars[0].time) / jarak : bars.findIndex(b => b.time >= time);
    return chart.timeScale().logicalToCoordinate(Math.round(i));
  }
  const jumlah = k => OVERLAY_SPECS[k].pointCount;
  function baru(k, pts) {
    const nd = buildNewDrawing(k, pts);
    return nd && { ...nd, style: { ...defaultStyleFor(k), ...nd.style, ...baca("sw-draw-default", {})[k], ...ringkas(k) } };
  }
  function buangDraf() {
    if (!g) return;
    if (g.draf.id) g.m.remove(g.draf.id);
    g.draf.id = null; g.draf.on = false;
  }
  function batal() { buangDraf(); setAlat(null); setTitik([]); setGeser(false); jari.current = null; }
  function pilih(k) {
    tutup();
    if (!g) return;
    const sama = alat === k;
    batal();
    if (sama || k === "cursor") return;
    tampil.current = true; g.m.setDrawingsVisible(true); g.m.select([]); setSel(null); setTeks(null);
    setPos({ x: g.chart.timeScale().width() / 2, y: g.chart.panes()[0].getHeight() / 2 });
    setAlat(k);
  }
  function pratinjau(pts, kini) {
    if (!pts.length) return;
    const semua = [...pts]; while (semua.length < jumlah(alat)) semua.push(kini);
    const nd = baru(alat, semua); if (!nd) return;
    if (g.draf.id) g.m.update({ ...g.m.get(g.draf.id), points: nd.points });
    else {
      g.draf.on = true; // selama menggambar, statistik ditampilkan
      g.draf.id = g.m.add({ ...nd, style: { ...nd.style, ...("alwaysShowStats" in ringkas(alat) ? { alwaysShowStats: true } : {}) } });
    }
  }
  function kunciTitik() {
    const kini = titikDi(pos).pt, pts = [...titik, kini];
    if (pts.length < jumlah(alat)) { setTitik(pts); setGeser(false); pratinjau(pts, kini); return; }
    buangDraf();
    const nd = baru(alat, pts);
    if (nd) { const id = g.m.add(nd); if (alat === "text") setTeks({ id, teks: "" }); }
    batal();
  }
  function mulaiJari(e) {
    if (jari.current) { batal(); return; } // jari kedua = batal
    e.currentTarget.setPointerCapture?.(e.pointerId);
    jari.current = { id: e.pointerId, x: e.clientX, y: e.clientY, awal: pos, t: Date.now(), geser: false };
  }
  function gerakJari(e) {
    const j = jari.current; if (!j || j.id !== e.pointerId) return;
    const dx = e.clientX - j.x, dy = e.clientY - j.y;
    if (!j.geser && Math.hypot(dx, dy) < 8) return;
    j.geser = true; setGeser(true);
    // kursor bergerak sejauh gerakan jari, jadi jari tidak menutupi titiknya
    const p = { x: Math.min(g.chart.timeScale().width(), Math.max(0, j.awal.x + dx)), y: Math.min(g.chart.panes()[0].getHeight(), Math.max(0, j.awal.y + dy)) };
    setPos(p); pratinjau(titik, titikDi(p).pt);
  }
  function lepasJari(e) {
    const j = jari.current; if (!j || j.id !== e.pointerId) return;
    jari.current = null;
    if (!j.geser && Date.now() - j.t < 500) kunciTitik();
  }

  if (!g) return null;
  const { m } = g;
  const latar = terang ? "#ffffff" : "#1e222d", huruf = terang ? "#131722" : "#d1d4dc", tepi = terang ? "#e0e3eb" : "#2a2e39";
  const tombol = (nyala) => ({ minWidth: 30, height: 30, padding: "0 6px", border: 0, borderRadius: 6, cursor: "pointer", background: nyala ? "#2962ff" : "transparent", color: nyala ? "#fff" : huruf, fontSize: 13 });
  const kursor = alat && titikDi(pos);
  const total = alat ? jumlah(alat) * 2 : 0;
  const panduan = !geser ? "Geser untuk memindahkan kursor" : titik.length >= total / 2 - 1 ? "Ketuk untuk menyelesaikan" : titik.length === 0 ? "Ketuk untuk mengatur titik permulaan" : "Ketuk untuk mengatur titik ke-" + (titik.length + 1);

  const langkah = alat ? `${Math.min(total, titik.length * 2 + (geser ? 2 : 1))} dari ${total} · ${panduan}` : "";
  const d = sel && !alat && m.drawingsVisible() ? m.get(sel) : null;
  const s = d?.style || {};
  const ubah = patch => m.update({ ...d, style: gayaPenuh(d.kind, s, patch) });
  const warnai = w => ubah({ color: w, textColor: w });
  const kanan = s.extendRight ?? ["ray", "extended-line"].includes(d?.kind), kiri = s.extendLeft ?? d?.kind === "extended-line";

  let silang = null;
  if (kursor) {
    const { chart, series, bars } = g, ts = chart.timeScale(), H = chart.panes()[0].getHeight(), W = ts.width();
    const kiriW = chart.priceScale("left").width(), kananW = chart.priceScale("right").width();
    const bawah = chart.chartElement().clientHeight - ts.height(); // sumbu waktu ada di bawah semua panel
    // tanggal hanya untuk posisi yang ada candle-nya
    let tanggal = "";
    const bar = bars[kursor.i];
    if (bar) {
      const t = new Date(bar.time * 1000), dua = v => String(v).padStart(2, "0");
      tanggal = `${dua(t.getUTCDate())} ${BULAN[t.getUTCMonth()]} '${String(t.getUTCFullYear()).slice(-2)}`;
      if (g.intraday) tanggal += ` ${dua(t.getUTCHours())}:${dua(t.getUTCMinutes())}`;
    }
    // batas yang benar-benar terlihat di layar (chart dibuat sedikit lebih lebar dari halaman)
    const kotak = chart.chartElement().getBoundingClientRect(), lebarChart = chart.chartElement().clientWidth;
    const kiriV = Math.max(0, -kotak.left), kananV = Math.min(lebarChart, document.documentElement.clientWidth - kotak.left);
    const tw = Math.ceil(lebarTeks(tanggal)) + 12;
    const sumbu = kananW || kiriW, hw = Math.min(sumbu, kananV - kiriV);
    const harga = Math.round(kursor.pt.price).toLocaleString("id-ID");
    silang = { H, W, kiriW, bawah, tanggal, tw, th: ts.height(), lebarChart, harga, hw,
      hx: kananW ? Math.min(kiriW + W, kananV - hw) : kiriV, padat: lebarTeks(harga) > hw - 4,
      ly: jepit(kursor.y, 10, H - 10), tx: jepit(kiriW + kursor.x - tw / 2, kiriV + 2, kananV - tw - 2) };
  }

  // ---- toolbar melayang gambar terpilih ----
  let bar = null;
  if (d) {
    const { chart, series } = g, H = chart.panes()[0].getHeight(), W = chart.timeScale().width(), el = chart.chartElement(), kiriW = chart.priceScale("left").width();
    const berIsi = BENTUK.includes(d.kind) || "backgroundColor" in (defaultStyleFor(d.kind) || {}), berGaris = d.kind !== "text";
    const item = [
      { k: "grip", label: "Geser toolbar", w: 24 },
      { k: "template", label: "Template gaya" },
      { k: "warna", label: "Warna garis", ikon: "pensil", garisBawah: s.color },
      berIsi && { k: "isi", label: "Warna isi", ikon: "ember", garisBawah: s.fillBackground ? s.backgroundColor || s.color : "transparent" },
      (d.kind === "text" || d.text) && { k: "teks", label: "Teks", garisBawah: s.textColor || s.color },
      berGaris && { k: "tebal", label: "Ketebalan garis", w: 40 },
      berGaris && { k: "garis", label: "Gaya garis" },
      BISA_PANJANG.includes(d.kind) && { k: "panjang", label: "Perpanjang", nyala: kiri || kanan },
      { k: "hapus", label: "Hapus" },
      { k: "lain", label: "Lainnya" },
    ].filter(Boolean).map(x => ({ w: 38, ikon: x.k, ...x }));
    const lebar = item.reduce((t, x) => t + x.w + 1, 7), stageW = el.clientWidth;
    const pts = d.points.map(p => ({ x: xDari(p.time), y: series.priceToCoordinate(p.price) })).filter(p => p.x != null && p.y != null);
    let x0 = W / 2, x1 = W / 2, y0 = H / 2, y1 = H / 2;
    if (pts.length) {
      x0 = Math.min(...pts.map(p => p.x)); x1 = Math.max(...pts.map(p => p.x)); y0 = Math.min(...pts.map(p => p.y)); y1 = Math.max(...pts.map(p => p.y));
      if (d.kind === "circle" && pts.length > 1) { const rad = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y); x0 = pts[0].x - rad; x1 = pts[0].x + rad; y0 = pts[0].y - rad; y1 = pts[0].y + rad; }
      if (d.kind === "horizontal-line") x0 = x1 = W / 2;
      if (d.kind === "text") y1 += 30;
    }
    // di atas gambar; kalau tidak muat di bawahnya; kalau dua-duanya tidak, sisi yang lebih lega
    const atas = y0 - 64 >= 4 ? y0 - 64 : y1 + 64 <= H - 4 ? y1 + 16 : y0 > H - y1 ? 4 : H - 52;
    const x = letak ? letak.x : jepit(kiriW + (x0 + x1) / 2 - lebar / 2, 4, Math.max(4, stageW - lebar - 4));
    const y = letak ? letak.y : jepit(atas, 4, Math.max(4, H - 52));
    bar = { item, x, y, lebar, stageW, stageH: el.clientHeight };
  }
  const garisTema = terang ? "#e0e3eb" : "#363a45";
  const kartu = { position: "absolute", zIndex: 57, opacity: 1, background: latar, color: huruf, border: `1px solid ${garisTema}`, borderRadius: 9 };
  const baris = (label, klik, nyala, contoh, mati) => <button key={label} disabled={mati} onClick={klik} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", minHeight: 40, padding: "0 10px", border: 0, borderRadius: 6, fontSize: 13, textAlign: "left", background: nyala ? (terang ? "#f0f3fa" : "#363a45") : "transparent", color: nyala ? "#2962ff" : "inherit", opacity: mati ? .4 : 1 }}>{contoh}<span style={{ whiteSpace: "nowrap" }}>{label}</span></button>;
  const contohGaris = (tebal, dash) => <svg viewBox="0 0 60 12" style={{ width: 60, height: 12, flex: "0 0 60px" }}><path d="M2 6h56" stroke="currentColor" strokeWidth={tebal} strokeDasharray={dash} /></svg>;
  const pilihTutup = patch => { ubah(patch); setMenu(null); };
  const palet = (aktif, klik) => <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 30px)", gap: 6, padding: "0 4px 6px" }}>{WARNA.map(w => <button key={w} aria-label={"Warna " + w} onClick={() => klik(w)} style={{ width: 30, height: 30, padding: 0, borderRadius: 6, background: w, border: "1px solid " + (terang ? "#0000002b" : "#ffffff2b"), outline: aktif === w ? "2px solid #2962ff" : "none", outlineOffset: 2 }} />)}</div>;
  const judul = t => <div style={{ fontSize: 11, color: "#787b86", padding: "3px 6px 6px" }}>{t}</div>;
  function isiMenu() {
    if (menu === "warna") return <>{judul("Warna garis")}{palet(s.color, w => { warnai(w); setMenu(null); })}</>;
    if (menu === "isi") return <>{judul("Warna isi")}{palet(s.fillBackground ? s.backgroundColor : null, w => pilihTutup({ backgroundColor: w, fillBackground: true }))}{baris("Tanpa isi", () => pilihTutup({ fillBackground: false }), !s.fillBackground)}</>;
    if (menu === "tebal") return <>{judul("Ketebalan")}{[1, 2, 3, 4].map(n => baris(n + "px", () => pilihTutup({ width: n }), s.width === n, contohGaris(n)))}</>;
    if (menu === "garis") return <>{judul("Gaya garis")}{GAYA_GARIS.map(([v, l, dash]) => baris(l, () => pilihTutup({ lineStyle: v }), (s.lineStyle || "solid") === v, contohGaris(2, dash)))}</>;
    if (menu === "panjang") return <>{judul("Perpanjang")}{PANJANG.map(([l, ki, ka]) => baris(l, () => pilihTutup({ extendLeft: ki, extendRight: ka }), kiri === ki && kanan === ka))}</>;
    if (menu === "template") {
      const simpanan = baca("sw-draw-default", {})[d.kind];
      return <>{judul("Template")}
        {baris("Terapkan default tersimpan", () => pilihTutup(simpanan), false, null, !simpanan)}
        {baris("Reset ke gaya bawaan", () => { m.update({ ...d, style: { ...defaultStyleFor(d.kind), ...buildNewDrawing(d.kind, d.points)?.style } }); setMenu(null); })}</>;
    }
    return <>
      {baris(d.locked ? "Buka kunci" : "Kunci", () => { m.update({ ...d, locked: !d.locked }); setMenu(null); }, d.locked)}
      {baris("Sembunyikan", () => { m.setHidden(d.id, true); m.select([]); setSel(null); })}
      {baris(tersimpan ? "Tersimpan ✓" : "Simpan gaya sebagai default", () => { tulis("sw-draw-default", { ...baca("sw-draw-default", {}), [d.kind]: s }); setTersimpan(true); })}
    </>;
  }
  function ketuk(k) {
    if (k === "hapus") { m.remove(d.id); setSel(null); return; }
    if (k === "teks") { setMenu(null); setTeks({ id: d.id, teks: d.text || "" }); return; }
    setMenu(menu === k ? null : k);
  }
  const geserBar = {
    onPointerDown: e => { e.currentTarget.setPointerCapture?.(e.pointerId); setMenu(null); seret.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: bar.x, y: bar.y }; },
    onPointerMove: e => { const a = seret.current; if (a?.id === e.pointerId) setLetak({ x: jepit(a.x + e.clientX - a.sx, 4, Math.max(4, bar.stageW - bar.lebar - 4)), y: jepit(a.y + e.clientY - a.sy, 4, Math.max(4, bar.stageH - 52)) }); },
    onPointerUp: () => { seret.current = null; }, onPointerCancel: () => { seret.current = null; },
  };
  let turunan = null;
  if (bar && menu) {
    const [pw, ph] = { warna: [266, 110], isi: [266, 152], tebal: [200, 196], garis: [200, 156], panjang: [200, 196], template: [236, 116], lain: [236, 134] }[menu];
    const ke = bar.item.findIndex(x => x.k === menu), dx = bar.item.slice(0, ke).reduce((t, x) => t + x.w + 1, 4);
    const diBawah = bar.y + 54 + ph <= bar.stageH - 4;
    turunan = { left: jepit(bar.x + dx, 4, Math.max(4, bar.stageW - pw - 4)), top: diBawah ? bar.y + 54 : bar.y - 6, transform: diBawah ? "none" : "translateY(-100%)", width: pw };
  }

  return (<>
    <style>{".sw-solid,.sw-solid *{transition:none!important;animation:none!important}"}</style>
    {kursor && (<>
      <div onPointerDown={mulaiJari} onPointerMove={gerakJari} onPointerUp={lepasJari} onPointerCancel={() => { jari.current = null; }} style={{ position: "absolute", inset: 0, zIndex: 55, touchAction: "none", overflow: "hidden" }}>
        {/* garis dan titik memakai koordinat yang sama dalam satu SVG, jadi pusatnya pasti berimpit */}
        <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
          <g transform={`translate(${silang.kiriW},0)`}>
            <path d={`M${kursor.x} 0V${silang.bawah}M0 ${kursor.y}H${silang.W}`} fill="none" stroke="#2962ff" strokeWidth="1" strokeDasharray="5 4" />
            {titik.map((p, n) => <circle key={n} cx={xDari(p.time)} cy={g.series.priceToCoordinate(p.price)} r="4" fill="#2962ff" />)}
            <circle cx={kursor.x} cy={kursor.y} r="5" fill="#2962ff" stroke="#fff" strokeWidth="1.5" />
          </g>
          <g fontSize="11" fontFamily={HURUF} fill="#fff">
            <rect x={silang.hx} y={silang.ly - 10} width={silang.hw} height="20" fill="#363a45" />
            <text x={silang.hx + silang.hw / 2} y={silang.ly + 4} textAnchor="middle" {...(silang.padat ? { textLength: silang.hw - 4, lengthAdjust: "spacingAndGlyphs" } : {})}>{silang.harga}</text>
            {silang.tanggal && <>
              {/* tutup dulu label waktu bawaan supaya tidak bertumpuk */}
              <rect x="0" y={silang.bawah + 1} width={silang.lebarChart} height={silang.th - 1} fill={terang ? "#ffffff" : "#131722"} />
              <rect x={silang.tx} y={silang.bawah + 2} width={silang.tw} height={silang.th - 4} rx="2" fill="#363a45" />
              <text x={silang.tx + silang.tw / 2} textAnchor="middle" y={silang.bawah + silang.th / 2 + 4}>{silang.tanggal}</text>
            </>}
          </g>
        </svg>
      </div>
      {/* di dasar panel harga (legend ada di atas); naik kalau kursor mendekat. Hanya tombol X yang menangkap sentuhan */}
      <div className="sw-solid" translate="no" style={{ position: "absolute", top: kursor.y > silang.H - 64 ? Math.max(4, Math.min(silang.H - 52, kursor.y - 64)) : silang.H - 52, left: silang.kiriW + 4, width: silang.W - 8, boxSizing: "border-box", zIndex: 56, display: "flex", alignItems: "center", gap: 8, height: 48, padding: "0 4px 0 10px", borderRadius: 10, background: latar, color: huruf, border: "1px solid #2962ff", fontSize: 12, lineHeight: 1.25, pointerEvents: "none" }}>
        <span key={langkah} style={{ flex: 1, minWidth: 0 }}>{langkah}</span>
        <button aria-label="Batal" onClick={batal} style={{ ...tombol(), width: 40, height: 40, flex: "0 0 40px", fontSize: 18, pointerEvents: "auto" }}>✕</button>
      </div>
    </>)}

    {bar && (
      <div ref={bungkus} className="sw-solid" onClickCapture={e => { if (Date.now() - muncul.current < 350) e.stopPropagation(); /* klik bawaan dari tap terakhir menggambar */ }}>
        <div style={{ ...kartu, left: bar.x, top: bar.y, display: "flex", alignItems: "center", gap: 1, padding: 3, maxWidth: "calc(100% - 8px)", boxShadow: "0 6px 18px #0009", touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>
          {bar.item.map(x => (
            <button key={x.k} title={x.label} aria-label={x.label} {...(x.k === "grip" ? geserBar : { onClick: () => ketuk(x.k) })} style={{ position: "relative", width: x.w, height: 40, flex: `0 1 ${x.w}px`, minWidth: 0, display: "grid", placeItems: "center", padding: 0, border: 0, borderRadius: 6, touchAction: "none", background: menu === x.k || x.nyala ? (terang ? "#f0f3fa" : "#363a45") : "transparent", color: menu === x.k || x.nyala ? "#2962ff" : x.k === "grip" ? "#787b86" : "inherit" }}>
              <span style={{ display: "grid", marginTop: x.garisBawah ? -4 : 0 }}>
                {x.k === "teks" ? <b style={{ font: "500 19px/1 Georgia,'Times New Roman',serif" }}>T</b>
                  : x.k === "tebal" ? <span style={{ fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{s.width || 1}px</span>
                  : x.k === "garis" ? <IB d="M3 12h18" dash={GAYA_GARIS.find(v => v[0] === s.lineStyle)?.[2]} />
                  : <IB d={IKON[x.ikon]} isi={x.k === "grip" || x.k === "lain"} besar={x.k === "grip" ? 18 : 20} />}
              </span>
              {x.garisBawah && <i style={{ position: "absolute", left: 9, right: 9, bottom: 5, height: 3, borderRadius: 2, background: x.garisBawah }} />}
            </button>
          ))}
        </div>
        {turunan && <div style={{ ...kartu, ...turunan, zIndex: 58, padding: 6, boxSizing: "border-box", boxShadow: "0 8px 22px #000a" }}>{isiMenu()}</div>}
      </div>
    )}

    {teks && (
      <form onSubmit={e => { e.preventDefault(); const x = m.get(teks.id); if (x) { if (teks.teks.trim()) m.update({ ...x, text: teks.teks }); else m.remove(x.id); } setTeks(null); }} style={{ position: "absolute", zIndex: 58, top: 40, left: 8, right: 8, display: "flex", gap: 4, padding: 4, borderRadius: 8, background: latar, border: "1px solid #2962ff" }}>
        <input autoFocus value={teks.teks} onChange={e => setTeks({ ...teks, teks: e.target.value })} placeholder="Isi teks" style={{ flex: 1, minWidth: 0, fontSize: 16, border: 0, outline: "none", background: "transparent", color: huruf }} />
        <button type="submit" style={tombol(true)}>OK</button>
      </form>
    )}

    {buka && (
      <div onClick={tutup} style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(0,0,0,.5)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 560, height: "min(560px, 80dvh)", display: "flex", flexDirection: "column", background: latar, color: huruf, borderRadius: "14px 14px 0 0", padding: "0 12px 16px" }}>
          <div onTouchStart={e => { turun.current = e.touches[0].clientY; }} onTouchEnd={e => { if (e.changedTouches[0].clientY - turun.current > 60) tutup(); }} style={{ touchAction: "none", padding: "8px 0 10px" }}>
            <div style={{ width: 40, height: 4, borderRadius: 4, background: "#787b86", margin: "0 auto 8px" }} />
            <b style={{ fontSize: 20 }}>Gambar</b>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            Magnet {[["off", "Mati"], ["weak", "Lemah"], ["strong", "Kuat"]].map(([v, l]) => <button key={v} onClick={() => setMagnet(v)} style={{ ...tombol(magnet === v), flex: 1, border: `1px solid ${tepi}` }}>{l}</button>)}
          </div>
          <div style={{ display: "flex", gap: 6, paddingTop: 8 }}>
            <button onClick={() => { const ya = !m.drawingsVisible() || m.drawings().some(x => x.hidden); tampil.current = ya; m.setDrawingsVisible(ya); if (ya) m.drawings().filter(x => x.hidden).forEach(x => m.setHidden(x.id, false)); segarkan(n => n + 1); }} style={{ ...tombol(), flex: 1, border: `1px solid ${tepi}` }}>{!m.drawingsVisible() || m.drawings().some(x => x.hidden) ? "Tampilkan semua" : "Sembunyikan semua"}</button>
            <button onClick={() => { if (m.drawings().length && confirm("Hapus semua gambar " + kode + "?")) { batal(); m.clear(); setSel(null); setTeks(null); } }} style={{ ...tombol(), flex: 1, color: "#f23645", border: `1px solid ${tepi}` }}>Hapus semua</button>
          </div>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", whiteSpace: "nowrap", padding: "10px 0", flexShrink: 0 }}>
            {TAB.map(t => <button key={t} onClick={() => setTab(t)} style={{ ...tombol(tab === t), flexShrink: 0 }}>{t}</button>)}
          </div>
          <div key={tab} style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridAutoRows: 76, alignContent: "start", gap: 8 }}>
            {ALAT.filter(a => tab === "Favorit" ? fav.includes(a[0]) : a[3] === TAB.indexOf(tab)).map(([k, nama, ikon]) => (
              <div key={k} style={{ position: "relative" }}>
                <button onClick={() => pilih(k)} style={{ width: "100%", height: 76, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, border: `1px solid ${alat === k ? "#2962ff" : tepi}`, background: "transparent", color: huruf, fontSize: 11 }}><Ikon d={ikon} />{nama}</button>
                <button aria-label={"Favorit " + nama} onClick={() => { const f = fav.includes(k) ? fav.filter(x => x !== k) : [...fav, k]; setFav(f); tulis("sw-draw-favorit", f); }} style={{ position: "absolute", top: 0, right: 0, padding: "4px 7px", border: 0, background: "transparent", fontSize: 16, color: fav.includes(k) ? "#f5a623" : "#787b86" }}>{fav.includes(k) ? "★" : "☆"}</button>
              </div>
            ))}
          </div>
          {tab === "Favorit" && !fav.length && <div style={{ opacity: .6, fontSize: 13 }}>Belum ada favorit, tap bintang di tab lain.</div>}
        </div>
      </div>
    )}
  </>);
}
