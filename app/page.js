"use client";
import {useEffect,useRef,useState} from "react";
import {STOCKS,SCREENERS,rp,pct,cls} from "@/lib/data";
import {Badges,SkorBar,NumberTicker,Skeleton,SkRow} from "@/components/ui";
import IhsgChart from "@/components/IhsgChart";
import AiPanel from "@/components/AiPanel";
const NAMA=Object.fromEntries(STOCKS.map(s=>[s.ticker,s.nama]));
const LIVE7=["spike","ara","naik","akum3","tidur","uang","turun"];
function badgeDari(a){const b=[];
 if(a.vs>=3&&a.valueJt>=500)b.push("spike");
 if(a.isAra)b.push("ara");
 if(a.chg>=7)b.push("naik");
 if(a.akumulasi)b.push("akum3");
 if(a.valueJt>=500&&a.med20ValJt<50)b.push("tidur");
 if(a.valueJt>=20000)b.push("uang");
 if(a.chg<=-5)b.push("turun");
 return b;}
function keKartu(a){return {...a,ticker:a.sym,nama:NAMA[a.sym]||a.sym,price:a.close,
 value:Math.round(a.valueJt),rsi:Math.round(a.rsi),volx:a.vs,skor:Math.round(a.skor),badge:badgeDari(a)};}
