"use client";
// Bar Replay + Replay Trading untuk ChartTV.
// Diadaptasi dan ditulis ulang dari Tradingwise (MIT): tw-replay-model.js, tw-replay-ui.js,
// tw-replay-trading.js, tw-replay.css.
import { useEffect, useRef, useState } from "react";

// ====================================================================================
// MODEL (adaptasi Tradingwise, MIT: replay-model.js)
// Cursor = WAKTU (detik UTC) bar HARIAN terakhir yang terbuka, bukan index,
// jadi semua interval bisa dipotong di momen yang sama.
// ====================================================================================
export const KECEPATAN = [0.5, 1, 2, 3, 5, 10];

export function potong(harian, cursor) {
  if (cursor == null) return harian;
  let lo = 0, hi = harian.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (harian[m].time <= cursor) lo = m + 1; else hi = m; }
  return harian.slice(0, lo);
}
// pengelompokan harus sama dengan gabung() di ChartTV
function kunciGrup(t, tf) {
  if (tf === "D") return t;
  const d = new Date(t * 1000);
  if (tf === "W") {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x.getTime();
  }
  const bulan = { M: 1, "3M": 3, "6M": 6, "12M": 12 }[tf];
  return Date.UTC(d.getUTCFullYear(), Math.floor(d.getUTCMonth() / bulan) * bulan, 1);
}
// waktu bar harian TERAKHIR dari tiap bar interval aktif
export function ujungBar(harian, tf) {
  const hasil = []; let lalu = null;
  for (const b of harian) {
    const k = kunciGrup(b.time, tf);
    if (k === lalu) hasil[hasil.length - 1] = b.time; else hasil.push(b.time);
    lalu = k;
  }
  return hasil;
}
// index bar interval yang memuat cursor
export function indexCursor(ujung, cursor) {
  let lo = 0, hi = ujung.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ujung[m] < cursor) lo = m + 1; else hi = m; }
  return lo;
}
export function cursorMaju(ujung, cursor) {
  const i = indexCursor(ujung, cursor);
  if (ujung[i] > cursor) return ujung[i];
  return i + 1 < ujung.length ? ujung[i + 1] : null;
}
export function cursorMundur(ujung, cursor) {
  const i = indexCursor(ujung, cursor);
  return i > 1 ? ujung[i - 1] : null;
}
export const tanggalWIB = t => new Date((t + 7 * 3600) * 1000).toISOString().slice(0, 10);
export const tanggalTeks = t => new Date((t + 7 * 3600) * 1000).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

// ====================================================================================
// TRADING (adaptasi Tradingwise, MIT: replay-trading.js) - aturan IDX, long saja
// ====================================================================================
export const LEMBAR = 100, FEE_BELI = 0.0015, FEE_JUAL = 0.0025, MODAL_AWAL = 100000000;
export const rp = n => (n < -0.5 ? "-" : "") + "Rp" + Math.abs(Math.round(n)).toLocaleString("id-ID");
const harga = n => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 2 });
const kunciSesi = kode => "sw-replay-" + kode;

export function sesiBaru(modal = MODAL_AWAL) { return { v: 1, modal, kas: modal, posisi: null, riwayat: [], batas: 0 }; }
export function muatSesi(kode) {
  try {
    const s = JSON.parse(localStorage.getItem(kunciSesi(kode)));
    if (s && s.v === 1 && Number.isFinite(s.kas) && Array.isArray(s.riwayat)) return s;
  } catch (e) {}
  return sesiBaru();
}
function cekLot(lot) {
  const n = Number(lot);
  if (!Number.isInteger(n) || n < 1) throw new Error("Lot harus bilangan bulat, minimal 1");
  return n;
}
function cekLevel(tp, sl, kini) {
  if (tp != null && !(tp > kini)) throw new Error("TP harus di atas harga sekarang (" + harga(kini) + ")");
  if (sl != null && !(sl > 0 && sl < kini)) throw new Error("SL harus di bawah harga sekarang (" + harga(kini) + ")");
}
export function beli(s, { lot, kini, t, tp, sl }) {
  lot = cekLot(lot); cekLevel(tp, sl, kini);
  const nilai = lot * LEMBAR * kini, fee = Math.round(nilai * FEE_BELI), total = nilai + fee;
  if (total > s.kas) throw new Error("Saldo kurang: butuh " + rp(total) + " (termasuk fee " + rp(fee) + "), saldo " + rp(s.kas));
  const p = s.posisi;
  const lotBaru = (p ? p.lot : 0) + lot;
  const posisi = {
    lot: lotBaru,
    rata: ((p ? p.rata * p.lot : 0) + kini * lot) / lotBaru,
    modalBeli: (p ? p.modalBeli : 0) + total,
    tp: tp ?? p?.tp ?? null,
    sl: sl ?? p?.sl ?? null,
  };
  return { ...s, kas: s.kas - total, posisi, batas: Math.max(s.batas, t), riwayat: [...s.riwayat, { aksi: "BUY", lot, harga: kini, fee, pl: null, alasan: "Manual", t }] };
}
export function jual(s, { lot, kini, t, alasan = "Manual" }) {
  const p = s.posisi;
  if (!p) throw new Error("Tidak ada posisi untuk dijual (short selling tidak tersedia)");
  lot = cekLot(lot);
  if (lot > p.lot) throw new Error("Lot melebihi posisi (" + p.lot + " lot)");
  const nilai = lot * LEMBAR * kini, fee = Math.round(nilai * FEE_JUAL), bersih = nilai - fee;
  const modal = p.modalBeli * lot / p.lot;
  const sisa = p.lot - lot;
  return {
    ...s, kas: s.kas + bersih, batas: Math.max(s.batas, t),
    posisi: sisa ? { ...p, lot: sisa, modalBeli: p.modalBeli - modal } : null,
    riwayat: [...s.riwayat, { aksi: "SELL", lot, harga: kini, fee, pl: bersih - modal, alasan, t }],
  };
}
export function aturLevel(s, { tp, sl, kini, t }) {
  if (!s.posisi) throw new Error("Belum ada posisi");
  cekLevel(tp, sl, kini);
  return { ...s, batas: Math.max(s.batas, t), posisi: { ...s.posisi, tp, sl } };
}
// Jalankan TP/SL untuk bar HARIAN yang baru terbuka (sesudah s.batas, sampai cursor).
// Satu bar kena TP dan SL: SL yang dipakai, kecuali bar sudah dibuka di atas TP.
export function periksa(s, harian, cursor) {
  if (!s.posisi || cursor <= s.batas) return { sesi: s, kejadian: null };
  for (const b of harian) {
    if (b.time <= s.batas) continue;
    if (b.time > cursor) break;
    const { tp, sl, lot } = s.posisi;
    let kena = null;
    if (tp != null && b.open >= tp) kena = ["TP", tp];
    else if (sl != null && b.low <= sl) kena = ["SL", sl];
    else if (tp != null && b.high >= tp) kena = ["TP", tp];
    if (kena) {
      const sesi = jual(s, { lot, kini: kena[1], t: b.time, alasan: kena[0] });
      return { sesi, kejadian: kena[0] + " kena di " + harga(kena[1]) + " (" + tanggalTeks(b.time) + ")" };
    }
  }
  return { sesi: { ...s, batas: cursor }, kejadian: null };
}

