"use client";
import {useEffect,useState} from "react";
import {STOCKS} from "@/lib/data";
import Candle from "@/components/Candle";
export default function Chart(){
 const [t,setT]=useState("BBCA");
 useEffect(()=>{const s=localStorage.getItem("sw-ticker");if(s&&STOCKS.some(x=>x.ticker===s))setT(s);},[]);
 const s=STOCKS.find(x=>x.ticker===t);
 return <>
  <div className="chartbar">
    <select value={t} onChange={e=>setT(e.target.value)}>
      {STOCKS.map(x=><option key={x.ticker}>{x.ticker}</option>)}</select>
    <b>Rp{s.price.toLocaleString("id-ID")}</b>
    <span className={s.chg>=0?"up":"down"}>{s.chg>0?"+":""}{s.chg.toFixed(2)}%</span>
    <span className="live">data contoh</span>
  </div>
  <div className="panel chartpanel"><Candle key={t} base={s.price}/></div>
  <div className="detail">
    <span>RSI<b>{s.rsi}</b></span><span>Volx<b>{s.volx.toFixed(1)}x</b></span>
    <span>Skor<b>{s.skor}</b></span>
    <span>Nilai transaksi<b>Rp{(s.value/1e9).toFixed(0)} M</b></span>
  </div>
 </>;
}