"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {STOCKS} from "@/lib/data";
const MENU=[["/","Dashboard","▦"],["/radar","Radar","◎"],["/chart","Chart","⌁"],["/watchlist","Watchlist","★"]];
export function Topbar(){
 const path=usePathname(),router=useRouter();
 const [light,setLight]=useState(false),[q,setQ]=useState("");
 useEffect(()=>{const t=localStorage.getItem("sw-theme")==="light";setLight(t);document.documentElement.dataset.theme=t?"light":"dark";},[]);
 const toggle=()=>{const t=!light;setLight(t);document.documentElement.dataset.theme=t?"light":"dark";localStorage.setItem("sw-theme",t?"light":"dark");};
 const hasil=q?STOCKS.filter(s=>s.ticker.includes(q)||s.nama.toUpperCase().includes(q)).slice(0,6):[];
 const buka=t=>{localStorage.setItem("sw-ticker",t);setQ("");router.push("/chart");};
 return <>
  <div className="topbar">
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
 return <>
  <aside className="side">
    <div className="logo">STOCK<span>WHISPER</span></div>
    <div className="tag">IDX SCREENER RADAR</div>
    <nav>{MENU.map(([href,label,icon])=>
      <Link key={href} href={href} className={"menu"+(path===href?" on":"")}>
        <i>{icon}</i>{label}</Link>)}</nav>
    <div className="sideihsg"><small>IHSG</small><b>7.284,15</b>
      <span className="up">+30,42 (+0,42%)</span>
      <div className="sidefoot">PROTOTIPE<br/>data contoh</div></div>
  </aside>
  <nav className="bottomnav">{MENU.map(([href,label,icon])=>
    <Link key={href} href={href} className={path===href?"on":""}>
      <i>{icon}</i><small>{label}</small></Link>)}</nav>
 </>;
}