// ====================================================================================
// DRAWING: DrawingManager turunan. Objek gambar yang punya titik sesudah cursor
// tidak digambar. Data gambar tidak disentuh sama sekali.
// ====================================================================================
export function managerReplay(Dasar, ambilBatas) {
  const bungkus = g => {
    if (!g || g.__replay) return;
    g.__replay = true;
    const sembunyi = () => {
      const batas = ambilBatas();
      if (batas == null) return false;
      const titik = g.anchors || g.points || g._anchors || [];
      return Array.from(titik).some(a => {
        const t = typeof a?.time === "number" ? a.time : a?.time ? Date.parse(typeof a.time === "string" ? a.time : a.time.year + "-" + String(a.time.month).padStart(2, "0") + "-" + String(a.time.day).padStart(2, "0")) / 1000 : null;
        return t != null && t > batas;
      });
    };
    ["paneViews", "priceAxisViews", "timeAxisViews", "priceAxisPaneViews", "timeAxisPaneViews", "autoscaleInfo", "hitTest"].forEach(k => {
      const asli = g[k];
      if (typeof asli === "function") g[k] = (...a) => sembunyi() ? (k === "autoscaleInfo" || k === "hitTest" ? null : []) : asli.apply(g, a);
    });
  };
  return class extends Dasar {
    addDrawing(g, ...sisa) { bungkus(g); return super.addDrawing(g, ...sisa); }
  };
}

