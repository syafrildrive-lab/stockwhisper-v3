"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {rp,pct,cls} from "@/lib/data";

export default function TickerGlobal(){
  const path=usePathname();
  const [data,setData]=useState([]);
  useEffect(()=>{
    try{localStorage.removeItem("sw-lipat");}catch(e){}
    const terima=e=>setData(e.detail);
    window.addEventListener("sw-live",terima);
    return ()=>window.removeEventListener("sw-live",terima);
  },[]);
  // Hasil scan terakhir yang tersimpan (dipakai juga oleh Dashboard dan Radar)
  useEffect(()=>{
    try{
      const simpan=JSON.parse(localStorage.getItem("radar-live-v6"))?.data;
      if(simpan?.length)setData(lama=>lama.length?lama:simpan);
    }catch(e){}
  },[path]);
  if(path.startsWith("/chart"))return null;
  const isi=data.filter(s=>Number.isFinite(s.price)&&Number.isFinite(s.chg))
    .sort((a,b)=>b.valueJt-a.valueJt).slice(0,20);
  return <div className="tapebar"><div className="tape"><div className="tapein">
    {isi.length?[...isi,...isi].map((s,i)=>
      <span key={i}><b>{s.ticker}</b> {rp(s.price)} <em className={cls(s.chg)}>{pct(s.chg).replace(".",",")}</em></span>)
      :<span>Menunggu data scan…</span>}
  </div></div></div>;
}
