"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {STOCKS} from "@/lib/data";
const MENU=[["/","Dashboard","▦"],["/radar","Radar","◎"],["/charttv","Chart","⌁"],["/watchlist","Watchlist","★"]];
export function Topbar(){
 const path=usePathname(),router=useRouter();
 const [light,setLight]=useState(false),[q,setQ]=useState("");
 useEffect(()=>{const t=localStorage.getItem("sw-theme")==="light";setLight(t);document.documentElement.dataset.theme=t?"light":"dark";},[]);
 const toggle=()=>{const t=!light;setLight(t);document.documentElement.dataset.theme=t?"light":"dark";localStorage.setItem("sw-theme",t?"light":"dark");};
 const hasil=q?STOCKS.filter(s=>s.ticker.includes(q)||s.nama.toUpperCase().includes(q)).slice(0,6):[];
 const buka=t=>{localStorage.setItem("sw-ticker",t);setQ("");router.push("/charttv");};
 return <>
  <div className="topbar">
    <button className="burger" aria-label="Buka menu" onClick={()=>window.dispatchEvent(new Event("sw-menu"))}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    <div className="mlogo">STOCK<span>WHISPER</span></div>
    <div className="topsearch">
      <input placeholder="Cari kode atau nama saham (cth. BBCA)" value={q}
        onChange={e=>setQ(e.target.value.toUpperCase())}/>
      {hasil.length>0&&<div className="suggest">{hasil.map(s=>
        <button key={s.ticker} onClick={()=>buka(s.ticker)}>
          <span><b>{s.ticker}</b> <small>{s.nama}</small></span>
          <span className={s.chg>=0?"up":"down"}>{s.chg>0?"+":""}{s.chg.toFixed(2)}%</span>
        </button>)}</div>}
    </div>
    <button className="themebtn" onClick={toggle} aria-label="Ganti mode gelap terang" title={light?"Mode gelap":"Mode terang"}>
     {light
      ? <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>
      : <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>}
    </button>
  </div>
 </>;
}
export default function Nav(){
 const path=usePathname();
 const [open,setOpen]=useState(false);
 const [collapsed,setCollapsed]=useState(false);
 const [hp,setHp]=useState(false),[menciut,setMenciut]=useState(false);
 const idx=MENU.findIndex(m=>m[0]===path);
 const mini=collapsed&&!hp; // rail kecil hanya untuk layar lebar
 useEffect(()=>{
  const mq=window.matchMedia("(max-width:760px)"),atur=()=>setHp(mq.matches);
  atur();mq.addEventListener("change",atur);
  return ()=>mq.removeEventListener("change",atur);
 },[]);
 useEffect(()=>{
  if(!open||!hp)return;
  const el=[document.documentElement,document.body],lama=el.map(e=>e.style.overflow);
  el.forEach(e=>{e.style.overflow="hidden";});
  return ()=>el.forEach((e,i)=>{e.style.overflow=lama[i];});
 },[open,hp]);
 const tutup=()=>setOpen(false);
 const lipat=()=>{
  if(hp){tutup();return;}
  const diam=window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  setMenciut(true);
  setTimeout(()=>{setCollapsed(true);setMenciut(false);},diam?0:130);
 };
 useEffect(()=>{setOpen(false);},[path]);
 useEffect(()=>{
  const toggle=()=>setOpen(o=>!o);
  window.addEventListener("sw-menu",toggle);
  let x0=null,y0=null;
  const ts=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;};
  const te=e=>{if(x0===null)return;
   const dx=e.changedTouches[0].clientX-x0,dy=Math.abs(e.changedTouches[0].clientY-y0);
   if(dy<60){if(x0<28&&dx>60)setOpen(true);if(dx<-70)setOpen(false);}
   x0=null;};
  window.addEventListener("touchstart",ts,{passive:true});
  window.addEventListener("touchend",te,{passive:true});
  return ()=>{window.removeEventListener("sw-menu",toggle);
   window.removeEventListener("touchstart",ts);window.removeEventListener("touchend",te);};
 },[]);
 return <>
  {open&&<div className="menuback" onClick={tutup}/>}
  <div className={"sidegap"+(mini?" mini":"")} aria-hidden="true"/>
  <aside className={"side"+(open?" open":"")+(mini?" mini":"")+(menciut?" menciut":"")}>
   <div className="sideglass">
    {mini?(
     <div className="railbody">
      <button type="button" className="railbtn expandbtn" aria-label="Mengembangkan sidebar" title="Mengembangkan sidebar" onClick={()=>setCollapsed(false)}>{">"}</button>
      <nav className="railnav">
       {MENU.map(([href,label,icon])=>
        <Link key={href} href={href} title={label} aria-label={label} className={"railmenu"+(path===href?" on":"")}>
         <i>{icon}</i></Link>)}
      </nav>
     </div>
    ):(
     <div className="panelwrap">
      <div className="sidebody">
       <div className="sidehead">
        <div className="logodot" aria-hidden="true">S</div>
        <div className="logotxt">
         <div className="logo">STOCK<span>WHISPER</span></div>
         <div className="tag">IDX SCREENER RADAR</div>
        </div>
        <button type="button" className="sidebtn collapsebtn" aria-label={hp?"Tutup menu":"Menciutkan sidebar"} title={hp?"Tutup menu":"Menciutkan sidebar"} onClick={lipat}>{"<"}</button>
       </div>
       <nav className="menunav">
        {idx>=0&&<span className="menupill" aria-hidden="true" style={{transform:`translateY(${idx*50}px)`}}/>}
        {MENU.map(([href,label,icon])=>
         <Link key={href} href={href} onClick={tutup} className={"menu"+(path===href?" on":"")}>
          <i>{icon}</i><span className="lbl">{label}</span></Link>)}
       </nav>
      </div>
     </div>
    )}
   </div>
  </aside>
  <nav className="bottomnav">{MENU.map(([href,label,icon])=>
    <Link key={href} href={href} className={path===href?"on":""}>
      <i>{icon}</i><small>{label}</small></Link>)}</nav>
 </>;
}
