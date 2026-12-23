
"use client";
import {useState} from "react";
import {STOCKS} from "@/lib/data";
import ChartCustom from "@/components/ChartCustom";
import AiDetail from "@/components/AiDetail";
import Berita from "@/components/Berita";
export default function Chart(){
 const [t,setT]=useState("BBCA"),[a,setA]=useState(null);
 const s=STOCKS.find(x=>x.ticker===t);
 return <>
  <div className="chartbar">
   <select value={s?t:""} onChange={e=>{setT(e.target.value);setA(null);}}>
    {!s&&<option value="">{t}</option>}
    {STOCKS.map(x=><option key={x.ticker}>{x.ticker}</option>)}</select>
   <input className="tickinput" placeholder="Ticker lain, mis. KDSI"
    onKeyDown={e=>{if(e.key==="Enter"&&e.target.value.trim()){
     setT(e.target.value.trim().toUpperCase());setA(null);}}}/>
   <b>{s?s.nama:t}</b>
  </div>
  <div className="panel chartpanel">
   <ChartCustom key={t} ticker={t} onAnalisa={setA}/></div>
  <AiDetail key={t} ticker={t} a={a}/>
  <Berita key={"b"+t} ticker={t}/>
 </>;
}
