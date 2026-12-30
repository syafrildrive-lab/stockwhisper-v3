"use client";
import {useEffect,useState} from "react";
import {SkeletonList} from "@/components/ui";
export default function AiPanel(){
 const [data,setData]=useState(null);
 useEffect(()=>{fetch("/api/ai",{cache:"no-store"}).then(r=>r.json()).then(setData).catch(()=>{});},[]);
 return <section className="panel aipanel">
  <div className="phead"><h2>ANALISA AI</h2>
   <span>{data?(data.contoh?"contoh, key belum dipasang":"Gemini · 1x panggil per scan"):"menganalisa..."}</span></div>
  {!data?<><p className="aturan">Menunggu hasil analisa...</p><SkeletonList baris={2} tinggi={56}/></>:<>
   <p className="airingkas">{data.ringkasan}</p>
   <div className="ailist">{data.saham?.slice(0,6).map(s=>
    <div className="airow" key={s.ticker}>
     <b>{s.ticker}</b>
     <span className={"ailabel "+(s.label==="LAYAK DIPANTAU"?"layak":s.label==="PANTAU"?"pantau":"lewati")}>{s.label}</span>
     <small>{s.alasan}</small>
    </div>)}</div>
  </>}
 </section>;
}
