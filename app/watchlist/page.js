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
  <header className="pagehead"><h1>Watchlist <span className="live">● {list.length} SAHAM</span></h1></header>
  <div className="panel watchlist">
   {STOCKS.filter(s=>list.includes(s.ticker)).map(s=><div className="watchitem" key={s.ticker}>
     <div className="watchrow"><button className="star on" aria-label={"Hapus "+s.ticker+" dari watchlist"} onClick={()=>toggle(s.ticker)}>★</button>
     <div className="watchisi"><Row s={s} right={"skor "+s.skor}/></div></div>
     <Badges list={s.badge}/></div>)}
   {!list.length&&<p className="kosong">Kosong. Tambah dari daftar di bawah.</p>}
  </div>
  <h3 className="grup">TAMBAH SAHAM</h3>
  <div className="chips">{STOCKS.map(s=><button key={s.ticker}
    className={list.includes(s.ticker)?"on":""} onClick={()=>toggle(s.ticker)}>
    {list.includes(s.ticker)?"★ ":""}{s.ticker}</button>)}</div>
 </>;
}