"use client";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";

const Svg = ({ d, isi }) => <svg width="18" height="18" viewBox="0 0 24 24" fill={isi ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const tahan = (e) => e.stopPropagation();

export default function TentangScript({ judul, isi, terang, favorit, onFav, onSalin, onTutup, tabAwal = "info", setelan }) {
  const [tab, setTab] = useState(tabAwal);
  const [geser, setGeser] = useState(0);
  const gulir = useRef(null), mulai = useRef(null);
  const w = terang ? { bg: "#fff", teks: "#111827", isi: "#1f2937", redup: "#4b5563", garis: "#c4c9d4", kotak: "#f6f8fa", pill: "#000", pillTeks: "#fff" }
    : { bg: "#131722", teks: "#d1d4dc", isi: "#d1d4dc", redup: "#9598a1", garis: "#363c4e", kotak: "#1e222d", pill: "#e0e3eb", pillTeks: "#131722" };
  const tombol = { display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, padding: 0, background: "transparent", border: 0, color: w.teks, cursor: "pointer", flexShrink: 0 };
  const kode = isi.kode;
  const awal = (e) => {
    e.stopPropagation();
    // geser-tutup hanya dari posisi paling atas dan di luar kotak kode
    mulai.current = gulir.current.scrollTop <= 0 && !e.target.closest("[data-kode]") ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const jalan = (e) => {
    e.stopPropagation();
    if (!mulai.current) return;
    const dy = e.touches[0].clientY - mulai.current.y, dx = e.touches[0].clientX - mulai.current.x;
    setGeser(dy > Math.abs(dx) ? dy : 0);
  };
  const akhir = (e) => { e.stopPropagation(); mulai.current = null; if (geser > 90) onTutup(); setGeser(0); };

  return createPortal(
    <div className="sw-kartu" ref={gulir} role="dialog" aria-modal="true" aria-label={"Tentang " + judul}
      onTouchStart={awal} onTouchMove={jalan} onTouchEnd={akhir} onTouchCancel={akhir}
      onPointerDown={tahan} onPointerMove={tahan} onPointerUp={tahan} onMouseDown={tahan} onClick={tahan} onWheel={tahan}
      style={{ position: "fixed", inset: 0, zIndex: 1100, overflowY: "auto", overscrollBehavior: "contain", background: w.bg, color: w.teks, transform: geser ? `translateY(${geser}px)` : "none", fontFamily: "-apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif", fontSize: 14, textShadow: "none" }}>
      <style>{".sw-kartu *{animation:none!important;transition:none!important;text-shadow:none!important}"}</style>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "calc(8px + env(safe-area-inset-top, 0px)) 16px calc(32px + env(safe-area-inset-bottom, 0px))" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: w.redup, border: "1px solid " + w.garis, borderRadius: 4, padding: "3px 6px" }}>OPEN-SOURCE SCRIPT</span>
          <button aria-label="Tutup" style={tombol} onClick={onTutup}><Svg d="M6 6l12 12 M18 6L6 18" /></button>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.2, margin: "14px 0 4px", overflowWrap: "anywhere", color: w.teks }}>{judul}</h1>
        {(isi.penulis || isi.versi) && <div style={{ color: w.redup }}>{[isi.penulis, isi.versi].filter(Boolean).join(" · ")}</div>}
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "18px 0 16px" }}>
          <div style={{ display: "flex", gap: 6, flex: 1, minWidth: 0, overflowX: "auto" }}>
          {[["info", "Penjelasan"], ["kode", "Kode sumber"], ["setelan", "Setelan"]].map(([k, label]) => (
            <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} style={{ minHeight: 44, flexShrink: 0, padding: "0 13px", borderRadius: 999, border: "1px solid " + (tab === k ? w.pill : w.garis), background: tab === k ? w.pill : "transparent", color: tab === k ? w.pillTeks : w.teks, font: "inherit", fontWeight: 600, cursor: "pointer" }}>{label}</button>
          ))}
          </div>
          <button aria-label={favorit ? "Hapus dari favorit" : "Tambah ke favorit"} aria-pressed={favorit} onClick={onFav} style={{ ...tombol, border: "1px solid " + w.garis, borderRadius: 8, color: favorit ? "#f5a623" : w.teks }}>
            <Svg isi={favorit} d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" />
          </button>
        </div>
        {tab === "info" ? (
          <div style={{ lineHeight: 1.6, whiteSpace: "pre-wrap", color: w.isi }}>{isi.desc === undefined ? "Memuat…" : isi.desc || "Tidak ada deskripsi untuk script ini."}</div>
        ) : tab === "setelan" ? setelan : (
          <>
            <div style={{ position: "relative", background: w.kotak, border: "1px solid " + w.garis, borderRadius: 8 }}>
              <div style={{ display: "flex", justifyContent: "flex-end", borderBottom: "1px solid " + w.garis }}>
                <button aria-label="Salin kode" disabled={!kode} onClick={onSalin} style={{ ...tombol, opacity: kode ? 1 : 0.35, cursor: kode ? "pointer" : "default" }}><Svg d="M9 9h11v11H9z M5 15H4V4h11v1" /></button>
              </div>
              <div data-kode style={{ maxHeight: "60dvh", overflow: "auto", overscrollBehavior: "contain", padding: 12 }}>
                {kode ? <pre style={{ margin: 0, fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: 12, lineHeight: 1.5, whiteSpace: "pre", color: w.teks, userSelect: "text" }}>{kode}</pre>
                  : <span style={{ color: w.redup }}>{kode === undefined ? "Memuat…" : "Kode sumber tidak tersedia untuk script ini"}</span>}
              </div>
            </div>
            {kode && <div style={{ marginTop: 8, fontSize: 12, color: w.redup }}>{kode.replace(/\n$/, "").split("\n").length} garis</div>}
          </>
        )}
      </div>
    </div>, document.body
  );
}
