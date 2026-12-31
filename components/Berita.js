"use client";
import {useEffect,useState} from "react";
import {SkeletonList} from "@/components/ui";
const jam=w=>{const d=new Date(w);if(isNaN(d))return "";
 return d.toLocaleString("id-ID",{timeZone:"Asia/Jakarta",
  day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})
  .replace(/\./g,":")+" WIB";};
export default function Berita({ticker}){
 const [items,setItems]=useState(null);
 useEffect(()=>{let hidup=true;setItems(null);
  fetch("/api/berita?ticker="+ticker).then(r=>r.json())
   .then(d=>{if(hidup)setItems(d.items||[]);})
   .catch(()=>{if(hidup)setItems([]);});
  return()=>{hidup=false;};},[ticker]);
 return <section className="panel berita">
  <div className="phead"><h2>Berita · {ticker}</h2>
   <span className="live">7 hari terakhir</span></div>
  {items===null&&<><p className="aturan">Memuat berita...</p><SkeletonList baris={3} tinggi={44}/></>}
  {items&&items.length===0&&
   <p className="kosong">Belum ada berita {ticker} minggu ini.</p>}
  {items&&items.map((x,i)=>
   <a key={i} className="beritarow" href={x.link}
    target="_blank" rel="noreferrer">
    <small>{jam(x.waktu)} · {x.sumber}</small>
    <b>{x.judul}</b>
   </a>)}
 </section>;
}