// ====================================================================================
// TAMPILAN (ukuran, jarak, bentuk mengikuti tw-replay.css, Tradingwise MIT)
// ====================================================================================
const CSS = `
.rp-root{--bg:#131722;--raised:#1e222d;--text:#d1d4dc;--strong:#fff;--muted:#868993;--line:#2a2e39;--hover:#2a2e39;--up:#089981;--down:#f23645}
.rp-root.terang{--bg:#fff;--raised:#fff;--text:#131722;--strong:#131722;--muted:#787b86;--line:#e0e3eb;--hover:#f0f3fa}
.rp-root button{font:inherit;-webkit-tap-highlight-color:transparent}
.rp-root svg{width:16px;height:16px;flex:none}
.rp-back{position:fixed;inset:0;z-index:1199}
.rp-menu{position:fixed;z-index:1200;top:120px;left:50%;transform:translateX(-50%);width:min(300px,calc(100vw - 16px));background:var(--raised);color:var(--text);border:1px solid var(--line);border-radius:8px;box-shadow:0 12px 40px #0008;padding:6px;font-size:13px;box-sizing:border-box}
.rp-menu-head{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 6px;color:var(--strong)}
.rp-menu>button{display:flex;align-items:center;gap:10px;width:100%;min-height:36px;padding:6px 8px;background:none;border:0;border-radius:5px;color:inherit;text-align:left;cursor:pointer}
.rp-menu>button:active{background:var(--hover)}
.rp-x{display:grid;place-items:center;width:26px;height:26px;padding:0;background:none;border:0;border-radius:4px;color:var(--muted);cursor:pointer}
.rp-x svg{width:14px;height:14px}
.rp-date{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:4px 8px 8px 34px}
.rp-date input{flex:1 1 150px;min-width:0;height:30px;background:var(--bg);color:inherit;border:1px solid var(--line);border-radius:4px;padding:0 6px;color-scheme:dark;font-size:16px}
.rp-root.terang .rp-date input{color-scheme:light}
.rp-date small{width:100%;color:var(--muted);font-size:11px}
.rp-date small.rp-salah{color:var(--down);font-size:12px}
.rp-go{height:30px;padding:0 12px;border:0;border-radius:4px;background:#2962ff;color:#fff;font-weight:600}
.rp-cut{position:absolute;left:0;top:0;bottom:28px;z-index:30;cursor:crosshair;touch-action:none}
.rp-cut-gunting{position:absolute;transform:translate(-50%,-50%) rotate(-90deg);font-size:17px;line-height:1;color:#131722;pointer-events:none;z-index:2;text-shadow:0 0 4px #fff,0 0 4px #fff}
.rp-cut-line{position:absolute;top:0;bottom:0;width:0;border-left:2px solid #2962ff;pointer-events:none}
.rp-cut-shade{position:absolute;top:0;bottom:0;right:0;background:#2962ff14;pointer-events:none}
.rp-cut-tag{position:absolute;top:44px;transform:translateX(-50%);background:#2962ff;color:#fff;font-size:11px;padding:2px 6px;border-radius:3px;white-space:nowrap;pointer-events:none}
.rp-cut-hint{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:var(--raised);color:var(--text);border:1px solid #2962ff;border-radius:6px;padding:5px 10px;font-size:12px;white-space:nowrap}
.rp-cut-hint button{background:none;border:0;color:#5b8cff;font-weight:600;padding:4px 0 4px 6px}
.rp-bar{position:absolute;left:50%;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:2px;max-width:calc(100% - 12px);padding:3px;background:var(--raised);color:var(--text);border:1px solid var(--line);border-radius:8px;box-shadow:0 12px 40px #0006;font-size:12px;white-space:nowrap}
.rp-btn{display:inline-flex;align-items:center;justify-content:center;min-width:30px;height:32px;padding:0 4px;background:none;border:0;border-radius:5px;color:inherit;font-weight:600;cursor:pointer;flex:none}
.rp-btn:disabled{opacity:.4}
.rp-btn.on{color:#5b8cff}
.rp-speed{min-width:44px;height:44px;border:1px solid var(--line)}
.rp-kec-head{display:flex;align-items:center;justify-content:space-between;padding:0 0 4px 6px;color:var(--strong)}
.rp-kec-head .rp-x{width:44px;height:44px}
.rp-kec{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px}
.rp-kec button{min-height:48px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:inherit;font-size:15px;font-weight:600}
.rp-kec button.on{background:#2962ff;border-color:#2962ff;color:#fff}
.rp-clock.rp-selesai{color:#ff9800;font-weight:700}
.rp-keluar{min-width:64px;height:44px;padding:0 10px;border:0;border-radius:6px;background:#f23645;color:#fff;font-weight:700;flex:none}
.rp-done{position:absolute;left:50%;transform:translateX(-50%);z-index:40;white-space:nowrap;background:var(--raised);color:var(--text);border:1px solid #ff9800;border-radius:6px;padding:5px 10px;font-size:12px}
.rp-clock{color:var(--muted);font-variant-numeric:tabular-nums;font-size:10px;line-height:1.1;text-align:center;min-width:62px}
.rp-trade{position:fixed;z-index:70;width:min(272px,calc(100vw - 8px));max-height:min(52vh,430px);display:flex;flex-direction:column;background:var(--raised);color:var(--text);border:1px solid var(--line);border-radius:8px;box-shadow:0 12px 40px #0008;font-size:12px;user-select:none}
.rp-head{display:flex;align-items:center;gap:6px;padding:4px 4px 4px 8px;cursor:move;touch-action:none;border-bottom:1px solid var(--line)}
.rp-head b{color:var(--strong)}
.rp-bal{margin-left:auto;color:var(--muted);font-variant-numeric:tabular-nums}
.rp-body{padding:6px;display:grid;gap:6px;overflow-y:auto;overscroll-behavior:contain}
.rp-row{display:flex;gap:6px;align-items:stretch}
.rp-main>button{flex:1 1 0;display:grid;gap:1px;padding:4px 2px;border:0;border-radius:5px;color:#fff;cursor:pointer;min-height:42px}
.rp-main>button span{font-size:11px;font-weight:700;letter-spacing:.5px}
.rp-sell{background:#f23645}.rp-buy{background:#2962ff}
.rp-main>button:disabled,.rp-flat:disabled{opacity:.4}
.rp-lot{display:grid;gap:2px;width:68px;flex:none;text-align:center;color:var(--muted);font-size:10px}
.rp-trade input{width:100%;min-width:0;height:28px;box-sizing:border-box;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:4px;padding:0 5px;font:inherit;font-size:16px;user-select:text}
.rp-lot input{text-align:center}
.rp-levels label{flex:1 1 0;display:flex;align-items:center;gap:4px;color:var(--muted);min-width:0}
.rp-flat{min-height:30px;border:1px solid var(--line);border-radius:4px;background:var(--bg);color:var(--text);font-weight:600}
.rp-foot{display:flex;flex-wrap:wrap;gap:4px 10px;color:var(--muted);font-variant-numeric:tabular-nums}
.rp-foot b{color:var(--text)}
.rp-pos{border:1px solid var(--line);border-radius:5px;padding:5px 6px;display:grid;gap:2px}
.rp-up{color:var(--up)}.rp-down{color:var(--down)}
.rp-lock{border:1px solid #ff9800;border-radius:5px;padding:5px 6px}
.rp-err{color:var(--down)}
.rp-hist{display:grid;gap:3px;border-top:1px solid var(--line);padding-top:5px;font-variant-numeric:tabular-nums}
.rp-toast{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:41;width:max-content;max-width:calc(100% - 16px);background:var(--raised);color:var(--text);border:1px solid #2962ff;border-radius:6px;padding:6px 10px;font-size:12px;box-sizing:border-box;pointer-events:none}
@media (max-width:760px){
 .rp-menu{top:auto;bottom:0;left:0;transform:none;width:100%;border-radius:12px 12px 0 0;padding:8px 8px calc(10px + env(safe-area-inset-bottom))}
 .rp-menu>button{min-height:44px}
}
`;

