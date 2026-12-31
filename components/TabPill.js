"use client";
import {useEffect,useLayoutEffect,useRef,useState} from "react";

// Pill biru yang bergeser di belakang tab aktif, plus kilap tiap tab dipencet.
// Tombol tab tetap milik halaman (anak komponen ini), handler-nya tidak disentuh.
export default function TabPill({aktif,children}){
 const wadah=useRef(null),pill=useRef(null),siap=useRef(false);
 const [tekan,setTekan]=useState(0);

 const taruh=geser=>{
  const w=wadah.current,p=pill.current,t=w&&w.querySelector("button.on");
  if(!t)return;
  if(!geser)p.style.transition="none";
  p.style.width=t.offsetWidth+"px";
  p.style.transform="translateX("+t.offsetLeft+"px)";
  if(!geser){void p.offsetWidth;p.style.transition="";} // pasang posisi dulu, baru transisi aktif lagi
 };

 // ganti tab: geser. Pasang pertama: langsung di tempat.
 useLayoutEffect(()=>{
  taruh(siap.current);
  siap.current=true;
  wadah.current.dataset.siap="1";
 },[aktif]);

 // animasi surge berhenti saat tab tidak terlihat
 useEffect(()=>{
  const w=wadah.current;
  if(!("IntersectionObserver" in window))return;
  const io=new IntersectionObserver(([e])=>w.classList.toggle("diam",!e.isIntersecting));
  io.observe(w);
  return ()=>io.disconnect();
 },[]);

 // layar di-resize / HP diputar / font selesai dimuat: tempel ulang tanpa geser
 useEffect(()=>{
  const w=wadah.current,ro=new ResizeObserver(()=>taruh(false));
  ro.observe(w);
  w.querySelectorAll("button").forEach(b=>ro.observe(b));
  return ()=>ro.disconnect();
 },[]);

 return <div ref={wadah} className="chips tabs" onClick={e=>{if(e.target.closest("button"))setTekan(n=>n+1);}}>
  <span ref={pill} className="tabpill" aria-hidden="true">
   <svg className="arus"><filter id="sw-arus" filterUnits="userSpaceOnUse" x="-10" y="-10" width="400" height="80">
     <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <g filter="url(#sw-arus)"><rect x="2" y="2" rx="7" pathLength="100"/></g></svg>{tekan>0&&<i key={tekan} className="kilap"/>}</span>
  {children}
 </div>;
}
