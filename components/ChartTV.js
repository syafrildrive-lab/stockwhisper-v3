"use client";
import { useEffect, useRef, useState } from "react";
import SetelanTV, { namaIndikator } from "./SetelanTV";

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

const ALAT = [["cursor","Cursor"],["trend","Trend Line"],["ray","Ray"],["hline","Horizontal Line"],["hray","Horizontal Ray"],["vline","Vertical Line"],["fib","Fib Retracement"],["rect","Rectangle"],["arrow","Arrow"],["text","Text"],["eraser","Eraser"]];
function IkonAlat({ t }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };
  const isi = {
    cursor: <path {...p} d="M5 3l8 7-4.5.5L11 15l-2 1-2.3-4.3L4 14z" />,
    trend: <><path {...p} d="M3 15L15 3" /><circle cx="3" cy="15" r="1.6" {...p} /><circle cx="15" cy="3" r="1.6" {...p} /></>,
    ray: <><path {...p} d="M3 15L16 2" /><circle cx="3" cy="15" r="1.6" {...p} /></>,
    hline: <><path {...p} d="M2 9h14" /><circle cx="9" cy="9" r="1.6" {...p} /></>,
    hray: <><path {...p} d="M5 9h11" /><circle cx="5" cy="9" r="1.6" {...p} /></>,
    vline: <><path {...p} d="M9 2v14" /><circle cx="9" cy="9" r="1.6" {...p} /></>,
    fib: <><path {...p} d="M3 3h12M3 7h12M3 11h12M3 15h12M3 15L15 3" /></>,
    rect: <rect x="3" y="5" width="12" height="9" {...p} />,
    arrow: <><path {...p} d="M3 15L14 4M9 4h5v5" /></>,
    text: <path {...p} d="M4 4h10M9 4v11" />,
    eraser: <><path {...p} d="M11 3l4 4-7 7H5l-2-2zM5 16h11" /></>,
  }[t];
  return <svg width="18" height="18" viewBox="0 0 18 18" style={{ display: "block" }}>{isi}</svg>;
}