const Ikon = ({ d, isi }) => <svg viewBox="0 0 16 16" aria-hidden="true" fill={isi ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
export const IKON = {
  replay: "M8 3L2 8l6 5zM14 3L8 8l6 5z",
  tutup: "M4 4l8 8M12 4l-8 8",
  pilih: "M8 1v14M5 4h6M5 12h6",
  tanggal: "M3 4h10v10H3zM3 7h10M6 2v3M10 2v3",
  awal: "M6 4L3 7l3 3M3 7h6a4 4 0 010 8H7",
  acak: "M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5z",
  play: "M5 3l8 5-8 5z",
  jeda: "M4 3h3v10H4zM9 3h3v10H9z",
  maju: "M3 3l7 5-7 5zM11 3h2v10h-2z",
  mundur: "M13 3L6 8l7 5zM3 3h2v10H3z",
};

function Menu({ tutup, pilih, mulaiTanggal, rentang, aktifReplay, keluar }) {
  const [bukaTanggal, setBukaTanggal] = useState(false);
  const [tgl, setTgl] = useState("");
  const [salah, setSalah] = useState("");
  return (<>
    <div className="rp-back" onClick={tutup} />
    <div className="rp-menu" role="menu" aria-label="Mulai Bar Replay">
      <div className="rp-menu-head"><b>Bar Replay</b><button className="rp-x" aria-label="Tutup" onClick={tutup}><Ikon d={IKON.tutup} /></button></div>
      <button onClick={() => pilih("bar")}><Ikon d={IKON.pilih} /><span>Pilih bar</span></button>
      <button onClick={() => setBukaTanggal(!bukaTanggal)}><Ikon d={IKON.tanggal} /><span>Pilih tanggal...</span></button>
      {bukaTanggal && <div className="rp-date">
        <input type="date" aria-label="Tanggal mulai" value={tgl} min={rentang[0]} max={rentang[1]} onChange={e => { setTgl(e.target.value); setSalah(""); }} />
        <button className="rp-go" onClick={() => setSalah(mulaiTanggal(tgl) || "")}>Mulai</button>
        {salah ? <small className="rp-salah">{salah}</small> : <small>Data tersedia {rentang[0]} s/d {rentang[1]}</small>}
      </div>}
      <button onClick={() => pilih("awal")}><Ikon d={IKON.awal} /><span>Pilih tanggal pertama yang tersedia</span></button>
      <button onClick={() => pilih("acak")}><Ikon d={IKON.acak} /><span>Bar acak</span></button>
      {aktifReplay && <button style={{ color: "var(--down)" }} onClick={keluar}><Ikon d={IKON.tutup} /><span>Keluar dari replay</span></button>}
    </div>
  </>);
}

// garis potong "Pilih bar": geser jari lalu angkat, atau cukup tap
function Potong({ chart, bars, onPilih, batal }) {
  const [titik, setTitik] = useState(null);
  const lebarSkala = chart.priceScale("right").width();
  const baca = e => {
    const r = e.currentTarget.getBoundingClientRect();
    const lg = chart.timeScale().coordinateToLogical(e.clientX - r.left);
    if (lg == null) return null;
    const i = Math.max(0, Math.min(bars.length - 1, Math.round(lg)));
    return { i, x: chart.timeScale().logicalToCoordinate(i) ?? e.clientX - r.left, y: e.clientY - r.top };
  };
  return (
    <div className="rp-cut" style={{ right: lebarSkala }}
      onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); setTitik(baca(e)); }}
      onPointerMove={e => setTitik(baca(e))}
      onPointerUp={e => { const p = baca(e); if (p) onPilih(p.i); }}>
      {titik && <>
        <div className="rp-cut-shade" style={{ left: titik.x }} />
        <div className="rp-cut-line" style={{ left: titik.x }} />
          <div className="rp-cut-gunting" style={{ left: titik.x, top: titik.y ?? "50%" }}>✂</div>
        <div className="rp-cut-tag" style={{ left: titik.x }}>{bars[titik.i] && tanggalTeks(bars[titik.i].time)}</div>
      </>}
      <div className="rp-cut-hint" onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()}>Klik untuk memotong bar · <button onClick={batal}>Batal</button></div>
    </div>
  );
}

