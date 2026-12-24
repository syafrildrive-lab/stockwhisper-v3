"use client";
import { useEffect, useState } from "react";
export default function SetelanTV({ aktif, onUbah, onHapus }) {
  const [lipat, setLipat] = useState(false);
  const [terbuka, setTerbuka] = useState("");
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
  function ubah(id, kunci, v) {
    simpan({ ...nilai, [id]: { ...(nilai[id] || {}), [kunci]: v } });
  }
  function reset(id) {
    const baru = { ...nilai }; delete baru[id]; simpan(baru);
  }
  function toggleHide(id) {
    const baru = sembunyi.includes(id) ? sembunyi.filter((x) => x !== id) : [...sembunyi, id];
    setSembunyi(baru);
    try { localStorage.setItem("swSembunyiTV", JSON.stringify(baru)); } catch (e) {}
    onUbah();
  }
  function bukaSetelan(id) {
    setCadangan(JSON.parse(JSON.stringify(nilai)));
    setTerbuka(id);
  }
  function batal() {
    if (cadangan) simpan(cadangan);
    setTerbuka("");
  }
  const kotak = { background:"#1e222d", color:"#d1d4dc", border:"1px solid #363c4e", borderRadius:6, padding:"6px 8px", width:110 };
  const ikon = { background:"transparent", border:"none", color:"#d1d4dc", fontSize:14, padding:"2px 4px", cursor:"pointer" };
  const dipilih = daftar.find((d) => d.id === terbuka);
  if (!aktif.length) return null;
  return (
    <span>
      <div style={{ position:"fixed", left:8, top:118, zIndex:30, background:"rgba(19,23,34,0.55)", borderRadius:8, padding:"4px 6px", color:"#d1d4dc", fontSize:13, maxWidth:"70vw" }}>
        {lipat ? (
          <span onClick={() => setLipat(false)} style={{ cursor:"pointer", padding:"2px 4px" }}>⌄ {aktif.length}</span>
        ) : (
          <div>
            {aktif.map((id) => (
              <div key={id} style={{ display:"flex", alignItems:"center", gap:2, opacity:sembunyi.includes(id) ? 0.45 : 1 }}>
                <span style={{ marginRight:4 }}>{id}</span>
                <button style={ikon} onClick={() => toggleHide(id)}>{sembunyi.includes(id) ? "🙈" : "👁"}</button>
                <button style={ikon} onClick={() => bukaSetelan(id)}>⚙️</button>
                <button style={ikon} onClick={() => onHapus && onHapus(id)}>🗑</button>
              </div>
            ))}
            <div onClick={() => setLipat(true)} style={{ cursor:"pointer", padding:"0 4px" }}>⌃</div>
          </div>
        )}
      </div>
      {dipilih && (
        <div style={{ position:"fixed", left:0, right:0, bottom:0, zIndex:40, background:"#1e222d", color:"#d1d4dc", borderTop:"1px solid #363c4e", borderRadius:"14px 14px 0 0", padding:16, maxHeight:"70vh", overflowY:"auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <b>{dipilih.id}</b>
            <button style={ikon} onClick={() => setTerbuka("")}>✕</button>
          </div>
          {dipilih.cfg.length === 0 && <div>Tidak ada setelan</div>}
          {dipilih.cfg.map((f) => {
            const kunci = f.id || f.name;
            const sekarang = ((nilai[dipilih.id] || {})[kunci]) ?? f.defval;
            return (
              <label key={kunci} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, padding:"6px 0" }}>
                <span>{f.name || f.label || kunci}</span>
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
          <div style={{ display:"flex", gap:8, marginTop:14 }}>
            <button style={{ ...kotak, width:"auto" }} onClick={() => reset(dipilih.id)}>Reset</button>
            <span style={{ flex:1 }} />
            <button style={{ ...kotak, width:"auto" }} onClick={batal}>Batal</button>
            <button style={{ ...kotak, width:"auto", background:"#2962ff", color:"#fff" }} onClick={() => setTerbuka("")}>Ok</button>
          </div>
        </div>
      )}
    </span>
  );
}
