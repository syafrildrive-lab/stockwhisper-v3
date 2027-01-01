"use client";
import {useEffect,useRef,useState} from "react";
import {byId,rp,pct,cls} from "@/lib/data";

// Ikon SVG sendiri, tanpa library ikon.
const PATH={
 dashboard:<><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>,
 radar:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6.4-6.4"/></>,
 chart:<><path d="M7 3v3M7 15v6M17 3v6M17 18v3"/><rect x="4.5" y="6" width="5" height="9" rx="1"/><rect x="14.5" y="9" width="5" height="9" rx="1"/></>,
 star:<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>,
 menu:<path d="M4 6h16M4 12h16M4 18h16"/>,
 search:<><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></>,
 panel:<><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/></>,
 close:<path d="M6 6l12 12M18 6L6 18"/>,
 chat:<path d="M4 5h16v11H10l-5 4v-4H4z"/>,
};
export function Icon({name,size=18}){
 return <svg className="ikon" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
  strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATH[name]}</svg>;
}

// Angka bergerak (gaya Magic UI "number ticker"). Hanya tampilan.
export function NumberTicker({value}){
 const [n,setN]=useState(value),lama=useRef(0);
 useEffect(()=>{
  const awal=lama.current;
  if(awal===value||window.matchMedia("(prefers-reduced-motion:reduce)").matches){lama.current=value;setN(value);return;}
  let id,t0=null;
  const jalan=t=>{if(t0===null)t0=t;
   const p=Math.min(1,(t-t0)/600),now=Math.round(awal+(value-awal)*(1-Math.pow(1-p,3)));
   lama.current=now;setN(now);
   if(p<1)id=requestAnimationFrame(jalan);};
  id=requestAnimationFrame(jalan);
  return ()=>cancelAnimationFrame(id);
 },[value]);
 return <>{n.toLocaleString("id-ID")}</>;
}

export function Skeleton({w="100%",h=14}){return <span className="sk" style={{width:w,height:h}} aria-hidden="true"/>;}
export function SkeletonList({baris=4,tinggi=34}){
 return <div className="sklist" aria-hidden="true">{Array.from({length:baris},(_,i)=><Skeleton key={i} h={tinggi}/>)}</div>;
}

// Skeleton seukuran baris Radar dan baris saham biasa
export function SkBaris({n=4}){return Array.from({length:n},(_,i)=><div className="baris" key={i} aria-hidden="true">
 <Skeleton w={14}/><div className="b-atas"><Skeleton w={52} h={16}/><Skeleton w={38}/></div><div className="b-bawah"><Skeleton w="70%" h={11}/></div><div className="b-skor"><Skeleton w={40} h={10}/></div>
 <div className="b-kanan sk2" style={{justifyItems:"end"}}><Skeleton w={60}/><Skeleton w={44} h={12}/></div></div>);}
export function SkRow({n=1}){return Array.from({length:n},(_,i)=><div className="row" key={i} aria-hidden="true">
 <div className="tk sk2"><Skeleton w={90} h={16}/><Skeleton w="60%" h={11}/></div><div className="pr sk2" style={{justifyItems:"end"}}><Skeleton w={60}/><Skeleton w={44} h={12}/></div></div>);}

// VS belum terhitung: tidak tampil apa pun.
export function Spike({vs}){
 if(vs==null||!Number.isFinite(+vs))return null;
 return <span className={"spike"+(+vs<1?" lemah":"")} aria-label={"Volume "+Number(vs).toFixed(1)+" kali"}>
  <svg viewBox="0 0 10 10" width="9" height="9" fill="currentColor" aria-hidden="true"><path d="M6 0L1 6h3l-1 4 6-6H6z"/></svg>{Number(vs).toFixed(1)}x</span>;}
export const kelasSkor=n=>n>=70?"skor-t":n>=45?"skor-s":"skor-r";

// Nama emiten untuk tampilan saja, dari daftar emiten yang sama dengan daftar kode screener
const URL_NAMA="https://raw.githubusercontent.com/wildangunawan/Dataset-Saham-IDX/master/List%20Emiten/all.csv";
export function useNamaEmiten(){
 const [peta,setPeta]=useState({});
 useEffect(()=>{
  try{const c=JSON.parse(localStorage.getItem("sw-nama"));if(c){setPeta(c);return;}}catch(e){}
  fetch(URL_NAMA).then(r=>r.ok?r.text():"").then(t=>{
   const baris=t.trim().split(/\r?\n/).map(l=>(l.match(/("[^"]*"|[^,]*)(,|$)/g)||[]).map(x=>x.replace(/,$/,"").replace(/^"|"$/g,"").trim()));
   const i=(baris[0]||[]).findIndex(h=>/^(name|nama)$/i.test(h));
   if(i<0)return;
   const m=Object.fromEntries(baris.slice(1).filter(b=>b[i]).map(b=>[b[0].toUpperCase().replace(/\.JK$/,""),b[i]]));
   setPeta(m);try{localStorage.setItem("sw-nama",JSON.stringify(m));}catch(e){}
  }).catch(()=>{});
 },[]);
 return peta;
}

export function Badges({list}){return <span className="badges">{list.map(id=>
 <em key={id}>{byId(id)?.nama||id}</em>)}</span>;}
export function Row({s}){return <div className="row">
 <div className="tk"><b>{s.ticker}</b><Spike vs={s.vs}/><small>{s.nama}</small><span className={"b-skor "+kelasSkor(s.skor)}>Skor {s.skor}</span></div>
 <div className="pr"><b>{rp(s.price)}</b><span className={cls(s.chg)}>{pct(s.chg)}</span></div>
</div>;}
export function SkorBar({skor}){return <div className="skorbar">
 <i style={{width:skor+"%"}}/><b>{skor}</b></div>;}
