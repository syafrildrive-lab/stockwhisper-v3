"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
const MENU=[["/","Dashboard","▦"],["/radar","Radar","◎"],["/chart","Chart","⌁"],["/watchlist","Watchlist","★"]];
export default function Nav(){
 const path=usePathname();
 const [light,setLight]=useState(false);
 useEffect(()=>{const t=localStorage.getItem("sw-theme")==="light";setLight(t);document.documentElement.dataset.theme=t?"light":"dark";},[]);
 const toggle=()=>{const t=!light;setLight(t);document.documentElement.dataset.theme=t?"light":"dark";localStorage.setItem("sw-theme",t?"light":"dark");};
 return <>
  <button className="themebtn" onClick={toggle} aria-label="Ganti mode gelap terang" title={light?"Mode gelap":"Mode terang"}>
   {light
    ? <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>
    : <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>}
  </button>
  <aside className="side">
    <div className="logo">STOCK<span>WHISPER</span></div>
    <div className="tag">IDX SCREENER RADAR</div>
    <nav>{MENU.map(([href,label,icon])=>
      <Link key={href} href={href} className={"menu"+(path===href?" on":"")}>
        <i>{icon}</i>{label}</Link>)}</nav>
    <div className="sidefoot">PROTOTIPE<br/>data contoh</div>
  </aside>
  <nav className="bottomnav">{MENU.map(([href,label,icon])=>
    <Link key={href} href={href} className={path===href?"on":""}>
      <i>{icon}</i><small>{label}</small></Link>)}</nav>
 </>;
}