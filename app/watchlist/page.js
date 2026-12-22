"use client";
import {useEffect,useState} from "react";
import {STOCKS} from "@/lib/data";
import {Row,Badges} from "@/components/ui";
export default function Watchlist(){
 const [list,setList]=useState(["BBCA","ANTM","BRMS"]);
 useEffect(()=>{const s=localStorage.getItem("sw-watch");
   if(s)setList(JSON.parse(s));},[]);
 const toggle=t=>{const n=list.includes(t)?list.filter(x=>x!==t):[...list,t];
   setList(n);localStorage.setItem("sw-watch",JSON.stringify(n));};
 return <>
  <h1>WATCHLIST <span className="live">● {list.length} SAHAM</span></h1>
  <div className="panel">
   {STOCKS.filter(s=>list.includes(s.ticker)).map(s=><div key={s.ticker}>
     <div className="watchrow"><button className="star on" onClick={()=>toggle(s.ticker)}>★</button>
     <div style={{flex:1}}><Row s={s} right={"skor "+s.skor}/></div></div>
     <Badges list={s.badge}/></div>)}
   {!list.length&&<p className="kosong">Kosong. Tambah dari daftar di bawah.</p>}
  </div>
  <h3 className="grup">TAMBAH SAHAM</h3>
  <div className="chips">{STOCKS.map(s=><button key={s.ticker}
    className={list.includes(s.ticker)?"on":""} onClick={()=>toggle(s.ticker)}>
    {list.includes(s.ticker)?"★ ":""}{s.ticker}</button>)}</div>
 </>;
}