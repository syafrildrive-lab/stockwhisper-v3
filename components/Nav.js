"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
const MENU=[["/","Dashboard","▦"],["/radar","Radar","◎"],["/chart","Chart","⌁"],["/watchlist","Watchlist","★"]];
export default function Nav(){
 const path=usePathname();
 return <>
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