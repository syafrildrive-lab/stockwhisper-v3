
"use client";
import {useState} from "react";
const rp=v=>"Rp "+Math.round(v).toLocaleString("id-ID");
export default function AiDetail({ticker,a}){
 const [narasi,setNarasi]=useState(null),[loading,setLoading]=useState(false);
 if(!a)return null;
 const analisaBaru=async()=>{setLoading(true);
  try{const r=await fetch("/api/ai-detail",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ticker,fakta:a.fakta,angka:a})});
   setNarasi(await r.json());}catch{setNarasi(null);}
  setLoading(false);};
 const rad=(180-a.skor*1.8)*Math.PI/180;
 return <section className="panel aidetail">
  <div className="phead"><h2>AI STOCKWHISPER · {ticker}</h2>
   <button className="btnind" onClick={analisaBaru} disabled={loading}>
    {loading?"Menganalisa...":"Analisis"}</button></div>
  <p className="aturan">{a.fakta.length} indikator aktif · angka dihitung kode, AI menulis narasi</p>
  <div className="gauge">
   <svg viewBox="0 0 200 115">
    <path d="M20 105 A85 85 0 0 1 65 32" stroke="#ff4d6d" strokeWidth="13" fill="none" strokeLinecap="round"/>
    <path d="M72 28 A85 85 0 0 1 128 28" stroke="#ffd60a" strokeWidth="13" fill="none" strokeLinecap="round"/>
    <path d="M135 32 A85 85 0 0 1 180 105" stroke="#22e6a1" strokeWidth="13" fill="none" strokeLinecap="round"/>
    <line x1="100" y1="105" x2={100+62*Math.cos(rad)} y2={105-62*Math.sin(rad)}
     stroke="#e8eef7" strokeWidth="3" strokeLinecap="round"/>
   <circle cx="100" cy="105" r="6" fill="#e8eef7"/></svg>
   <b className="gaugeskor">{a.skor}<small>/100</small></b>
   <span className={"ailabel "+(a.label==="BUY"?"layak":a.label==="NETRAL"?"pantau":"lewati")}>{a.label}</span>
  </div>
  <div className="detail">
   <span>BULLISH<b className="up">{a.bull}</b></span>
   <span>NETRAL<b>{a.net}</b></span>
   <span>BEARISH<b className="down">{a.bear}</b></span>
  </div>
  <div className="aigrid">
   <div className="aikartu hijau"><small>RANGE BELI</small>
    <b>{rp(a.entryLow)} - {rp(a.entryHigh)}</b><span>Support {rp(a.support)}</span></div>
   <div className="aikartu merah"><small>STOP LOSS</small>
    <b>{rp(a.sl)}</b><span>Risiko {a.risikoPct}% · R:R 1:{a.rr}</span></div>
   <div className="aikartu"><small>TARGET TP1</small>
    <b>{rp(a.tp1)}</b><span>+{a.tp1Pct}%</span></div>
   <div className="aikartu"><small>TARGET TP2</small>
    <b>{rp(a.tp2)}</b><span>+{a.tp2Pct}% · ATR {a.atr}</span></div>
  </div>
  {narasi&&<div className="ainarasi">
   <h3>ALASAN BELI / JUAL</h3><p>{narasi.alasan}</p>
   <h3>AREA BELI & TARGET / SL</h3><p>{narasi.area}</p>
   <h3>PROSPEK & ALASANNYA</h3><p>{narasi.prospek}</p>
   <h3>CATATAN RISIKO</h3><p>{narasi.risiko}</p>
   <small>{narasi.contoh?"Narasi contoh, Gemini belum menjawab.":"Narasi Gemini dari fakta di bawah."}</small>
  </div>}
  <h3 className="rincian">Rincian Fakta Indikator ({a.fakta.length})</h3>
  {a.fakta.map(f=><div key={f.nama} className="faktarow">
   <div><b>{f.nama}</b><small>{f.teks}</small></div>
   <span className={"ailabel "+(f.verdict==="BULLISH"?"layak":f.verdict==="NETRAL"?"pantau":"lewati")}>
    {f.verdict}</span></div>)}
 </section>;
}
