"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {STOCKS} from "@/lib/data";
import {Icon} from "@/components/ui";
import ThemeToggle from "@/components/ThemeToggle";
const MENU=[["/","Dashboard","dashboard"],["/radar","Radar","radar"],["/charttv","Chart","chart"],["/watchlist","Watchlist","star"]];
export function Topbar(){
 const router=useRouter();
 const [q,setQ]=useState("");
 const hasil=q?STOCKS.filter(s=>s.ticker.includes(q)||s.nama.toUpperCase().includes(q)).slice(0,6):[];
 const buka=t=>{localStorage.setItem("sw-ticker",t);setQ("");router.push("/charttv");};
 return <>
  <div className="topbar">
    <button className="burger" aria-label="Buka menu" onClick={()=>window.dispatchEvent(new Event("sw-menu"))}>
      <Icon name="menu" size={20}/></button>
    <div className="mlogo">Stock<span>Whisper</span></div>
    <div className="topsearch">
      <Icon name="search" size={16}/>
      <input placeholder="Cari kode atau nama saham (cth. BBCA)" value={q}
        onChange={e=>setQ(e.target.value.toUpperCase())}/>
      {hasil.length>0&&<div className="suggest">{hasil.map(s=>
        <button key={s.ticker} onClick={()=>buka(s.ticker)}>
          <span><b>{s.ticker}</b> <small>{s.nama}</small></span>
          <span className={s.chg>=0?"up":"down"}>{s.chg>0?"+":""}{s.chg.toFixed(2)}%</span>
        </button>)}</div>}
    </div>
    <ThemeToggle/>
  </div>
 </>;
}
export default function Nav(){
 const path=usePathname();
 const [open,setOpen]=useState(false);
 const [collapsed,setCollapsed]=useState(false);
 const [hp,setHp]=useState(false),[menciut,setMenciut]=useState(false);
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
 useEffect(()=>{if(window.matchMedia("(min-width:761px) and (max-width:1023px)").matches)setCollapsed(true);},[]); // tablet: mulai sebagai ikon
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
      <div className="logodot" aria-hidden="true">S</div>
      <nav className="railnav">
       {MENU.map(([href,label,icon])=>
        <Link key={href} href={href} title={label} aria-label={label} aria-current={path===href?"page":undefined} className={"railmenu"+(path===href?" on":"")}>
         <Icon name={icon}/></Link>)}
      </nav>
      <button type="button" className="railbtn expandbtn" aria-label="Mengembangkan sidebar" title="Mengembangkan sidebar" onClick={()=>setCollapsed(false)}><Icon name="panel"/></button>
     </div>
    ):(
     <div className="panelwrap">
      <div className="sidebody">
       <div className="sidehead">
        <div className="logodot" aria-hidden="true">S</div>
        <div className="logo">Stock<span>Whisper</span></div>
        <button type="button" className="sidebtn collapsebtn" aria-label={hp?"Tutup menu":"Menciutkan sidebar"} title={hp?"Tutup menu":"Menciutkan sidebar"} onClick={lipat}><Icon name={hp?"close":"panel"} size={16}/></button>
       </div>
       <nav className="menunav">
        {MENU.map(([href,label,icon])=>
         <Link key={href} href={href} onClick={tutup} aria-current={path===href?"page":undefined} className={"menu"+(path===href?" on":"")}>
          <Icon name={icon}/><span className="lbl">{label}</span></Link>)}
       </nav>
      </div>
     </div>
    )}
   </div>
  </aside>
  <nav className="bottomnav">{MENU.map(([href,label,icon])=>
    <Link key={href} href={href} className={path===href?"on":""}>
      <Icon name={icon} size={20}/><small>{label}</small></Link>)}</nav>
 </>;
}
