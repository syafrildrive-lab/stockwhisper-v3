"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ambilKode, metaKode } from "./sumberIndikator";
const Ikon = ({ d }) => (
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const Mata = () => <Ikon d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />;
const MataCoret = () => <Ikon d="M3 3l18 18 M10.5 6.2A9.8 9.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.5M6.6 7.6A16.6 16.6 0 0 0 2 12s3.5 6 10 6c1.5 0 2.9-.3 4.1-.9" />;
const Gir = () => <Ikon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1z" />;
const Sampah = () => <Ikon d="M4 7h16 M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2 M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13 M10 11v6 M14 11v6" />;
const Panah = ({ naik }) => <Ikon d={naik ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />;
const Silang = () => <Ikon d="M6 6l12 12 M18 6L6 18" />;
const Titik = () => <Ikon d="M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />;
const NAMA = { "ema": "EMA", "sma": "SMA", "bb": "BB", "ichimoku": "Ichimoku", "keltner": "KC", "donchian": "DC", "parabolic-sar": "SAR", "supertrend": "Supertrend", "williams-alligator": "Alligator", "envelope": "ENV", "ma-cross": "MA Cross", "ma-ribbon": "MA Ribbon", "zigzag": "ZigZag", "vwap": "VWAP", "hull-suite": "Hull Suite", "ssl-channel": "SSL Channel", "alpha-trend": "AlphaTrend", "half-trend": "HalfTrend", "ut-bot": "UT Bot", "chandelier-exit": "Chandelier Exit", "rsi": "RSI", "macd": "MACD", "stoch": "Stochastic", "stoch-rsi": "Stochastic RSI", "adx": "ADX", "atr": "ATR", "cci": "CCI", "mfi": "MFI", "obv": "OBV", "momentum": "Momentum", "roc": "ROC", "williams-r": "Williams %R", "awesome-oscillator": "AO", "dmi": "DMI", "aroon": "Aroon", "vortex": "Vortex", "tsi": "TSI", "squeeze-momentum": "Squeeze Momentum", "wavetrend": "WaveTrend", "qqe-mod": "QQE Mod", "macd-4c": "MACD-4C", "rvol": "RVOL", "chaikin-mf": "CMF", "bb-percent-b": "BB %B", "connors-rsi": "Connors RSI", "relative-volume-at-time": "RVOL at Time" };
export const namaIndikator = (id) => NAMA[id] || id;
// jumlah angka setelan utama yang tampil di legend
const UTAMA = { "ema": 1, "sma": 1, "bb": 2, "ichimoku": 3, "keltner": 2, "donchian": 1, "supertrend": 2, "williams-alligator": 3, "envelope": 2, "ma-cross": 2, "ma-ribbon": 4, "zigzag": 2, "vwap": 0, "hull-suite": 1, "ssl-channel": 1, "alpha-trend": 2, "half-trend": 2, "ut-bot": 2, "chandelier-exit": 2, "rsi": 1, "macd": 3, "stoch": 3, "stoch-rsi": 4, "adx": 2, "atr": 1, "cci": 1, "mfi": 1, "obv": 0, "momentum": 1, "roc": 1, "williams-r": 1, "awesome-oscillator": 0, "dmi": 2, "aroon": 1, "vortex": 1, "tsi": 3, "squeeze-momentum": 4, "wavetrend": 2, "qqe-mod": 3, "macd-4c": 3, "rvol": 1, "chaikin-mf": 1, "bb-percent-b": 2, "connors-rsi": 3, "relative-volume-at-time": 1 };
const PALET = ["#d1d4dc","#f23645","#ff9800","#ffeb3b","#089981","#00bcd4","#2962ff","#7e57c2","#e91e63","#787b86"];
export default function SetelanTV({ aktif, posisi, onUbah, onHapus, onSembunyi, terang, pine = [], onPineMata, onPineGir, onPineHapus, inputs = true, values = true }) {
  const [siap, setSiap] = useState(false);
  useEffect(() => { setSiap(true); }, []);
  useEffect(() => {
    try { setSembunyi(JSON.parse(localStorage.getItem("swSembunyiTV")) || []); } catch (e) {}
  }, [aktif.join(",")]);
  const [menu, setMenu] = useState("");
  const [tentang, setTentang] = useState("");
  const [tentangIsi, setTentangIsi] = useState({ desc: "", penulis: "", versi: "" });
  const [toast, setToast] = useState("");
  const tentangRef = useRef("");
  const toastRef = useRef(null);
  useEffect(() => () => { if (toastRef.current) clearTimeout(toastRef.current); }, []);
  const [pinePilih, setPinePilih] = useState(-1);
  const [lipat, setLipat] = useState(false);
  const [terpilih, setTerpilih] = useState("");
  const [terbuka, setTerbuka] = useState("");
  const [tab, setTab] = useState("Input");
  const [daftar, setDaftar] = useState([]);
  const [cadangan, setCadangan] = useState(null);
  const [sembunyi, setSembunyi] = useState(() => {
    try { return JSON.parse(localStorage.getItem("swSembunyiTV") || "[]"); } catch (e) { return []; }
  });
  const [nilai, setNilai] = useState(() => {
    try { return JSON.parse(localStorage.getItem("swSetelanTV") || "{}"); } catch (e) { return {}; }
  });
  useEffect(() => {
    let mati = false;
    (async () => {
      const { loadIndicator } = await import("lightweight-charts-indicators/loader");
      const hasil = [];
      for (const id of aktif) {
        try {
          const e = await loadIndicator(id);
          let cfg = e && (e.inputConfig || e.inputs || (e.config && e.config.inputs));
          if (cfg && !Array.isArray(cfg)) cfg = Object.entries(cfg).map(([k, v]) => ({ id: k, ...v }));
          hasil.push({ id, cfg: cfg || [] });
        } catch (err) { hasil.push({ id, cfg: [] }); }
      }
      if (!mati) setDaftar(hasil);
    })();
    return () => { mati = true; };
  }, [aktif.join(",")]);
  function simpan(baru) {
    setNilai(baru);
    try { localStorage.setItem("swSetelanTV", JSON.stringify(baru)); } catch (e) {}
    onUbah();
  }
  function ubah(id, kunci, v) { simpan({ ...nilai, [id]: { ...(nilai[id] || {}), [kunci]: v } }); }
  function reset(id) { const baru = { ...nilai }; delete baru[id]; simpan(baru); }
  const [warna, setWarna] = useState(() => {
    try { return JSON.parse(localStorage.getItem("swWarnaTV") || "{}"); } catch (e) { return {}; }
  });
  function simpanWarna(baru) {
    setWarna(baru);
    try { localStorage.setItem("swWarnaTV", JSON.stringify(baru)); } catch (e) {}
  }
  function ubahWarna(id, kunci, w) { simpanWarna({ ...warna, [id]: { ...(warna[id] || {}), [kunci]: w } }); onUbah(); }
  function resetSemua(id) { const w = { ...warna }; delete w[id]; simpanWarna(w); reset(id); }
  function toggleHide(id) {
    const baru = sembunyi.includes(id) ? sembunyi.filter((x) => x !== id) : [...sembunyi, id];
    setSembunyi(baru);
    try { localStorage.setItem("swSembunyiTV", JSON.stringify(baru)); } catch (e) {}
    onSembunyi(id, baru.includes(id));
  }
  function hapus(id) {
    if (sembunyi.includes(id)) {
      const baru = sembunyi.filter((x) => x !== id);
      setSembunyi(baru);
      try { localStorage.setItem("swSembunyiTV", JSON.stringify(baru)); } catch (e) {}
    }
    if (onHapus) onHapus(id);
  }
  function bukaSetelan(id) { setCadangan(JSON.parse(JSON.stringify({ nilai, warna }))); setTab("Input"); setTerbuka(id); }
  function batal() { if (cadangan) { simpanWarna(cadangan.warna); simpan(cadangan.nilai); } setTerbuka(""); }
  function pesan(teks) {
    setToast(teks);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(""), 2200);
  }
  function tutupTentang() { tentangRef.current = ""; setTentang(""); }
  function bukaTentang(id) {
    tentangRef.current = id;
    setTentang(id);
    setTentangIsi({ desc: "", penulis: "", versi: "" });
    (async () => {
      let desc = "";
      try {
        const m = await import("lightweight-charts-indicators/about");
        desc = (m.aboutIndicator && m.aboutIndicator(id)) || "";
      } catch (e) {}
      if (tentangRef.current !== id) return;
      setTentangIsi((prev) => ({ ...prev, desc }));
      try {
        const kode = await ambilKode(id);
        if (!kode || tentangRef.current !== id) return;
        const mt = metaKode(kode);
        setTentangIsi((prev) => ({ ...prev, penulis: mt.penulis, versi: mt.versi }));
      } catch (e) {}
    })();
  }
  async function salinKode(id) {
    let kode = "";
    try { kode = await ambilKode(id); } catch (e) { kode = ""; }
    if (!kode) { pesan("Kode tidak tersedia"); return; }
    let ok = false;
    try {
      await navigator.clipboard.writeText(kode);
      ok = true;
    } catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = kode;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e2) { ok = false; }
    }
    pesan(ok ? "Kode tersalin" : "Gagal menyalin kode");
  }
  const ringkas = (id) => {
    const angka = ((daftar.find((d) => d.id === id) || {}).cfg || [])
      .filter((f) => !/offset|shift/i.test(`${f.id} ${f.title || f.name}`))
      .map((f) => (nilai[id] || {})[f.id || f.name] ?? f.defval)
      .filter((v) => typeof v === "number");
    const utama = id === "parabolic-sar" ? [angka[0], angka[2]] : angka.slice(0, UTAMA[id] ?? 1);
    return utama.filter((v) => v != null).join(" ");
  };
  const pane = (id) => posisi.idPane[id] == null ? -1 : posisi.idPane[id];
  const nomorPane = [...new Set([0, ...aktif.map(pane)])].filter((n) => n >= 0);
  const kotak = { background:"#1e222d", color:"#d1d4dc", border:"1px solid #363c4e", borderRadius:6, padding:"8px 10px", width:130 };
  const tulisMenu = { background:"transparent", border:0, color:"inherit", font:"inherit", fontSize:12, padding:"7px 8px", textAlign:"left", cursor:"pointer", whiteSpace:"nowrap", width:"100%", borderRadius:4 };
  const ikon = { color:terang ? "#131722" : "#d1d4dc", background:"transparent", border:"none", padding:0, margin:0, width:24, height:18, minWidth:0, minHeight:0, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" };
  const dipilih = daftar.find((d) => d.id === terbuka);
  const pineIsi = (pine || []).map((x, i) => ({ ...x, no: i })).filter((x) => (x.kode || "").trim());
  if (!siap || (!aktif.length && !pineIsi.length)) return null;
  const adaWarna = !!(dipilih && (posisi.idWarna[dipilih.id] || []).length);
  const daftarTab = [dipilih?.cfg.length && "Input", adaWarna && "Corak", "Visibilitas"].filter(Boolean);
  const tabAktif = daftarTab.includes(tab) ? tab : daftarTab[0];
  const gayaLegend = (n) => {
    const baris = aktif.filter((id) => pane(id) === n).length + (n === 0 ? 1 : 0);
    const muat = posisi.tinggi[n];
    return { position:"absolute", left:8, top:(posisi.atas[n] || 0) + (n ? 2 : 6), zIndex:30, maxWidth:"calc(100% - 56px)", color:terang ? "#131722" : "#d1d4dc", textShadow:"none", fontFamily:"-apple-system, BlinkMacSystemFont, Roboto, Ubuntu, sans-serif", fontSize:12, fontWeight:400, lineHeight:"18px", letterSpacing:0, pointerEvents:"none", userSelect:"none", WebkitTapHighlightColor:"transparent", display:"flex", flexDirection:"column", alignItems:"flex-start", ...(muat && baris * 20 + 8 > muat ? { maxHeight: muat - 8, overflowY:"auto", pointerEvents:"auto" } : {}) };
  };
  return (
    <span>
      {nomorPane.map((n) => (n === 0 || (!lipat && posisi.atas[n] != null)) && (
        <div key={n} style={gayaLegend(n)}>
          {n === 0 && <button aria-label={lipat ? "Tampilkan daftar" : "Sembunyikan daftar"} style={{ ...ikon, pointerEvents:"auto" }} onClick={() => setLipat(!lipat)}><Panah naik={!lipat} /></button>}
          {!lipat && aktif.filter((id) => pane(id) === n).map((id) => {
            const dipakai = terpilih === id;
            const tersembunyi = sembunyi.includes(id);
            return (
              <div key={id} onClick={() => { setTerpilih(dipakai ? "" : id); setMenu(""); }} style={{ position:"relative", display:"flex", alignItems:"center", gap:6, maxWidth:"100%", height:20, boxSizing:"border-box", flexShrink:0, padding:"0 5px", borderRadius:4, background:terang ? "rgba(255,255,255,0.75)" : "rgba(19,23,34,0.55)", border:`1px solid ${dipakai ? "#2962ff" : "transparent"}`, cursor:"pointer", pointerEvents:"auto" }}>
                <span style={{ whiteSpace:"nowrap", opacity:tersembunyi ? 0.5 : 1, fontWeight:400, color:tersembunyi ? "#787b86" : (terang ? "#131722" : "#d1d4dc"), textShadow:"none" }}>{namaIndikator(id)}</span>
                <span style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", minWidth:0, opacity:tersembunyi ? 0.5 : 1, fontWeight:400, color:tersembunyi ? "#787b86" : (((posisi.idWarna[id] || [])[0] && ((warna[id] || {})[(posisi.idWarna[id][0]).kunci] || (posisi.idWarna[id][0]).asli)) || (terang ? "#131722" : "#d1d4dc")), textShadow:"none" }}>{inputs ? ringkas(id) : ""}</span>
                {values && !dipakai && !tersembunyi && <span style={{ display:"flex", gap:6, minWidth:0, overflow:"hidden", whiteSpace:"nowrap" }}>{(posisi.idNilai?.[id] || []).map((v, i) => <span key={i} style={{ color:v.warna }}>{v.teks}</span>)}</span>}
                {tersembunyi && !dipakai && <span style={{ display:"flex" }}><MataCoret /></span>}
                {dipakai && (
                  <span style={{ display:"flex", flexShrink:0 }} onClick={(e) => e.stopPropagation()}>
                    <button aria-label={tersembunyi ? "Tampilkan" : "Sembunyikan"} style={ikon} onClick={() => toggleHide(id)}>{tersembunyi ? <MataCoret /> : <Mata />}</button>
                    <button aria-label="Setelan" style={ikon} onClick={() => bukaSetelan(id)}><Gir /></button>
                    <button aria-label="Hapus" style={ikon} onClick={() => hapus(id)}><Sampah /></button>
                    <button aria-label="Lainnya" style={ikon} onClick={() => setMenu(menu === id ? "" : id)}><Titik /></button>
                  </span>
                )}
                {menu === id && (
                  <div onClick={(e) => e.stopPropagation()} style={{ ...kotak, position:"absolute", top:"100%", right:0, width:"auto", zIndex:1, whiteSpace:"nowrap", padding:4, display:"flex", flexDirection:"column", gap:2 }}>
                    <button style={tulisMenu} onClick={() => { setMenu(""); bukaTentang(id); }}>Tentang script ini</button>
                    <button style={tulisMenu} onClick={() => { setMenu(""); salinKode(id); }}>Salin kode</button>
                    <button style={tulisMenu} onClick={() => { setMenu(""); resetSemua(id); }}>Reset ke default</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
      {dipilih && createPortal(
        <div style={{ position:"fixed", inset:0, zIndex:1000, background:"#131722", opacity:1, transition:"none", animation:"none", color:"#d1d4dc", display:"flex", flexDirection:"column" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 16px 8px" }}>
            <b style={{ fontSize:17 }}>{namaIndikator(dipilih.id)}</b>
            <button aria-label="Tutup" style={{ ...ikon, color:"#d1d4dc" }} onClick={batal}><Silang /></button>
          </div>
          <div style={{ display:"flex", gap:22, padding:"0 16px", borderBottom:"1px solid #2a2e39" }}>
            {daftarTab.map((t) => (
              <span key={t} onClick={() => setTab(t)} style={{ cursor:"pointer", padding:"8px 0", color:tabAktif === t ? "#fff" : "#787b86", borderBottom:tabAktif === t ? "2px solid #d1d4dc" : "2px solid transparent" }}>{t}</span>
            ))}
          </div>
          <div key={tabAktif} style={{ flex:1, overflowY:"auto", padding:16 }}>
            {tabAktif === "Input" && dipilih.cfg.map((f, i) => {
              const kunci = f.id || f.name;
              const sekarang = ((nilai[dipilih.id] || {})[kunci]) ?? f.defval;
              return (
                <label key={dipilih.id + i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, padding:"8px 0" }}>
                  <span>{f.title || f.name || f.label || kunci}</span>
                  {f.options ? (
                    <select style={kotak} value={sekarang} onChange={(ev) => ubah(dipilih.id, kunci, ev.target.value)}>
                      {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : typeof f.defval === "boolean" ? (
                    <input type="checkbox" checked={!!sekarang} onChange={(ev) => ubah(dipilih.id, kunci, ev.target.checked)} />
                  ) : (
                    <input style={kotak} type={typeof f.defval === "number" ? "number" : "text"} value={sekarang ?? ""} onChange={(ev) => ubah(dipilih.id, kunci, typeof f.defval === "number" ? Number(ev.target.value) : ev.target.value)} />
                  )}
                </label>
              );
            })}
            {tabAktif === "Corak" && (posisi.idWarna[dipilih.id] || []).map((g) => (
              <div key={g.kunci} style={{ padding:"10px 0" }}>
                <div style={{ marginBottom:8 }}>{g.label}</div>
                <div style={{ display:"flex", flexWrap:"nowrap", gap:6 }}>
                  {[...new Set([g.asli, ...PALET])].map((w) => (
                    <button key={w} aria-label={"Warna " + w} onClick={() => ubahWarna(dipilih.id, g.kunci, w)} style={{ flex:"1 1 0", maxWidth:26, aspectRatio:"1", minWidth:0, padding:0, borderRadius:6, background:w, cursor:"pointer", border:((warna[dipilih.id] || {})[g.kunci] || g.asli) === w ? "2px solid #fff" : "2px solid transparent" }} />
                  ))}
                </div>
              </div>
            ))}
            {tabAktif === "Visibilitas" && (
              <label style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0" }}>
                <input type="checkbox" checked={!sembunyi.includes(dipilih.id)} onChange={() => toggleHide(dipilih.id)} />
                <span>Tampilkan di chart</span>
              </label>
            )}
          </div>
          <div style={{ display:"flex", gap:8, padding:16, borderTop:"1px solid #2a2e39" }}>
            <button style={{ ...kotak, width:"auto" }} onClick={() => resetSemua(dipilih.id)}>Reset bawaan</button>
            <span style={{ flex:1 }} />
            <button style={{ ...kotak, width:"auto" }} onClick={batal}>Batal</button>
            <button style={{ ...kotak, width:"auto", background:"#d1d4dc", color:"#131722", fontWeight:700 }} onClick={() => setTerbuka("")}>Ok</button>
          </div>
        </div>, document.body
      )}
      {tentang && createPortal(
        <div style={{ position:"fixed", inset:0, zIndex:1100, background:"rgba(0,0,0,.6)", display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={tutupTentang}>
          <div onClick={(e) => e.stopPropagation()} style={{ width:"100%", maxWidth:460, maxHeight:"80dvh", overflowY:"auto", background:"#1e222d", color:"#d1d4dc", border:"1px solid #363c4e", borderRadius:10, padding:"14px 16px", boxSizing:"border-box", fontFamily:"-apple-system, BlinkMacSystemFont, Roboto, Ubuntu, sans-serif", fontSize:13, lineHeight:1.55 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:10, marginBottom:8 }}>
              <b style={{ fontSize:15 }}>{namaIndikator(tentang)}</b>
              <button aria-label="Tutup" style={{ ...ikon, color:"#d1d4dc", flexShrink:0 }} onClick={tutupTentang}><Silang /></button>
            </div>
            <div style={{ opacity:.92 }}>{tentangIsi.desc || "Tidak ada deskripsi"}</div>
            {tentangIsi.penulis && <div style={{ opacity:.65, marginTop:10, fontSize:12 }}>Penulis: {tentangIsi.penulis}</div>}
            {tentangIsi.versi && <div style={{ opacity:.65, marginTop:4, fontSize:12 }}>Versi: {tentangIsi.versi}</div>}
          </div>
        </div>, document.body
      )}
      {toast && <div role="status" style={{ position:"fixed", top:18, left:"50%", transform:"translateX(-50%)", zIndex:1300, background:"#1e222d", color:"#d1d4dc", border:"1px solid #2962ff", borderRadius:6, padding:"7px 12px", fontSize:12, pointerEvents:"none", whiteSpace:"nowrap", fontFamily:"-apple-system, BlinkMacSystemFont, Roboto, Ubuntu, sans-serif" }}>{toast}</div>}
    </span>
  );
}
