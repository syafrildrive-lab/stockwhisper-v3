"use client";
import {useEffect,useState} from "react";
import {SCREENERS,anggota} from "@/lib/data";
import {Row,Badges} from "@/components/ui";
const WARNA={spike:"#ff9f1a",breakout:"#19d3ff",ara:"#ff4d8d",naik:"#22e6a1",earlyakum:"#b388ff",akum3:"#7c4dff",tidur:"#ffd60a",uang:"#00e5ff",trend:"#69f0ae",pullback:"#40c4ff",earlytrend:"#ea80fc",reversal:"#ff8a65",turun:"#ff4d6d",multibagger:"#ccff00"};
const GRUP=["Semua","Momentum","Akumulasi","Trend","Waspada"];
export default function Radar(){
 const [grup,setGrup]=useState("Semua"),[q,setQ]=useState(""),[sel,setSel]=useState(null),[ai,setAi]=useState(null);
 useEffect(()=>{fetch("/api/ai").then(r=>r.json()).then(setAi).catch(()=>{});},[]);
 const aiSel=sel?ai?.saham?.find(x=>x.ticker===sel.ticker):null;
 const list=SCREENERS.filter(s=>grup==="Semua"||s.grup===grup);
 return <>
  <h1>RADAR <span className="live">● 13 SCREENER</span></h1>
  <input className="search" placeholder="Cari kode saham, mis. ANTM"
    value={q} onChange={e=>setQ(e.target.value.toUpperCase())}/>
  <div className="chips">{GRUP.map(g=><button key={g}
    className={grup===g?"on":""} onClick={()=>setGrup(g)}>{g}</button>)}</div>
  <div className="kolomwrap">{list.map(sc=>{
      const rows=anggota(sc.id).filter(s=>!q||s.ticker.includes(q)).slice(0,8);
      return <section className="kolom" key={sc.id} style={{"--aksen":WARNA[sc.id]||"#19d3ff"}}>
        <div className="kolomhead"><h2>{sc.nama}</h2><span>{anggota(sc.id).length} saham</span></div>
        <p className="aturan">{sc.grup} · {sc.aturan}</p>
        {rows.length?rows.map((s,i)=><div key={s.ticker} onClick={()=>setSel(s)} className="kartu">
          <div className="kartuhead"><span className="rank">#{i+1}</span><b>{s.ticker}</b>
            <span className="skorchip">{s.skor}</span></div>
          <small className="kartunama">{s.nama}</small>
          <div className="kartuangka">
            <span>Harga<b>Rp{s.price.toLocaleString("id-ID")}</b></span>
            <span>Naik<b className={s.chg>=0?"up":"down"}>{s.chg>0?"+":""}{s.chg.toFixed(2)}%</b></span>
            <span>RSI<b>{s.rsi}</b></span>
            <span>Sinyal<b className="aksentxt">{sc.label(s)}</b></span>
          </div>
          <div className="skorbar"><i style={{width:s.skor+"%"}}/></div>
        </div>):<p className="kosong">Tidak ada yang cocok</p>}
      </section>;})}
  </div>
  {sel&&<div className="overlay" onClick={()=>setSel(null)}>
    <div className="drawer" onClick={e=>e.stopPropagation()}>
      <button className="x" onClick={()=>setSel(null)}>✕</button>
      <h2>{sel.ticker}</h2><p className="aturan">{sel.nama}</p>
      <div className="detail">
        <span>Harga<b>Rp{sel.price.toLocaleString("id-ID")}</b></span>
        <span>Skor<b>{sel.skor}</b></span><span>RSI<b>{sel.rsi}</b></span>
        <span>Volx<b>{sel.volx.toFixed(1)}x</b></span>
      </div><Badges list={sel.badge}/>
      {aiSel?<div className="aidrawer">
        <span className={"ailabel "+(aiSel.label==="LAYAK DIPANTAU"?"layak":aiSel.label==="PANTAU"?"pantau":"lewati")}>{aiSel.label}</span>
        <p>{aiSel.alasan}</p><p className="aturan">Risiko: {aiSel.risiko}</p>
      </div>:<p className="aturan">Saham ini belum masuk paket analisa AI scan ini.</p>}
      <p className="aturan">Entry / SL / TP menyusul setelah screener disambung.</p>
      <div className="drawerbtn">
        <button className="btnutama" onClick={()=>{localStorage.setItem("sw-ticker",sel.ticker);location.href="/chart";}}>Lihat Chart</button>
        <button onClick={()=>{const w=JSON.parse(localStorage.getItem("sw-watch")||'["BBCA","ANTM","BRMS"]');if(!w.includes(sel.ticker))w.push(sel.ticker);localStorage.setItem("sw-watch",JSON.stringify(w));alert(sel.ticker+" masuk Watchlist");}}>+ Watchlist</button>
      </div>
    </div></div>}
 </>;
}