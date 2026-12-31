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

 // layar di-resize / HP diputar / font selesai dimuat: tempel ulang tanpa geser
 useEffect(()=>{
  const w=wadah.current,ro=new ResizeObserver(()=>taruh(false));
  ro.observe(w);
  w.querySelectorAll("button").forEach(b=>ro.observe(b));
  return ()=>ro.disconnect();
 },[]);

 return <div ref={wadah} className="chips tabs" onClick={e=>{if(e.target.closest("button"))setTekan(n=>n+1);}}>
  <span ref={pill} className="tabpill" aria-hidden="true">{tekan>0&&<i key={tekan} className="kilap"/>}</span>
  {children}
 </div>;
}
