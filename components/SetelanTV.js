"use client";
import { useEffect, useState } from "react";
export default function SetelanTV({ aktif, onUbah }) {
  const [buka, setBuka] = useState(false);
  const [daftar, setDaftar] = useState([]);
  const [terbuka, setTerbuka] = useState("");
  const [nilai, setNilai] = useState(() => {
    try { return JSON.parse(localStorage.getItem("swSetelanTV") || "{}"); } catch (e) { return {}; }
  });
  useEffect(() => {
    if (!buka) return;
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
  }, [buka, aktif.join(",")]);
  function ubah(id, kunci, v) {
    const baru = { ...nilai, [id]: { ...(nilai[id] || {}), [kunci]: v } };
    setNilai(baru);
    try { localStorage.setItem("swSetelanTV", JSON.stringify(baru)); } catch (e) {}
    onUbah();
  }
  function reset(id) {
    const baru = { ...nilai }; delete baru[id];
    setNilai(baru);
    try { localStorage.setItem("swSetelanTV", JSON.stringify(baru)); } catch (e) {}
    onUbah();
  }
  const kotak = { background:"#1e222d", color:"#d1d4dc", border:"1px solid #363c4e", borderRadius:6, padding:"6px 8px", width:110 };
  return (
    <span>
      <button onClick={() => setBuka(!buka)} style={{ background:"#1e222d", color:"#d1d4dc", border:"1px solid #363c4e", borderRadius:6, padding:"6px 10px", marginLeft:6 }}>⚙️</button>
      {buka && (
        <div style={{ position:"absolute", zIndex:50, right:8, top:48, width:"min(92vw,340px)", maxHeight:"70vh", overflowY:"auto", background:"#131722", color:"#d1d4dc", border:"1px solid #363c4e", borderRadius:10, padding:12, fontSize:14 }}>
          {daftar.length === 0 && <div>Memuat…</div>}
          {daftar.map(({ id, cfg }) => (
            <div key={id} style={{ marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontWeight:700, textTransform:"uppercase" }}>
                <span onClick={() => setTerbuka(terbuka === id ? "" : id)}>{terbuka === id ? "▾ " : "▸ "}{id}</span>
                <button onClick={() => reset(id)} style={{ background:"none", border:"none", color:"#f23645" }}>Reset</button>
              </div>
              {cfg.length === 0 && <div style={{ opacity:.6 }}>Tidak ada setelan</div>}
              {(terbuka === id ? cfg : []).map((f) => {
                const kunci = f.id || f.name;
                const sekarang = nilai[id] && nilai[id][kunci] !== undefined ? nilai[id][kunci] : f.defval;
                return (
                  <label key={kunci} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8, marginTop:8 }}>
                    <span>{f.title || kunci}</span>
                    {f.options ? (
                      <select style={kotak} value={sekarang} onChange={(ev) => ubah(id, kunci, ev.target.value)}>
                        {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : typeof f.defval === "boolean" ? (
                      <input type="checkbox" checked={!!sekarang} onChange={(ev) => ubah(id, kunci, ev.target.checked)} />
                    ) : (
                      <input style={kotak} type={typeof f.defval === "number" ? "number" : "text"} value={sekarang ?? ""} onChange={(ev) => ubah(id, kunci, typeof f.defval === "number" ? Number(ev.target.value) : ev.target.value)} />
                    )}
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </span>
  );
}