export default function ChartTV({ ticker }) {
  const kotak = useRef(null);
  const [status, setStatus] = useState("");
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

  const [alat, setAlat] = useState("cursor");
  const [menuAlat, setMenuAlat] = useState(false);
  const [alatFav, setAlatFav] = useState(() => { try { const f = JSON.parse(localStorage.getItem("swAlatFavoritTV")); if (Array.isArray(f)) return f; } catch (e) {} return ["trend", "hline", "fib"]; });
  const [gambar, setGambar] = useState([]);
  const [draf, setDraf] = useState(null);
  const [magnet, setMagnet] = useState(true);
  const [kunciGambar, setKunciGambar] = useState(false);
  const [sembunyiGambar, setSembunyiGambar] = useState(false);
  const [, setTickGambar] = useState(0);
  useEffect(() => { try { const g = JSON.parse(localStorage.getItem("swGambarTV")) || {}; setGambar(Array.isArray(g[kode]) ? g[kode] : []); } catch (e) { setGambar([]); } setDraf(null); }, [kode]);
  function simpanGambar(baru) { setGambar(baru); try { const g = JSON.parse(localStorage.getItem("swGambarTV")) || {}; g[kode] = baru; localStorage.setItem("swGambarTV", JSON.stringify(g)); } catch (e) {} }
  function bintangAlat(t) { setAlatFav(prev => { const baru = prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]; try { localStorage.setItem("swAlatFavoritTV", JSON.stringify(baru)); } catch (e) {} return baru; }); }
  function titikKeXY(tk) {
    const d = dataRef.current; if (!d || !d.candle) return null;
    const bars = d.bars; let idx;
    if (tk.time <= bars[0].time) idx = (tk.time - bars[0].time) / Math.max(1, bars[1].time - bars[0].time);
    else if (tk.time >= bars[bars.length - 1].time) idx = bars.length - 1 + (tk.time - bars[bars.length - 1].time) / Math.max(1, bars[bars.length - 1].time - bars[bars.length - 2].time);
    else { let lo = 0, hi = bars.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (bars[m].time <= tk.time) lo = m; else hi = m; } idx = lo + (tk.time - bars[lo].time) / Math.max(1, bars[hi].time - bars[lo].time); }
    const x = d.chart.timeScale().logicalToCoordinate(idx);
    const y = d.candle.priceToCoordinate(tk.price);
    return x == null || y == null ? null : { x, y };
  }
  function xyKeTitik(e) {
    const d = dataRef.current; if (!d || !d.candle) return null;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (posisi.tinggi[0] && y > posisi.tinggi[0]) return null;
    let logical = d.chart.timeScale().coordinateToLogical(x);
    let price = d.candle.coordinateToPrice(y);
    if (logical == null || price == null) return null;
    const bars = d.bars;
    if (magnet) { const i = Math.max(0, Math.min(bars.length - 1, Math.round(logical))); logical = i; const b = bars[i]; price = [b.open, b.high, b.low, b.close].reduce((a, v) => Math.abs(v - price) < Math.abs(a - price) ? v : a); }
    let time;
    if (logical <= 0) time = bars[0].time + logical * (bars[1].time - bars[0].time);
    else if (logical >= bars.length - 1) time = bars[bars.length - 1].time + (logical - bars.length + 1) * (bars[bars.length - 1].time - bars[bars.length - 2].time);
    else { const i = Math.floor(logical); time = bars[i].time + (logical - i) * (bars[i + 1].time - bars[i].time); }
    return { time: Math.round(time), price };
  }
  function sentuhGambar(e) {
    if (alat === "cursor" || kunciGambar) return;
    const tk = xyKeTitik(e); if (!tk) return;
    e.preventDefault();
    if (alat === "eraser") return;
    if (["hline", "hray", "vline"].includes(alat)) { simpanGambar([...gambar, { id: Date.now(), jenis: alat, titik: [tk] }]); return; }
    if (alat === "text") { const isi = window.prompt("Teks:"); if (isi) simpanGambar([...gambar, { id: Date.now(), jenis: "text", titik: [tk], isi }]); return; }
    if (!draf) setDraf({ jenis: alat, titik: [tk, tk] });
    else { simpanGambar([...gambar, { id: Date.now(), jenis: alat, titik: [draf.titik[0], tk] }]); setDraf(null); }
  }
  function geserGambar(e) { if (!draf) return; const tk = xyKeTitik(e); if (tk) setDraf({ ...draf, titik: [draf.titik[0], tk] }); }
  function bentukGambar(g, drafMode) {
    const pts = g.titik.map(titikKeXY); if (pts.some(p => !p)) return null;
    const warna = "#2962ff", lebar = kotak.current ? kotak.current.clientWidth : 800, tinggiPane = posisi.tinggi[0] || 400;
    const garis = { stroke: warna, strokeWidth: 1.6, fill: "none" };
    const klik = e => { if (alat === "eraser" && !kunciGambar) { e.stopPropagation(); simpanGambar(gambar.filter(x => x.id !== g.id)); } };
    const tebal = { stroke: "transparent", strokeWidth: 16, fill: "none", pointerEvents: alat === "eraser" ? "stroke" : "none", onPointerDown: klik };
    let isi = null;
    if (g.jenis === "hline") isi = <><line x1="0" y1={pts[0].y} x2={lebar} y2={pts[0].y} {...tebal} /><line x1="0" y1={pts[0].y} x2={lebar} y2={pts[0].y} {...garis} /></>;
    else if (g.jenis === "hray") isi = <><line x1={pts[0].x} y1={pts[0].y} x2={lebar} y2={pts[0].y} {...tebal} /><line x1={pts[0].x} y1={pts[0].y} x2={lebar} y2={pts[0].y} {...garis} /></>;
    else if (g.jenis === "vline") isi = <><line x1={pts[0].x} y1="0" x2={pts[0].x} y2={tinggiPane} {...tebal} /><line x1={pts[0].x} y1="0" x2={pts[0].x} y2={tinggiPane} {...garis} strokeDasharray="5 4" /></>;
    else if (g.jenis === "text") isi = <text x={pts[0].x} y={pts[0].y} fill={terang ? "#131722" : "#d1d4dc"} fontSize="13" fontWeight="600" style={{ pointerEvents: alat === "eraser" ? "all" : "none", cursor: "pointer" }} onPointerDown={klik}>{g.isi}</text>;
    else if (pts[1]) {
      const [a, b] = pts;
      if (g.jenis === "rect") isi = <><rect x={Math.min(a.x, b.x)} y={Math.min(a.y, b.y)} width={Math.abs(b.x - a.x)} height={Math.abs(b.y - a.y)} fill="rgba(41,98,255,.12)" stroke={warna} strokeWidth="1.4" style={{ pointerEvents: alat === "eraser" ? "all" : "none" }} onPointerDown={klik} /></>;
      else if (g.jenis === "fib") {
        const level = [0, .236, .382, .5, .618, .786, 1];
        isi = <>{level.map(lv => { const harga = g.titik[0].price + (g.titik[1].price - g.titik[0].price) * lv; const y = a.y + (b.y - a.y) * lv; return <g key={lv}><line x1={Math.min(a.x, b.x)} y1={y} x2={Math.max(a.x, b.x)} y2={y} stroke={lv === 0 || lv === 1 ? warna : "#787b86"} strokeWidth="1" /><text x={Math.min(a.x, b.x) + 3} y={y - 3} fill="#787b86" fontSize="10">{lv} ({fmt(harga)})</text></g>; })}<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} {...tebal} /></>;
      }
      else {
        let x2 = b.x, y2 = b.y;
        if (g.jenis === "ray") { const dx = b.x - a.x, dy = b.y - a.y; const k = dx === 0 ? 0 : ((dx > 0 ? lebar - a.x : -a.x) / dx); x2 = a.x + dx * k; y2 = a.y + dy * k; }
        const sudut = Math.atan2(b.y - a.y, b.x - a.x);
        isi = <><line x1={a.x} y1={a.y} x2={x2} y2={y2} {...tebal} /><line x1={a.x} y1={a.y} x2={x2} y2={y2} {...garis} />{g.jenis === "arrow" && <polyline points={`${b.x - 11 * Math.cos(sudut - .45)},${b.y - 11 * Math.sin(sudut - .45)} ${b.x},${b.y} ${b.x - 11 * Math.cos(sudut + .45)},${b.y - 11 * Math.sin(sudut + .45)}`} {...garis} />}</>;
      }
    }
    return <g key={g.id || "draf"} opacity={drafMode ? .75 : 1}>{isi}{pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke={warna} strokeWidth="1.6" style={{ pointerEvents: "none" }} />)}</g>;
  }
  const [kode, setKode] = useState(ticker);
  const [ketik, setKetik] = useState(ticker);
  useEffect(() => { setKode(ticker); setKetik(ticker); }, [ticker]);
  const [terang, setTerang] = useState(false);
  const terangRef = useRef(false);
  const chartRef = useRef(null);
  useEffect(() => { const t = localStorage.getItem("swTemaTV") === "terang"; terangRef.current = t; setTerang(t); }, []);
  useEffect(() => { terangRef.current = terang; try { localStorage.setItem("swTemaTV", terang ? "terang" : "gelap"); } catch (e) {} const c = chartRef.current; if (c) c.applyOptions({ layout: { background: { color: terang ? "#ffffff" : "#131722" }, textColor: terang ? "#131722" : "#d1d4dc" }, grid: { vertLines: { color: terang ? "#e0e3eb" : "#1e222d" }, horzLines: { color: terang ? "#e0e3eb" : "#1e222d" } } }); }, [terang]);
  const [cari, setCari] = useState("");
  const [semua, setSemua] = useState(DAFTAR);
  const [versi, setVersi] = useState(0);
  const [posisi, setPosisi] = useState({ atas: [], tinggi: [], idPane: {}, idWarna: {} });
  const dataRef = useRef(null);
  const pasangRef = useRef({});
  const [siapData, setSiapData] = useState(0);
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
    let chart = null, mati = false, jam = null, lepasResize = null;
    const el = kotak.current;
    const tinggi = () => window.innerWidth > window.innerHeight ? Math.max(280, window.innerHeight - 130) : Math.max(440, window.innerHeight - 230);
    el.style.height = tinggi() + "px";
    (async () => {
      try {
        const r = await fetch("/api/chart?ticker=" + kode);
        const j = await r.json();
        if (j.error) throw new Error(j.error);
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
        const bars = tipe === "heikin" ? heikin(gabung(barsMentah, tf)) : gabung(barsMentah, tf);
        const LW = await import("lightweight-charts");
        const { loadIndicator } = await import("lightweight-charts-indicators/loader");
        const { IndicatorRenderer } = await import("lightweight-charts-indicators/render");
        if (mati) return;
        chart = LW.createChart(el, {
          width: el.clientWidth, height: tinggi(), rightPriceScale: { minimumWidth: 44 },
        layout: { background: { color: terangRef.current ? "#ffffff" : "#131722" }, textColor: terangRef.current ? "#131722" : "#d1d4dc", fontSize: 11 },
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
        dataRef.current = { chart, bars, candle, loadIndicator, IndicatorRenderer };
        chart.timeScale().subscribeVisibleLogicalRangeChange(() => setTickGambar(n => n + 1));
        setSiapData(n => n + 1);
        jam = setInterval(() => {
          let y = 0;
          const atas = [], tinggiPane = [], idPane = {}, idWarna = {};
          chart.panes().forEach(p => { atas.push(y); tinggiPane.push(p.getHeight()); y += p.getHeight() + 1; });
          for (const [id, p] of Object.entries(pasangRef.current)) { idPane[id] = p.pane; idWarna[id] = p.warna; }
          const baru = { atas, tinggi: tinggiPane, idPane, idWarna };
          setPosisi(lama => JSON.stringify(lama) === JSON.stringify(baru) ? lama : baru);
        }, 250);
      } catch (e) {
        if (!mati) setStatus("gagal: " + e.message);
      }
    })();
    return () => { mati = true; clearInterval(jam); if (lepasResize) lepasResize(); dataRef.current = null; pasangRef.current = {}; if (chart) chart.remove(); chartRef.current = null; };
  }, [kode, tf, tipe]);

  // pasang indikator di chart yang sama: tanpa ambil data lagi dan tanpa buat ulang chart
  useEffect(() => {
    const d = dataRef.current;
    if (!d) return;
    let usang = false;
    (async () => {
      const muat = await Promise.all(aktif.map(id => d.loadIndicator(id).catch(() => null)));
      if (usang || dataRef.current !== d) return;
      const { chart, bars, IndicatorRenderer } = d;
      const baca = (k, kosong) => { try { return JSON.parse(localStorage.getItem(k)) || kosong; } catch (e) { return kosong; } };
      const rentang = chart.timeScale().getVisibleLogicalRange();
      Object.values(pasangRef.current).forEach(({ renderer, series }) => {
        try { renderer?.clear?.(); } catch (e) {}
        series.forEach(s => { try { chart.removeSeries(s); } catch (e) {} });
      });
      pasangRef.current = {};
      const tersembunyi = baca("swSembunyiTV", []), setelan = baca("swSetelanTV", {}), pilihan = baca("swWarnaTV", {});
      const masalah = [];
      let pane = 1;
      aktif.forEach((id, n) => {
        const entry = muat[n];
        if (!entry) { masalah.push(id + " kosong"); return; }
        const sebelum = new Set(chart.panes().flatMap(p => p.getSeries()));
        let renderer = null, di = 0, warna = [], overlay = false;
        try {
          const result = entry.calculate(bars, (setelan[id] || {}));
          overlay = !!(result && result.metadata && result.metadata.overlay);
          renderer = new IndicatorRenderer(chart, { paneIndex: overlay ? 0 : pane, preserveEmptyPane: !overlay && tersembunyi.includes(id) });
          renderer.render({ ...entry, overlay }, result, bars);
          if (!overlay) pane++;
        } catch (e) { masalah.push(id + " GAGAL: " + e.message); }
        const series = [];
        chart.panes().forEach((p, i) => p.getSeries().forEach(s => { if (!sebelum.has(s)) { series.push(s); di = i; } }));
        try {
          if (series[0]) series[0].applyOptions({ lastValueVisible: true, priceLineVisible: false });
          warna = warnai(series, pilihan[id] || {}, id);
          if (tersembunyi.includes(id)) { if (overlay) { try { renderer?.clear?.(); } catch (e) {} } series.forEach(s => { try { s.applyOptions({ visible: false }); } catch (e) {} }); }
        } catch (e) { masalah.push(id + ": " + e.message); }
        if (!overlay) { const p = chart.panes()[di]; if (p) { if (p.setStretchFactor) p.setStretchFactor(1); if (p.setHeight) p.setHeight(90); } }
        pasangRef.current[id] = { renderer, series, pane: di, warna };
      });
      const utama = chart.panes()[0];
      if (utama.setStretchFactor) utama.setStretchFactor(3);
      if (rentang) chart.timeScale().setVisibleLogicalRange(rentang);
      setStatus(masalah.join(", "));
    })();
    return () => { usang = true; };
  }, [siapData, aktif.join(","), versi]);

  function sembunyikan(id, ya) {
    setVersi(v => v + 1);
  }

  const tampilSemua = semua.filter(id => (id + " " + namaIndikator(id)).toLowerCase().includes(cari.trim().toLowerCase()));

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
            <button key={t} onClick={() => { if (tampilTf.length === 1) setMenuTf(!menuTf); else { setStatus(""); setTf(t); } }} style={{ background: tf === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: tf === t ? (terang ? "#131722" : "#fff") : "#787b86", border: 0, borderRadius: 6, padding: "6px 7px", fontSize: 13, cursor: "pointer" }}>{t}</button>
          ))}
          {tampilTf.length > 1 && (
            <button aria-label="Semua timeframe" onClick={() => { setMenuTf(!menuTf); setMenuTipe(false); }} style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 4px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{ transform: menuTf ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s ease" }}><polyline points="2,4 6,8 10,4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </>); })()}
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        {(() => { const tampilTipe = TIPE.filter(([t]) => tipeFav.includes(t) || t === tipe); return (<>
          {tampilTipe.map(([t, label]) => (
            <button key={t} title={label} aria-label={label} onClick={() => { if (tampilTipe.length === 1) { setMenuTipe(!menuTipe); setMenuTf(false); } else pilihTipe(t); }} style={{ background: tipe === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: tipe === t ? "#26a69a" : "#787b86", border: 0, borderRadius: 6, padding: "6px 6px", cursor: "pointer", display: "flex", alignItems: "center" }}><IkonTipe t={t} /></button>
          ))}
          {tampilTipe.length > 1 && (
            <button aria-label="Semua tipe chart" onClick={() => { setMenuTipe(!menuTipe); setMenuTf(false); }} style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 4px", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <svg width="12" height="12" viewBox="0 0 12 12" style={{ transform: menuTipe ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s ease" }}><polyline points="2,4 6,8 10,4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
        </>); })()}
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        <button
          onClick={() => { setBuka(!buka); if (!buka && semua.length === DAFTAR.length) import("./DaftarIndikator").then(m => setSemua([...DAFTAR, ...m.default.filter(id => !DAFTAR.includes(id))])).catch(() => {}); }}
          style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 8px", fontSize: 13, cursor: "pointer" }}
        >
          <span style={{ fontSize: 16 }}>{"\u0192\u2093"}</span> {aktif.length}
        </button>
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        <span style={{ width: 1, alignSelf: "stretch", margin: "4px 4px", background: terang ? "#e0e3eb" : "#2a2e39", flexShrink: 0 }} />
        <button aria-label="Alat gambar" onClick={() => { setMenuAlat(!menuAlat); setMenuTf(false); setMenuTipe(false); }} style={{ background: alat !== "cursor" ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: alat !== "cursor" ? "#2962ff" : (terang ? "#131722" : "#d1d4dc"), border: 0, borderRadius: 6, padding: "6px 7px", cursor: "pointer", display: "flex", alignItems: "center" }}><IkonAlat t={alat === "cursor" ? "trend" : alat} /></button>
        <button aria-label="Mode gelap terang" onClick={() => setTerang(!terang)} style={{ background: "transparent", color: terang ? "#131722" : "#d1d4dc", border: 0, borderRadius: 6, padding: "6px 10px", fontSize: 15, cursor: "pointer" }}>{terang ? "\u263e" : "\u2600"}</button>
      </div>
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

      {alatFav.length > 0 && (
        <div style={{ display: "flex", gap: 2, alignItems: "center", padding: "2px 4px", overflowX: "auto", whiteSpace: "nowrap", background: terang ? "#ffffff" : "#131722", margin: "0 -10px", borderTop: `1px solid ${terang ? "#e0e3eb" : "#1e222d"}` }}>
          {["cursor", ...alatFav.filter(t => t !== "cursor")].map(t => (
            <button key={t} title={(ALAT.find(a => a[0] === t) || [])[1]} aria-label={(ALAT.find(a => a[0] === t) || [])[1]} onClick={() => { setAlat(t); setDraf(null); }} style={{ background: alat === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: alat === t ? "#2962ff" : "#787b86", border: 0, borderRadius: 6, padding: "5px 7px", cursor: "pointer", display: "flex" }}><IkonAlat t={t} /></button>
          ))}
          <span style={{ width: 1, alignSelf: "stretch", margin: "3px 4px", background: terang ? "#e0e3eb" : "#2a2e39" }} />
          <button title="Magnet OHLC" onClick={() => setMagnet(!magnet)} style={{ background: magnet ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: magnet ? "#2962ff" : "#787b86", border: 0, borderRadius: 6, padding: "5px 8px", fontSize: 15, cursor: "pointer" }}>{"\u{1F9F2}"}</button>
          <button title="Kunci gambar" onClick={() => setKunciGambar(!kunciGambar)} style={{ background: kunciGambar ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: kunciGambar ? "#2962ff" : "#787b86", border: 0, borderRadius: 6, padding: "5px 8px", fontSize: 14, cursor: "pointer" }}>{kunciGambar ? "\u{1F512}" : "\u{1F513}"}</button>
          <button title="Sembunyikan gambar" onClick={() => setSembunyiGambar(!sembunyiGambar)} style={{ background: sembunyiGambar ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent", color: sembunyiGambar ? "#2962ff" : "#787b86", border: 0, borderRadius: 6, padding: "5px 8px", fontSize: 14, cursor: "pointer" }}>{"\u{1F441}"}</button>
          <button title="Hapus semua gambar" onClick={() => { if (!kunciGambar && gambar.length && window.confirm("Hapus semua gambar di " + kode + "?")) simpanGambar([]); }} style={{ background: "transparent", color: "#787b86", border: 0, borderRadius: 6, padding: "5px 8px", fontSize: 14, cursor: "pointer" }}>{"\u{1F5D1}"}</button>
          {alat !== "cursor" && <span style={{ fontSize: 11, color: "#787b86", paddingLeft: 4 }}>{alat === "eraser" ? "ketuk gambar buat hapus" : draf ? "ketuk titik akhir" : "ketuk titik awal"}</span>}
        </div>
      )}
      {menuAlat && (
        <div style={{ position: "absolute", top: 40, right: 6, zIndex: 60, width: 260, maxWidth: "86vw", maxHeight: "72vh", overflowY: "auto", borderRadius: 8, padding: "6px 0", background: terang ? "#ffffff" : "#1e222d", color: terang ? "#131722" : "#d1d4dc", boxShadow: "0 8px 28px rgba(0,0,0,.45)", border: `1px solid ${terang ? "#e0e3eb" : "#2a2e39"}` }}>
          <div style={{ fontSize: 11, letterSpacing: 1, color: "#787b86", padding: "6px 14px" }}>ALAT GAMBAR</div>
          {ALAT.map(([t, label]) => (
            <div key={t} onClick={() => { setAlat(t); setDraf(null); setMenuAlat(false); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 8px 9px 14px", cursor: "pointer", fontSize: 14, background: alat === t ? (terang ? "#e0e3eb" : "#2a2e39") : "transparent" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ color: "#787b86" }}><IkonAlat t={t} /></span>{label}</span>
              {t !== "cursor" && <button aria-label={"Favorit " + label} onClick={e => { e.stopPropagation(); bintangAlat(t); }} style={{ background: "transparent", border: 0, padding: "2px 8px", fontSize: 16, cursor: "pointer", color: alatFav.includes(t) ? "#f5a623" : "#787b86" }}>{alatFav.includes(t) ? "\u2605" : "\u2606"}</button>}
            </div>
          ))}
        </div>
      )}
      {status && <div style={{ fontSize: 12, color: "#f85149", padding: "4px 2px", maxHeight: 32, overflow: "hidden" }}>{/lower than the chart timeframe/.test(status) ? "Ada indikator setingan Time Frame D, gak bisa di timeframe ini. Balik ke D atau ubah setingannya." : status}</div>}
      {buka && (
        <div style={{
          border: "1px solid #30363d", borderRadius: 8,
          padding: 8, margin: "0 -10px 8px", background: "#0d1117",
        }}>
          <input
            value={cari}
            onChange={e => setCari(e.target.value)}
            placeholder="Cari indikator..."
            style={{
              width: "100%", marginBottom: 8, boxSizing: "border-box",
              background: "#161b22", color: "#c9d1d9",
              border: "1px solid #30363d", borderRadius: 6, padding: "6px 8px",
            }}
          />
          <div style={{ maxHeight: 260, overflowY: "auto" }}>
            {tampilSemua.slice(0, 60).map(id => (
              <label key={id} style={{ display: "block", padding: "4px 2px", color: "#c9d1d9" }}>
                <input
                  type="checkbox"
                  checked={aktif.includes(id)}
                  onChange={() => toggle(id)}
                />{" "}{namaIndikator(id)}
              </label>
            ))}
            {tampilSemua.length > 60 && <div style={{ opacity: .6, padding: "4px 2px" }}>+{tampilSemua.length - 60} lagi, ketik buat nyaring</div>}
            {!tampilSemua.length && <div style={{ opacity: .6 }}>nggak ketemu</div>}
          </div>
        </div>
      )}
      <div style={{ position: "relative", background: terang ? "#ffffff" : "#131722", borderRadius: 8, overflow: "hidden", margin: "0 -10px" }} >
        <div ref={kotak} style={{ width: "100%" }} />

        {!sembunyiGambar && (
          <svg onPointerDown={sentuhGambar} onPointerMove={geserGambar} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 5, touchAction: alat === "cursor" ? "auto" : "none", pointerEvents: alat === "cursor" ? "none" : "auto" }}>
            {gambar.map(g => bentukGambar(g, false))}
            {draf && bentukGambar(draf, true)}
          </svg>
        )}
        <SetelanTV aktif={aktif} posisi={posisi} terang={terang} onSembunyi={sembunyikan} onUbah={() => setVersi(v => v + 1)} onHapus={toggle} />
      </div>
    </div>
  );
}