// jarak bar dari dasar chart supaya tidak tertutup menu bawah web / tepi layar
function useDasarAman(jangkar) {
  const [bawah, setBawah] = useState(30);
  useEffect(() => {
    const hitung = () => {
      const el = jangkar.current?.offsetParent;
      if (!el) return;
      const r = el.getBoundingClientRect();
      let tinggi = window.visualViewport?.height || window.innerHeight;
      // cari menu fixed/sticky yang menempel di dasar layar
      for (let n of document.elementsFromPoint(window.innerWidth / 2, tinggi - 3)) {
        if (el.contains(n)) continue;
        while (n && n !== document.body && !/fixed|sticky/.test(getComputedStyle(n).position)) n = n.parentElement;
        if (n && n !== document.body) {
          const m = n.getBoundingClientRect();
          if (m.height < tinggi / 3) { tinggi = m.top; break; }
        }
      }
      setBawah(Math.round(Math.max(30, Math.min(r.height - 48, r.bottom - tinggi + 8))));
    };
    hitung();
    const jam = setInterval(hitung, 600);
    window.addEventListener("scroll", hitung, true);
    window.addEventListener("resize", hitung);
    return () => { clearInterval(jam); window.removeEventListener("scroll", hitung, true); window.removeEventListener("resize", hitung); };
  }, []);
  return bawah;
}

function Kontrol({ r }) {
  const jangkar = useRef(null);
  const bawah = useDasarAman(jangkar);
  const [pilihKec, setPilihKec] = useState(false);
  return (<>
    {r.selesai && <div className="rp-done" role="status" style={{ bottom: bawah + 58 }}>Replay selesai, sudah di bar terakhir</div>}
    <div ref={jangkar} className="rp-bar" style={{ bottom: bawah }} role="toolbar" aria-label="Kontrol Bar Replay">
      <button className="rp-btn" aria-label="Pilih bar ulang" onClick={r.pilihBar}><Ikon d={IKON.pilih} /></button>
      <button className="rp-btn" aria-label="Mundur 1 bar" onClick={() => { r.jeda(); r.mundur(); }}><Ikon d={IKON.mundur} isi /></button>
      <button className="rp-btn" aria-label={r.main ? "Jeda" : "Putar"} onClick={r.putar} disabled={r.selesai}><Ikon d={r.main ? IKON.jeda : IKON.play} isi /></button>
      <button className="rp-btn" aria-label="Maju 1 bar" disabled={r.selesai} onClick={() => { r.jeda(); r.maju(); }}><Ikon d={IKON.maju} isi /></button>
      <button className="rp-btn rp-speed" aria-label="Kecepatan" aria-haspopup="dialog" onClick={() => setPilihKec(true)}>{r.kecepatan}x</button>
      <span className={"rp-clock" + (r.selesai ? " rp-selesai" : "")}>{tanggalTeks(r.cursor)}<br />{r.selesai ? "selesai" : "tutup"}</span>
      <button className={"rp-btn" + (r.panel ? " on" : "")} aria-label="Panel trading" onClick={() => r.setPanel(!r.panel)}>$</button>
      {r.selesai
        ? <button className="rp-keluar" onClick={r.keluar}>Keluar</button>
        : <button className="rp-btn" aria-label="Keluar replay" onClick={r.keluar}><Ikon d={IKON.tutup} /></button>}
    </div>
    {pilihKec && <>
      <div className="rp-back" onClick={() => setPilihKec(false)} />
      <div className="rp-menu" role="dialog" aria-label="Kecepatan replay">
        <div className="rp-kec-head"><b>Kecepatan (bar per detik)</b><button className="rp-x" aria-label="Tutup" onClick={() => setPilihKec(false)}><Ikon d={IKON.tutup} /></button></div>
        <div className="rp-kec">
          {KECEPATAN.map(k => <button key={k} className={k === r.kecepatan ? "on" : ""} aria-pressed={k === r.kecepatan} onClick={() => { r.setKecepatan(k); setPilihKec(false); }}>{k}x</button>)}
        </div>
      </div>
    </>}
  </>);
}

const angka = s => { const t = String(s).replace(/\./g, "").replace(",", ".").trim(); return t === "" ? null : Number(t); };

