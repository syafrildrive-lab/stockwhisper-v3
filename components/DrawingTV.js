"use client";
// Pola crosshair (kursor gaya trackpad, langkah, snap), bottom sheet, dan toolbar pilihan diadaptasi dari
// Tradingwise (github.com/Nipzy12/Tradingwise), lisensi MIT. Mesin gambar: lightweight-charts-drawing.
import { useEffect, useRef, useState } from "react";
import { buildNewDrawing, defaultStyleFor, OVERLAY_SPECS } from "lightweight-charts-drawing";

const baca = (k, kosong) => { try { return JSON.parse(localStorage.getItem(k)) ?? kosong; } catch (e) { return kosong; } };
const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

export function pasangGambar(DrawingManager, chart, series, bars, kode, tf) {
  const kunci = "sw-draw-" + kode, draf = { on: false, id: null };
  const m = new DrawingManager(chart, series, { bars: () => bars, clampToPane: true, secondFingerPinch: true, touchHitTolerance: 22 });
  try { const s = localStorage.getItem(kunci); if (s) m.importJSON(s); } catch (e) {}
  m.setInterval(/^\d/.test(tf) ? tf : "1" + tf);
  // selama pratinjau (draf) belum jadi, jangan disimpan
  const simpan = () => { if (!draf.on) try { localStorage.setItem(kunci, m.exportJSON()); } catch (e) {} };
  const lepas = [m.on("change", simpan), m.on("gestureEnd", simpan)];
  return { m, chart, series, bars, draf, hapus: () => { lepas.forEach(f => f()); m.destroy(); } };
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

  useEffect(() => {
    setAlat(null); setSel(null); setTeks(null); setTitik([]); jari.current = null;
    if (!g) return;
    const ulang = () => segarkan(n => n + 1);
    g.m.setDrawingsVisible(tampil.current);
    const lepas = [g.m.on("selection", ids => setSel(ids[0] || null)), g.m.on("change", ulang), g.m.on("gestureEnd", ulang), g.m.on("textEdit", d => setTeks({ id: d.id, teks: d.text || "" }))];
    g.chart.timeScale().subscribeVisibleLogicalRangeChange(ulang);
    return () => { lepas.forEach(f => f()); try { g.chart.timeScale().unsubscribeVisibleLogicalRangeChange(ulang); } catch (e) {} };
  }, [g]);
  useEffect(() => { g?.m.setMagnet(magnet); tulis("sw-draw-magnet", magnet); }, [g, magnet]);

  // posisi layar -> {time, price}, x menempel ke bar; magnet menempel ke OHLC
  function titikDi(p) {
    const { chart, series, bars } = g, ts = chart.timeScale(), n = bars.length;
    const i = Math.round(ts.coordinateToLogical(p.x) ?? n - 1);
    const jarak = n > 1 ? bars[n - 1].time - bars[n - 2].time : 86400;
    const time = i < 0 ? bars[0].time + i * jarak : i < n ? bars[i].time : bars[n - 1].time + (i - n + 1) * jarak;
    let y = p.y, price = series.coordinateToPrice(y);
    if (magnet !== "off" && bars[i]) {
      const dekat = [bars[i].open, bars[i].high, bars[i].low, bars[i].close].map(v => ({ v, y: series.priceToCoordinate(v) })).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0];
      if (magnet === "strong" || Math.abs(dekat.y - p.y) <= 14) { price = dekat.v; y = dekat.y; }
    }
    return { x: ts.logicalToCoordinate(i) ?? p.x, y, pt: { time, price } };
  }
  const jumlah = k => OVERLAY_SPECS[k].pointCount;
  function baru(k, pts) {
    const nd = buildNewDrawing(k, pts);
    return nd && { ...nd, style: { ...defaultStyleFor(k), ...nd.style, ...baca("sw-draw-default", {})[k] } };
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
    else { g.draf.on = true; g.draf.id = g.m.add(nd); }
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

  const d = sel && !alat && m.drawingsVisible() ? m.get(sel) : null;
  let atas = 4;
  if (d) {
    const ys = d.points.map(p => g.series.priceToCoordinate(p.price)).filter(v => v != null);
    const H = g.chart.panes()[0].getHeight();
    if (ys.length) { atas = Math.min(...ys) - 100; if (atas < 4) atas = Math.max(...ys) + 24; if (atas > H - 90 || atas < 4) atas = 4; }
  }
  const s = d?.style || {};
  const ubah = patch => m.update({ ...d, style: { ...s, ...patch } });
  const warnai = w => ubah({ color: w, textColor: w, ...(BENTUK.includes(d.kind) ? { backgroundColor: w } : {}), ...(s.levels ? { levels: s.levels.map(l => ({ ...l, color: w })) } : {}) });
  const kanan = s.extendRight ?? ["ray", "extended-line"].includes(d?.kind), kiri = s.extendLeft ?? d?.kind === "extended-line";

  return (<>
    {kursor && (<>
      <div onPointerDown={mulaiJari} onPointerMove={gerakJari} onPointerUp={lepasJari} onPointerCancel={() => { jari.current = null; }} style={{ position: "absolute", inset: 0, zIndex: 35, touchAction: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: kursor.x, top: 0, height: g.chart.panes()[0].getHeight(), borderLeft: "1px dashed #2962ff" }} />
        <div style={{ position: "absolute", top: kursor.y, left: 0, width: g.chart.timeScale().width(), borderTop: "1px dashed #2962ff" }} />
        <div style={{ position: "absolute", left: kursor.x - 6, top: kursor.y - 6, width: 8, height: 8, borderRadius: 8, border: "2px solid #2962ff", background: latar }} />
      </div>
      <div style={{ position: "absolute", top: 4, left: 4, right: 4, zIndex: 36, display: "flex", alignItems: "center", gap: 8, padding: "4px 8px", borderRadius: 8, background: latar, color: huruf, border: "1px solid #2962ff", fontSize: 12 }}>
        <b style={{ whiteSpace: "nowrap" }}>{Math.min(total, titik.length * 2 + (geser ? 2 : 1))} dari {total}</b>
        <span style={{ flex: 1 }}>{panduan}</span>
        <button aria-label="Batal" onClick={batal} style={tombol()}>✕</button>
      </div>
    </>)}

    {d && (
      <div style={{ position: "absolute", top: atas, left: 4, right: 4, zIndex: 36, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 2, padding: 4, borderRadius: 8, background: latar, color: huruf, border: `1px solid ${tepi}`, boxShadow: "0 4px 16px rgba(0,0,0,.35)" }}>
        <div style={{ display: "flex", gap: 5, width: "100%", justifyContent: "center", padding: 2 }}>
          {WARNA.map(w => <button key={w} aria-label={"Warna " + w} onClick={() => warnai(w)} style={{ width: 24, height: 24, padding: 0, borderRadius: 6, background: w, border: s.color === w ? "2px solid #2962ff" : `1px solid ${tepi}` }} />)}
        </div>
        {d.kind !== "text" && <>
          {[1, 2, 3, 4].map(n => <button key={n} onClick={() => ubah({ width: n })} style={tombol(s.width === n)}>{n}px</button>)}
          {[["solid", "───"], ["dashed", "- - -"], ["dotted", "·····"]].map(([v, l]) => <button key={v} aria-label={v} onClick={() => ubah({ lineStyle: v })} style={tombol(s.lineStyle === v)}>{l}</button>)}
        </>}
        {BENTUK.includes(d.kind) && <button onClick={() => ubah({ fillBackground: !s.fillBackground })} style={tombol(s.fillBackground)}>Isi</button>}
        {BISA_PANJANG.includes(d.kind) && <>
          <button onClick={() => ubah({ extendLeft: !kiri })} style={tombol(kiri)}>⟵ Kiri</button>
          <button onClick={() => ubah({ extendRight: !kanan })} style={tombol(kanan)}>Kanan ⟶</button>
        </>}
        {d.kind === "text" && <button onClick={() => setTeks({ id: d.id, teks: d.text || "" })} style={tombol()}>Edit teks</button>}
        <button onClick={() => m.update({ ...d, locked: !d.locked })} style={tombol(d.locked)}>{d.locked ? "Terkunci" : "Kunci"}</button>
        <button onClick={() => { m.setHidden(d.id, true); m.select([]); setSel(null); }} style={tombol()}>Sembunyikan</button>
        <button onClick={() => { m.remove(d.id); setSel(null); }} style={{ ...tombol(), color: "#f23645" }}>Hapus</button>
        <button onClick={e => { tulis("sw-draw-default", { ...baca("sw-draw-default", {}), [d.kind]: s }); e.currentTarget.textContent = "Tersimpan ✓"; }} style={tombol()}>Simpan gaya sebagai default</button>
      </div>
    )}

    {teks && (
      <form onSubmit={e => { e.preventDefault(); const x = m.get(teks.id); if (x) { if (teks.teks.trim()) m.update({ ...x, text: teks.teks }); else m.remove(x.id); } setTeks(null); }} style={{ position: "absolute", zIndex: 40, top: 40, left: 8, right: 8, display: "flex", gap: 4, padding: 4, borderRadius: 8, background: latar, border: "1px solid #2962ff" }}>
        <input autoFocus value={teks.teks} onChange={e => setTeks({ ...teks, teks: e.target.value })} placeholder="Isi teks" style={{ flex: 1, minWidth: 0, fontSize: 16, border: 0, outline: "none", background: "transparent", color: huruf }} />
        <button type="submit" style={tombol(true)}>OK</button>
      </form>
    )}

    {buka && (
      <div onClick={tutup} style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(0,0,0,.5)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 560, maxHeight: "75dvh", display: "flex", flexDirection: "column", background: latar, color: huruf, borderRadius: "14px 14px 0 0", padding: "0 12px 16px" }}>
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
          <div style={{ overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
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