const fmt2=n=>n==null||!Number.isFinite(+n)?"–":Number(n).toLocaleString("id-ID",{minimumFractionDigits:2,maximumFractionDigits:2});
export default function Dashboard(){
 const [live,setLive]=useState([]);
 const [total,setTotal]=useState(0);
 const [status,setStatus]=useState("Scan screener...");
 const [ihsg,setIhsg]=useState(null);
 const mulai=useRef(false);
 useEffect(()=>{fetch("/api/chart?ticker=IHSG",{cache:"no-store"}).then(r=>r.json())
   .then(j=>{const c=(j.candles||[]).filter(x=>x&&x.c!=null);setIhsg(c.length>1?c:false);}).catch(()=>setIhsg(false));},[]);
 useEffect(()=>{
  if(mulai.current)return;mulai.current=true;
  let cache=null;
  try{cache=JSON.parse(localStorage.getItem("radar-live-v6")||"null");}catch(e){}
  if(cache&&cache.data&&cache.data.length){
   setLive(cache.data);setTotal(cache.data.length);
   const menit=Math.round((Date.now()-cache.t)/60000);
   setStatus(menit<1?"Hasil scan barusan.":"Hasil scan "+menit+" menit lalu.");
   if(Date.now()-cache.t<30*60000)return;
  }
  (async()=>{try{
   const {tickers}=await (await fetch("/api/screener?tickers=1")).json();
   setTotal(tickers.length);
   let hasil=[],gagal=[];
   for(let i=0;i<tickers.length;i+=25){
    setStatus("Scan "+Math.min(i+25,tickers.length)+"/"+tickers.length+" saham...");
    try{const r=await (await fetch("/api/screener?symbols="+tickers.slice(i,i+25).join(","))).json();
     hasil=[...hasil,...r.data];if(r.gagal)gagal.push(...r.gagal);
     setLive(hasil.map(keKartu));
    }catch(e){gagal.push(...tickers.slice(i,i+25));}
   }
   for(let i=0;i<gagal.length;i+=10){
    try{const r=await (await fetch("/api/screener?symbols="+gagal.slice(i,i+10).join(","))).json();
     hasil=[...hasil,...r.data];setLive(hasil.map(keKartu));}catch(e){}
   }
   const kartu=hasil.map(keKartu);setLive(kartu);
   const tgl=hasil.reduce((m,a)=>a.date>m?a.date:m,"");
   setStatus("Selesai scan "+hasil.length+" saham · data penutupan "+tgl);
   try{localStorage.setItem("radar-live-v6",JSON.stringify({t:Date.now(),data:kartu}));}catch(e){}
  }catch(e){setStatus("Scan gagal, coba refresh.");}})();
 },[]);
 const tape=[...live].sort((a,b)=>b.valueJt-a.valueJt).slice(0,20);
  useEffect(()=>{if(live&&live.length)window.dispatchEvent(new CustomEvent("sw-live",{detail:live}));},[live]);
 const naik=[...live].sort((a,b)=>b.chg-a.chg).slice(0,6);
 let conf=live.filter(s=>s.badge.length>=3).sort((a,b)=>b.skor-a.skor).slice(0,5);
 if(conf.length<5)conf=[...conf,...live.filter(s=>s.badge.length===2&&!conf.includes(s)).sort((a,b)=>b.skor-a.skor)].slice(0,5);
 const stats=LIVE7.map(id=>SCREENERS.find(s=>s.id===id)).filter(Boolean);
 const last=ihsg?ihsg[ihsg.length-1]:null,prev=ihsg?ihsg[ihsg.length-2]:null;
 const selisih=last&&prev?last.c-prev.c:0,chgI=prev?selisih/prev.c*100:0;
 // turunan khusus tampilan (skeleton, panjang bar)
 const muat=!live.length&&/^Scan(?! gagal)/.test(status);
 const maxNaik=Math.max(1,...naik.map(s=>Math.abs(s.chg)));
 return <>
  <header className="pagehead"><h1>Market Overview <span className="live">● LIVE</span></h1></header>
  <section className="stats">
    <div className="stat"><small>Total Saham</small><b>{total?<NumberTicker value={total}/>:muat?<Skeleton w={64} h={26}/>:"–"}</b>
      <span>{live.length?live.length+" ke-scan":"semua emiten IDX"}</span></div>
    {stats.map(sc=>{const n=live.filter(s=>s.badge.includes(sc.id)).length;
     return <div className={"stat"+(sc.id==="turun"?" turun":"")} key={sc.id}>
      <small>{sc.nama}</small><b>{muat?<Skeleton w={48} h={26}/>:live.length?<NumberTicker value={n}/>:"–"}</b><span>{sc.aturan}</span>
      <div className="meter" aria-hidden="true"><i style={{width:(live.length?n/live.length*100:0)+"%"}}/></div></div>;})}
  </section>
  <AiPanel/>
  <section className="grid2">
    <div className="panel"><div className="phead"><h2>IHSG</h2>{last&&<span className="live">data asli</span>}</div>
      {last?<>
      <div className="ihsg">{fmt2(last.c)} <span className={"delta "+cls(chgI)}>{selisih>=0?"+":""}{fmt2(selisih)} {selisih>=0?"▲":"▼"} {fmt2(Math.abs(chgI))}%</span></div>
      <IhsgChart data={ihsg.slice(-90).map(c=>c.c)}/>
      <div className="ohlc"><span>Prev close <b>{fmt2(prev.c)}</b></span><span>Open <b>{fmt2(last.o)}</b></span>
      <span>High <b>{fmt2(last.h)}</b></span><span>Low <b>{fmt2(last.l)}</b></span></div>
      </>:ihsg===false?<p className="kosong">Data IHSG belum bisa diambil.</p>:<>
      <div className="ihsg" aria-hidden="true"><Skeleton w="75%" h={34}/></div><span className="sk ihsgchart" aria-hidden="true"/>
      <div className="ohlc" aria-hidden="true">{[0,1,2,3].map(i=><span className="sk2" key={i}><Skeleton w="70%"/><Skeleton h={16}/></span>)}</div></>}</div>
    <div className="panel"><div className="phead"><h2>Naik Terbesar</h2></div>
      {naik.length?naik.map((s,i)=><div className="row barlist" key={s.ticker}>
        <i className={"bar "+cls(s.chg)} style={{width:Math.abs(s.chg)/maxNaik*100+"%"}} aria-hidden="true"/>
        <span className="rank">{i+1}</span>
        <div className="tk"><b>{s.ticker}</b><small>{s.nama}</small></div>
        <div className="pr"><b>{rp(s.price)}</b><span className={cls(s.chg)}>{pct(s.chg)}</span></div>
      </div>):muat?<SkRow n={6}/>:<p className="kosong">Belum ada data saham.</p>}
    </div>
  </section>
  <section className="panel"><div className="phead"><h2>Top Confluence</h2>
    <span>kena banyak screener sekaligus</span></div>
    <div className="confgrid">{conf.length?conf.map(s=><div className="conf" key={s.ticker}>
      <div className="confhead"><b>{s.ticker}</b><span className={cls(s.chg)}>{pct(s.chg)}</span></div>
      <div className="confprice">{rp(s.price)}</div><SkorBar skor={s.skor}/>
      <Badges list={s.badge}/></div>):muat?[0,1,2,3,4].map(i=><div className="conf sk2" key={i} aria-hidden="true"><Skeleton h={22}/><Skeleton w="45%"/><Skeleton h={14}/><Skeleton w="75%" h={20}/></div>):<p className="kosong">{live.length?"Belum ada saham yang kena beberapa screener.":"Belum ada data saham."}</p>}</div>
  </section>
 </>;
}
