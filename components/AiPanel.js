"use client";
import {useEffect,useRef,useState} from "react";
import {Skeleton} from "@/components/ui";
export default function AiPanel(){
 const [data,setData]=useState(null);
 const kartu=useRef(null);
 // Tampilan saja: shine border hanya berjalan saat kartu terlihat di layar.
 useEffect(()=>{
  const el=kartu.current;
  if(!el||!("IntersectionObserver" in window))return;
  const io=new IntersectionObserver(([e])=>el.classList.toggle("shine-on",e.isIntersecting));
  io.observe(el);
  return ()=>io.disconnect();
 },[]);
 useEffect(()=>{fetch("/api/ai",{cache:"no-store"}).then(r=>r.json()).then(setData).catch(()=>setData({contoh:true}));},[]);
 return <section className="panel aipanel" ref={kartu}>
  <div className="phead"><h2>Analisa AI</h2>
   {data&&!data.contoh&&<span>Gemini · 1x panggil per scan</span>}</div>
  {!data?<div className="sk2" aria-hidden="true"><Skeleton/><Skeleton w="92%"/><Skeleton w="96%"/><Skeleton w="60%"/></div>
  :data.contoh?<p className="kosong">Analisa AI belum tersedia.</p>:<>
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