function Panel({ r, kode }) {
  const s = r.sesi, p = s.posisi, kini = r.hargaKini;
  const [lot, setLot] = useState("1");
  const [tp, setTp] = useState("");
  const [sl, setSl] = useState("");
  const [modal, setModal] = useState(String(s.modal));
  const [salah, setSalah] = useState("");
  const [ciut, setCiut] = useState(false);
  const [pos, setPos] = useState(() => {
    const k = r.kotak();
    return { x: (k?.left || 0) + 6, y: Math.max(4, (k?.top || 0) + 6) };
  });
  const geser = useRef(null);
  const jepit = (x, y) => ({ x: Math.max(4, Math.min(window.innerWidth - 276, x)), y: Math.max(4, Math.min(window.innerHeight - 60, y)) });
  // kosongkan isian TP/SL setiap posisi berubah jadi ada/tidak ada
  useEffect(() => { setTp(p?.tp != null ? String(p.tp).replace(".", ",") : ""); setSl(p?.sl != null ? String(p.sl).replace(".", ",") : ""); }, [!!p, p?.tp, p?.sl]);
  useEffect(() => { setModal(String(s.modal)); }, [s.modal]);

  const kunci = r.cursor < s.batas;
  const coba = fn => { try { r.jeda(); fn(); setSalah(""); } catch (e) { setSalah(e.message); } };
  const nilai = p ? p.lot * LEMBAR * kini : 0;
  const ekuitas = s.kas + nilai;
  const untung = p ? nilai - p.modalBeli : 0;
  const perkiraan = Number(lot) > 0 ? Number(lot) * LEMBAR * kini : 0;
  const awas = x => x >= 0 ? "rp-up" : "rp-down";

  return (
    <div className="rp-trade" role="dialog" aria-label="Replay Trading" style={{ left: pos.x, top: pos.y }}>
      <div className="rp-head"
        onPointerDown={e => { if (e.target.closest("button")) return; e.currentTarget.setPointerCapture?.(e.pointerId); geser.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; }}
        onPointerMove={e => { if (geser.current) setPos(jepit(e.clientX - geser.current.x, e.clientY - geser.current.y)); }}
        onPointerUp={() => { geser.current = null; }} onPointerCancel={() => { geser.current = null; }}>
        <b>Replay Trading</b><span className="rp-bal">{kode} {harga(kini)}</span>
        <button className="rp-x" aria-label="Ciutkan" onClick={() => setCiut(!ciut)}><Ikon d={ciut ? "M4 10l4-4 4 4" : "M4 6l4 4 4-4"} /></button>
        <button className="rp-x" aria-label="Tutup panel" onClick={() => r.setPanel(false)}><Ikon d={IKON.tutup} /></button>
      </div>
      {!ciut && <div className="rp-body">
        <div className="rp-foot"><span>Saldo <b>{rp(s.kas)}</b></span><span>Ekuitas <b>{rp(ekuitas)}</b></span></div>
        {kunci && <div className="rp-lock">Transaksi dikunci: kamu mundur sebelum {tanggalTeks(s.batas)}. Maju sampai tanggal itu, atau reset sesi.</div>}
        <div className="rp-row rp-main">
          <button className="rp-sell" disabled={kunci} onClick={() => coba(() => r.jual(lot))}><span>SELL</span><b>{harga(kini)}</b></button>
          <label className="rp-lot"><span>Lot</span><input inputMode="numeric" value={lot} onChange={e => setLot(e.target.value.replace(/\D/g, ""))} /></label>
          <button className="rp-buy" disabled={kunci} onClick={() => coba(() => r.beli(lot, angka(tp), angka(sl)))}><span>BUY</span><b>{harga(kini)}</b></button>
        </div>
        <div className="rp-row rp-levels">
          <label>TP <input inputMode="decimal" placeholder="opsional" value={tp} onChange={e => setTp(e.target.value)} /></label>
          <label>SL <input inputMode="decimal" placeholder="opsional" value={sl} onChange={e => setSl(e.target.value)} /></label>
        </div>
        {salah && <div className="rp-err" role="alert">{salah}</div>}
        <div className="rp-foot"><span>Fee beli 0,15%: <b>{rp(perkiraan * FEE_BELI)}</b></span><span>Fee jual 0,25%: <b>{rp(perkiraan * FEE_JUAL)}</b></span></div>
        {p ? <div className="rp-pos">
          <div><b>{p.lot} lot</b> · rata-rata {harga(p.rata)} · kini {harga(kini)}</div>
          <div className={awas(untung)}>{untung >= 0 ? "+" : ""}{rp(untung)} ({untung >= 0 ? "+" : ""}{(untung / p.modalBeli * 100).toFixed(2).replace(".", ",")}%)</div>
          <button className="rp-flat" disabled={kunci} onClick={() => coba(() => r.atur(angka(tp), angka(sl)))}>Simpan TP/SL</button>
          <button className="rp-flat" disabled={kunci} onClick={() => coba(() => r.jual(p.lot))}>Jual semua</button>
        </div> : <div className="rp-foot">Belum ada posisi</div>}
        {!s.riwayat.length && <div className="rp-row rp-levels">
          <label>Modal <input inputMode="numeric" value={modal ? Number(modal).toLocaleString("id-ID") : ""} onChange={e => setModal(e.target.value.replace(/\D/g, ""))} /></label>
          <button className="rp-flat" onClick={() => coba(() => r.setModal(Number(modal)))}>Pakai</button>
        </div>}
        {s.riwayat.length > 0 && <div className="rp-hist">
          <b>Riwayat</b>
          {s.riwayat.slice().reverse().map((h, i) => <div key={i}>
            <span className={h.aksi === "BUY" ? "rp-up" : "rp-down"}>{h.aksi}</span> {h.lot} lot @ {harga(h.harga)} · {tanggalTeks(h.t)} · {h.alasan} · fee {rp(h.fee)}
            {h.pl != null && <span className={awas(h.pl)}> · {h.pl >= 0 ? "+" : ""}{rp(h.pl)}</span>}
          </div>)}
        </div>}
        <button className="rp-flat" onClick={() => { if (confirm("Reset sesi " + kode + "? Posisi dan riwayat dihapus.")) { r.reset(); setSalah(""); } }}>Reset sesi</button>
      </div>}
    </div>
  );
}

