"use client";
import {useState} from "react";
import {SCREENERS,anggota} from "@/lib/data";
import {Row,Badges} from "@/components/ui";
const GRUP=["Semua","Momentum","Akumulasi","Trend","Waspada"];
export default function Radar(){
 const [grup,setGrup]=useState("Semua"),[q,setQ]=useState(""),[sel,setSel]=useState(null);
 const list=SCREENERS.filter(s=>grup==="Semua"||s.grup===grup);
 return <>
  <h1>RADAR <span className="live">● 13 SCREENER</span></h1>
  <input className="search" placeholder="Cari kode saham, mis. ANTM"
    value={q} onChange={e=>setQ(e.target.value.toUpperCase())}/>
  <div className="chips">{GRUP.map(g=><button key={g}
    className={grup===g?"on":""} onClick={()=>setGrup(g)}>{g}</button>)}</div>
  {GRUP.slice(1).filter(g=>grup==="Semua"||grup===g).map(g=><section key={g}>
    <h3 className="grup">{g.toUpperCase()}</h3>
    <div className="radargrid">{list.filter(s=>s.grup===g).map(sc=>{
      const rows=anggota(sc.id).filter(s=>!q||s.ticker.includes(q)).slice(0,5);
      return <div className="panel" key={sc.id}>
        <div className="phead"><h2>{sc.nama}</h2><span>{anggota(sc.id).length} saham</span></div>
        <p className="aturan">{sc.aturan}</p>
        {rows.length?rows.map(s=><div key={s.ticker} onClick={()=>setSel(s)} className="click">
          <Row s={s} right={sc.label(s)}/></div>)
          :<p className="kosong">Tidak ada yang cocok</p>}
      </div>;})}
    </div></section>)}
  {sel&&<div className="overlay" onClick={()=>setSel(null)}>
    <div className="drawer" onClick={e=>e.stopPropagation()}>
      <button className="x" onClick={()=>setSel(null)}>✕</button>
      <h2>{sel.ticker}</h2><p className="aturan">{sel.nama}</p>
      <div className="detail">
        <span>Harga<b>Rp{sel.price.toLocaleString("id-ID")}</b></span>
        <span>Skor<b>{sel.skor}</b></span><span>RSI<b>{sel.rsi}</b></span>
        <span>Volx<b>{sel.volx.toFixed(1)}x</b></span>
      </div><Badges list={sel.badge}/>
      <p className="aturan">Entry / SL / TP menyusul setelah screener disambung.</p>
      <div className="drawerbtn">
        <button className="btnutama" onClick={()=>{localStorage.setItem("sw-ticker",sel.ticker);location.href="/chart";}}>Lihat Chart</button>
        <button onClick={()=>{const w=JSON.parse(localStorage.getItem("sw-watch")||'["BBCA","ANTM","BRMS"]');if(!w.includes(sel.ticker))w.push(sel.ticker);localStorage.setItem("sw-watch",JSON.stringify(w));alert(sel.ticker+" masuk Watchlist");}}>+ Watchlist</button>
      </div>
    </div></div>}
 </>;
}