"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useRef,useState} from "react";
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
 const navRef=useRef(null),[pill,setPill]=useState(null);
 useEffect(()=>{setOpen(false);},[path]);
 useEffect(()=>{
  const atur=()=>{
   const nav=navRef.current,el=nav?.querySelector(".menu.on");
   if(!nav||!el){setPill(null);return;}
   const a=el.getBoundingClientRect(),b=nav.getBoundingClientRect();
   setPill({x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height});
  };
  atur();
  window.addEventListener("resize",atur);
  return ()=>window.removeEventListener("resize",atur);
 },[path,collapsed,open]);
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
 const aktif=MENU.find(m=>m[0]===path)||MENU[0];
 return <>
  {open&&<div className="menuback" onClick={()=>setOpen(false)}/>}
  <div className={"sidegap"+(collapsed?" mini":"")} aria-hidden="true"/>
  <aside className={"side"+(open?" open":"")+(collapsed?" mini":"")}>
   <div className="sideglass">
    {collapsed?(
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
        <button type="button" className="sidebtn collapsebtn" aria-label="Menciutkan sidebar" title="Menciutkan sidebar" onClick={()=>setCollapsed(true)}>{"<"}</button>
       </div>
       <nav className="menunav" ref={navRef}>
        {pill&&<span className="menupill" aria-hidden="true" style={{transform:`translate(${pill.x}px,${pill.y}px)`,width:pill.w,height:pill.h}}/>}
        {MENU.map(([href,label,icon])=>
         <Link key={href} href={href} className={"menu"+(path===href?" on":"")}>
          <i>{icon}</i>{label}</Link>)}
       </nav>
       <div className="sideihsg"><small>IHSG</small><b>7.284,15</b>
        <span className="up">+30,42 (+0,42%)</span>
        <div className="sidefoot">PROTOTIPE<br/>data contoh</div></div>
      </div>
      <div className="sidestrip" aria-hidden="true">
       <span className="stripico">{aktif[2]}</span>
       <span className="striptxt">STOCKWHISPER</span>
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