// ====================================================================================
// CONTROLLER (adaptasi Tradingwise, MIT: replay-ui.js)
// api.current diisi ChartTV: { data(), tampilkan(cursor, opsi), kotak() }
// ====================================================================================
export function useReplay({ api, kode, tf }) {
  const posisi = useRef(null);        // { kode, cursor } saat replay jalan
  const zoom = useRef(null);
  const sesiRef = useRef(null);
  const [, setVersi] = useState(0);
  const segar = () => setVersi(v => v + 1);
  const [menu, setMenu] = useState(false);
  const [memilih, setMemilih] = useState(false);
  const [main, setMainState] = useState(false);
  const mainRef = useRef(false);
  const setMain = v => { mainRef.current = v; setMainState(v); };
  const [kecepatan, setKecepatan] = useState(1);
  const [panel, setPanel] = useState(false);
  const [pesan, setPesan] = useState("");

  const aktif = !!posisi.current && posisi.current.kode === kode;
  const cursor = aktif ? posisi.current.cursor : null;
  const sesi = () => {
    if (sesiRef.current?.kode !== kode) sesiRef.current = { kode, data: muatSesi(kode) };
    return sesiRef.current.data;
  };
  const simpan = data => {
    sesiRef.current = { kode, data };
    try { localStorage.setItem(kunciSesi(kode), JSON.stringify(data)); } catch (e) { setPesan("Sesi gagal disimpan (penyimpanan penuh)"); }
    segar();
  };
  useEffect(() => { if (!pesan) return; const t = setTimeout(() => setPesan(""), 4000); return () => clearTimeout(t); }, [pesan]);
  useEffect(() => { setMemilih(false); setMenu(false); setMain(false); if (!posisi.current) zoom.current = null; }, [kode, tf]);

  const data = () => api.current.data();

  // pindah cursor: potong data, hitung ulang indikator, lalu cek TP/SL
  function pindah(t, opsi) {
    const d = data();
    if (!d) return;
    posisi.current = { kode, cursor: t };
    api.current.tampilkan(t, opsi);
    const hasil = periksa(sesi(), d.harian, t);
    if (hasil.sesi !== sesi()) simpan(hasil.sesi); else segar();
    if (hasil.kejadian) setPesan(hasil.kejadian);
  }
  function mulai(t, catatan) {
    const d = data();
    if (!d) return;
    if (!zoom.current) zoom.current = { tf, rentang: d.chart.timeScale().getVisibleLogicalRange() };
    setMenu(false); setMemilih(false); setMain(false);
    if (catatan) setPesan(catatan);
    pindah(t, { fokus: true });
  }
  function keluar() {
    const z = zoom.current;
    zoom.current = null; posisi.current = null;
    setMain(false); setMemilih(false); setMenu(false); setPanel(false); setPesan("");
    api.current.tampilkan(null, { rentang: z && z.tf === tf ? z.rentang : null });
    segar();
  }
  // dipanggil ChartTV saat ticker berganti
  function lepas() {
    zoom.current = null; posisi.current = null;
    setMain(false); setMemilih(false); setMenu(false); setPanel(false); setPesan("");
  }

  function siap() {
    const d = data();
    if (!d) { setPesan("Chart belum siap"); return null; }
    const ujung = ujungBar(d.harian, tf);
    if (ujung.length < 20) { setPesan("Data kurang untuk replay (minimal 20 bar)"); setMenu(false); return null; }
    return { d, ujung };
  }
  // bar pertama yang cukup untuk indikator: periode terbesar di setelan, minimal 200 bar
  function pemanasan(n) {
    let perlu = 200;
    try {
      const semua = JSON.parse(localStorage.getItem("swSetelanTV")) || {};
      Object.values(semua).forEach(o => Object.values(o || {}).forEach(v => { if (Number.isInteger(v) && v > perlu && v <= 1000) perlu = v; }));
    } catch (e) {}
    return Math.min(perlu, Math.floor(n / 2));
  }
  function pilihBar() {
    if (!siap()) return;
    setMenu(false); setMain(false);
    if (!zoom.current) zoom.current = { tf, rentang: data().chart.timeScale().getVisibleLogicalRange() };
    if (aktif) api.current.tampilkan(null, { tetap: true });
    setMemilih(true);
  }
  function batalPilih() {
    setMemilih(false);
    if (aktif) api.current.tampilkan(cursor, { fokus: true }); else zoom.current = null;
  }
  function pilih(jenis) {
    if (jenis === "bar") return pilihBar();
    const s = siap(); if (!s) return;
    const n = s.ujung.length, awal = pemanasan(n);
    if (jenis === "awal") return mulai(s.ujung[awal - 1], awal < 200 ? "Riwayat pendek: hanya " + awal + " bar pemanasan indikator" : "");
    // acak: sisakan minimal 30 bar (atau seperempat data) untuk dimainkan
    const sisa = Math.min(30, Math.floor(n / 4));
    const lo = awal - 1, hi = Math.max(lo, n - 1 - sisa);
    mulai(s.ujung[lo + Math.floor(Math.random() * (hi - lo + 1))]);
  }
  function mulaiTanggal(tgl) {
    if (!tgl) return "Pilih tanggal dulu";
    const s = siap(); if (!s) return "Data belum cukup";
    const h = s.d.harian, dari = tanggalWIB(h[0].time), sampai = tanggalWIB(h[h.length - 1].time);
    if (tgl < dari || tgl > sampai) return "Di luar data. Pilih antara " + dari + " dan " + sampai;
    mulai(h.find(b => tanggalWIB(b.time) >= tgl).time);
    return "";
  }

  function maju() {
    const d = data(); if (!d || !aktif) return false;
    const t = cursorMaju(ujungBar(d.harian, tf), posisi.current.cursor);
    if (t == null) { setPesan("Sudah di bar terakhir"); setMain(false); return false; }
    pindah(t, {});
    return cursorMaju(ujungBar(d.harian, tf), t) != null;
  }
  function mundur() {
    const d = data(); if (!d || !aktif) return;
    const t = cursorMundur(ujungBar(d.harian, tf), posisi.current.cursor);
    if (t == null) { setPesan("Sudah di bar paling awal"); return; }
    pindah(t, {});
  }
  const majuRef = useRef(maju);
  majuRef.current = maju;
  useEffect(() => {
    if (!main) return;
    let jam, hidup = true;
    const jalan = () => {
      if (!mainRef.current) return;
      const mulaiMs = performance.now();
      if (!majuRef.current()) { setMain(false); return; }
      if (hidup) jam = setTimeout(jalan, Math.max(16, 1000 / kecepatan - (performance.now() - mulaiMs)));
    };
    jam = setTimeout(jalan, 1000 / kecepatan);
    return () => { hidup = false; clearTimeout(jam); };
  }, [main, kecepatan]);

  const d = api.current?.data?.();
  const bagian = aktif && d ? potong(d.harian, cursor) : null;
  // harga transaksi = close HARIAN asli (bukan Heikin Ashi)
  const hargaKini = bagian?.length ? bagian[bagian.length - 1].close : null;
  const dasar = () => ({ kini: hargaKini, t: cursor });
  const pastikan = () => { if (hargaKini == null) throw new Error("Chart belum siap"); if (cursor < sesi().batas) throw new Error("Transaksi dikunci di posisi mundur"); };

  const selesai = !!(aktif && d && cursorMaju(ujungBar(d.harian, tf), cursor) == null);

  return {
    selesai, aktif, cursor, menu, setMenu, memilih, main, kecepatan, setKecepatan, panel, setPanel: v => { if (v) setMain(false); setPanel(v); }, pesan,
    sesi: aktif ? sesi() : null, hargaKini, posisiRef: posisi,
    keluar, lepas, pilih, pilihBar, batalPilih, mulai, mulaiTanggal, maju, mundur,
    jeda: () => setMain(false),
    putar: () => {
      if (!main && d && cursorMaju(ujungBar(d.harian, tf), cursor) == null) return setPesan("Sudah di bar terakhir");
      setMain(!main);
    },
    kotak: () => api.current.kotak(),
    rentangTanggal: d ? [tanggalWIB(d.harian[0].time), tanggalWIB(d.harian[d.harian.length - 1].time)] : ["-", "-"],
    pilihIndex: i => { const s = siap(); if (s) mulai(s.ujung[Math.max(1, i)]); },
    beli: (lot, tp, sl) => { pastikan(); simpan(beli(sesi(), { lot, tp, sl, ...dasar() })); },
    jual: lot => { pastikan(); simpan(jual(sesi(), { lot, ...dasar() })); },
    atur: (tp, sl) => { pastikan(); simpan(aturLevel(sesi(), { tp, sl, ...dasar() })); },
    setModal: n => { if (sesi().riwayat.length) throw new Error("Modal hanya bisa diubah sebelum transaksi pertama"); if (!(n >= 100000)) throw new Error("Modal minimal Rp100.000"); simpan(sesiBaru(n)); },
    reset: () => { try { localStorage.removeItem(kunciSesi(kode)); } catch (e) {} sesiRef.current = { kode, data: sesiBaru() }; segar(); },
  };
}

