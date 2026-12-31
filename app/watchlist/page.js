"use client";
import {useEffect,useState} from "react";
import {STOCKS} from "@/lib/data";
import {Row,Badges,SkRow,useNamaEmiten} from "@/components/ui";
export default function Watchlist(){
 const [list,setList]=useState(["BBCA","ANTM","BRMS"]);
 const namaEmiten=useNamaEmiten();
 const [data,setData]=useState(null); // hasil scan asli; null = belum dibaca
 useEffect(()=>{let d=[];try{d=JSON.parse(localStorage.getItem("radar-live-v6"))?.data||[];}catch(e){}
   setData(d);},[]);
 useEffect(()=>{const s=localStorage.getItem("sw-watch");
   if(s)setList(JSON.parse(s));},[]);
 const toggle=t=>{const n=list.includes(t)?list.filter(x=>x!==t):[...list,t];
   setList(n);localStorage.setItem("sw-watch",JSON.stringify(n));};
 return <>
  <header className="pagehead"><h1>Watchlist <span className="live">● {list.length} SAHAM</span></h1></header>
  <div className="panel watchlist">
   {list.map(t=>{const x=data?.find(d=>d.ticker===t),ada=x&&Number.isFinite(x.price)&&Number.isFinite(x.chg);
     return <div className="watchitem" key={t}>
     <div className="watchrow"><button className="star on" aria-label={"Hapus "+t+" dari watchlist"} onClick={()=>toggle(t)}>★</button>
     <div className="watchisi">{!data?<SkRow/>:ada?<Row s={{...x,nama:x.nama&&x.nama!==t?x.nama:namaEmiten[t]||""}}/>
       :<div className="row"><div className="tk"><b>{t}</b><small>Belum ada data scan. Buka Radar untuk memuat.</small></div></div>}</div></div>
     {ada&&<Badges list={x.badge}/>}</div>;})}
   {!list.length&&<p className="kosong">Kosong. Tambah dari daftar di bawah.</p>}
  </div>
  <h3 className="grup">Tambah saham</h3>
  <div className="chips">{STOCKS.map(s=><button key={s.ticker}
    className={list.includes(s.ticker)?"on":""} onClick={()=>toggle(s.ticker)}>
    {list.includes(s.ticker)?"★ ":""}{s.ticker}</button>)}</div>
 </>;
}