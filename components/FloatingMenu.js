"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";

const KUNCI="sw-ai-posisi", DIAM=3000;
const BAWAH_MIN=112, ATAS=72, UKURAN=48; // jarak dari menu bawah dan header

export default function FloatingMenu(){
 const path=usePathname()||"";
 // Pagar: hanya project yang memasang NEXT_PUBLIC_AI_PANEL=1
 if(process.env.NEXT_PUBLIC_AI_PANEL!=="1"||path==="/ai"||path.startsWith("/ai/"))return null;
 return <Tombol/>;
}

function Tombol(){
 const [aktif,setAktif]=useState(false);
 const [buka,setBuka]=useState(false);
 const [bawah,setBawah]=useState(BAWAH_MIN);
 const waktu=useRef(null), geser=useRef(null), baruGeser=useRef(false);

 const batas=v=>Math.max(BAWAH_MIN,Math.min(v,window.innerHeight-ATAS-UKURAN));
 const tidur=()=>{clearTimeout(waktu.current);waktu.current=setTimeout(()=>setAktif(false),DIAM);};
 const bangun=()=>{setAktif(true);tidur();};

 useEffect(()=>{
  try{const v=parseFloat(localStorage.getItem(KUNCI));if(Number.isFinite(v))setBawah(batas(v));}catch(e){}
  let jeda;
  const gulir=()=>{clearTimeout(jeda);jeda=setTimeout(bangun,150);}; // selesai scroll
  const ukur=()=>setBawah(batas);
  window.addEventListener("scroll",gulir,{capture:true,passive:true});
  window.addEventListener("resize",ukur);
  return ()=>{clearTimeout(jeda);clearTimeout(waktu.current);
   window.removeEventListener("scroll",gulir,{capture:true});window.removeEventListener("resize",ukur);};
 },[]);

 useEffect(()=>{
  if(!buka)return;
  const esc=e=>{if(e.key==="Escape")setBuka(false);};
  window.addEventListener("keydown",esc);
  return ()=>window.removeEventListener("keydown",esc);
 },[buka]);

 function turun(e){
  e.currentTarget.setPointerCapture(e.pointerId);
  geser.current={y:e.clientY,awal:bawah,akhir:bawah,pindah:false};
  baruGeser.current=false;
  clearTimeout(waktu.current);setAktif(true);
 }
 function jalan(e){
  const g=geser.current;if(!g)return;
  const d=g.y-e.clientY;
  if(Math.abs(d)>6)g.pindah=true;
  if(g.pindah){g.akhir=batas(g.awal+d);setBawah(g.akhir);}
 }
 function lepas(){
  const g=geser.current;if(!g)return;
  geser.current=null;baruGeser.current=g.pindah;tidur();
  if(g.pindah){try{localStorage.setItem(KUNCI,String(g.akhir));}catch(e){}}
 }

 return <>
  <style>{CSS}</style>
  <button type="button" className={"sw-ai"+(aktif?" aktif":"")} aria-label="Buka AI StockWhisper"
   style={{bottom:`calc(${bawah}px + env(safe-area-inset-bottom, 0px))`}}
   onPointerDown={turun} onPointerMove={jalan} onPointerUp={lepas} onPointerCancel={lepas}
   onClick={()=>{if(baruGeser.current){baruGeser.current=false;return;}setBuka(true);}}>
   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M10 4c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7z"/>
    <path d="M18 3v5M15.500 5.500h5M18.500 17v4M16.500 19h4"/>
   </svg>
  </button>
  {buka&&<div className="sw-ai-latar" onClick={()=>setBuka(false)}>
   <div className="sw-ai-sheet" role="dialog" aria-modal="true" aria-label="AI StockWhisper" onClick={e=>e.stopPropagation()}>
    <div className="sw-ai-kepala"><b>AI StockWhisper</b>
     <button type="button" aria-label="Tutup" onClick={()=>setBuka(false)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
     </button></div>
   </div>
  </div>}
 </>;
}

const CSS=`
.sw-ai{position:fixed;right:14px;z-index:60;width:48px;height:48px;padding:0;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:transparent;color:var(--muted-foreground,#94a3b8);opacity:.5;cursor:pointer;touch-action:none;user-select:none;-webkit-tap-highlight-color:transparent;transition:background-color .25s,color .25s,opacity .25s,box-shadow .25s}
.sw-ai.aktif{background:var(--primary,#3b82f6);color:#fff;opacity:1;box-shadow:0 4px 14px rgba(37,99,235,.45)}
.sw-ai-latar{position:fixed;inset:0;z-index:1200;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.5);touch-action:none;animation:sw-ai-pudar .2s ease-out}
.sw-ai-sheet{width:100%;max-width:560px;min-height:40dvh;padding:12px 16px calc(16px + env(safe-area-inset-bottom,0px));background:var(--popover,#0f172a);color:var(--foreground,#e2e8f0);border:1px solid var(--border,#1e293b);border-radius:18px 18px 0 0;animation:sw-ai-naik .28s cubic-bezier(.2,.8,.2,1)}
.sw-ai-kepala{display:flex;align-items:center;justify-content:space-between;font-size:16px}
.sw-ai-kepala button{width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:transparent;border:0;color:inherit;cursor:pointer}
@keyframes sw-ai-pudar{from{opacity:0}}
@keyframes sw-ai-naik{from{transform:translateY(100%)}}
@media(prefers-reduced-motion:reduce){.sw-ai,.sw-ai-latar,.sw-ai-sheet{animation:none;transition:none}}
`;