// lapisan di atas chart + sheet + panel
export function ReplayLapisan({ r, api, kode, terang, siapData }) {
  const d = api.current?.data?.();
  const p = r.aktif && !r.memilih ? r.sesi.posisi : null;
  // garis harga rata-rata, TP, SL
  useEffect(() => {
    const seri = api.current?.data?.()?.candle;
    if (!seri || !p) return;
    const garis = [["Rata-rata", p.rata, "#2962ff", 2], ["TP", p.tp, "#089981", 0], ["SL", p.sl, "#f23645", 0]]
      .filter(g => g[1] != null)
      .map(([title, price, color, lineStyle]) => seri.createPriceLine({ title, price, color, lineStyle, lineWidth: 1, axisLabelVisible: true }));
    return () => garis.forEach(g => { try { seri.removePriceLine(g); } catch (e) {} });
  }, [p?.rata, p?.tp, p?.sl, siapData, !!p]);
  return (
    <div className={"rp-root" + (terang ? " terang" : "")}>
      <style>{CSS}</style>
      {r.pesan && <div className="rp-toast" role="status">{r.pesan}</div>}
      {r.memilih && d && <Potong chart={d.chart} bars={d.bars} onPilih={r.pilihIndex} batal={r.batalPilih} />}
      {r.aktif && !r.memilih && <Kontrol r={r} />}
      {r.menu && <Menu tutup={() => r.setMenu(false)} pilih={r.pilih} mulaiTanggal={r.mulaiTanggal} rentang={r.rentangTanggal} aktifReplay={r.aktif} keluar={r.keluar} />}
      {r.aktif && !r.memilih && r.panel && r.hargaKini != null && <Panel key={kode} r={r} kode={kode} />}
    </div>
  );
}
