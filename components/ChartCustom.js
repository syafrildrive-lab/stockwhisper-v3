
"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {ema,rsi,macd,bollinger,vwapRoll,fibo,analisa} from "@/lib/indikator";
export const DAFTAR=[
 {id:"ema",nama:"EMA 9/20/50",jenis:"Overlay"},
 {id:"vwap",nama:"VWAP 20",jenis:"Overlay"},
 {id:"bollinger",nama:"Bollinger Bands",jenis:"Overlay"},
 {id:"fibo",nama:"Fibonacci Levels",jenis:"Overlay"},
 {id:"volume",nama:"Volume + Rata-rata",jenis:"Sub-Pane"},
 {id:"rsi",nama:"RSI",jenis:"Sub-Pane"},
 {id:"macd",nama:"MACD",jenis:"Sub-Pane"}];
const rp=v=>Math.round(v).toLocaleString("id-ID");
export default function ChartCustom({ticker,onAnalisa}){
 const [cd,setCd]=useState(null),[err,setErr]=useState("");
 const [aktif,setAktif]=useState(()=>{try{return JSON.parse(localStorage.swIndikator)||
  ["ema","fibo","volume","rsi","macd"];}catch{return["ema","fibo","volume","rsi","macd"];}});
 const [buka,setBuka]=useState(false),[cari,setCari]=useState("");
 const [set,setSet]=useState({rsi:14,bb:20,atr:14});
 const ref=useRef();
 useEffect(()=>{setCd(null);setErr("");
  fetch("/api/chart?ticker="+ticker,{cache:"no-store"}).then(r=>r.json())
   .then(j=>j.error?setErr(j.error):setCd(j.candles)).catch(e=>setErr(String(e)));},[ticker]);
 useEffect(()=>{try{localStorage.swIndikator=JSON.stringify(aktif);}catch{}},[aktif]);
 const hasil=useMemo(()=>cd?analisa(cd,aktif,set):null,[cd,aktif,set]);
 useEffect(()=>{if(hasil)onAnalisa&&onAnalisa(hasil);},[hasil]);
 useEffect(()=>{if(!cd||!ref.current)return;
  const cv=ref.current,ctx=cv.getContext("2d");
  const W=cv.width=cv.offsetWidth*2,view=cd.slice(-130),off=cd.length-view.length;
  const sub=["volume","rsi","macd"].filter(x=>aktif.includes(x));
  const H=cv.height=(430+sub.length*105)*2;
  const c=cd.map(x=>x.c),bw=(W-150)/view.length,X=i=>i*bw+bw/2;
  let mn=Math.min(...view.map(x=>x.l)),mx=Math.max(...view.map(x=>x.h));
  const pad=(mx-mn)*0.08;mn-=pad;mx+=pad;
  const Y=v=>36+(mx-v)/(mx-mn)*(430*2-70);
  ctx.clearRect(0,0,W,H);ctx.font="22px "+getComputedStyle(document.body).fontFamily;
  const garis=(arr,col,w=2.4)=>{ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w;
   let mulai=false;arr.slice(off).forEach((v,i)=>{if(v==null)return;
    mulai?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v));mulai=true;});ctx.stroke();};
  for(let g=0;g<5;g++){const v=mn+(mx-mn)*g/4;ctx.strokeStyle="rgba(140,160,190,.14)";
   ctx.beginPath();ctx.moveTo(0,Y(v));ctx.lineTo(W-140,Y(v));ctx.stroke();
   ctx.fillStyle="#8b98ad";ctx.fillText(rp(v),W-132,Y(v)+7);}
  view.forEach((x,i)=>{const up=x.c>=x.o;
   ctx.strokeStyle=ctx.fillStyle=up?"#22e6a1":"#ff4d6d";ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(X(i),Y(x.h));ctx.lineTo(X(i),Y(x.l));ctx.stroke();
   ctx.fillRect(i*bw+1.5,Y(Math.max(x.o,x.c)),Math.max(2,bw-3),
    Math.max(3,Math.abs(Y(x.o)-Y(x.c))));});
  if(aktif.includes("ema"))[[9,"#94a3b8"],[20,"#22e6a1"],[50,"#ffd60a"]]
   .forEach(([n,col])=>garis(ema(c,n),col));
  if(aktif.includes("vwap"))garis(vwapRoll(cd,20),"#4dc3ff",2.6);
  if(aktif.includes("bollinger")){const b=bollinger(c,set.bb);
   garis(b.up,"#b388ff",2);garis(b.mid,"rgba(179,136,255,.55)",1.6);garis(b.low,"#b388ff",2);}
  if(aktif.includes("fibo")){const f=fibo(cd);
   f.levels.forEach(L=>{if(L.harga<mn||L.harga>mx)return;
    ctx.strokeStyle=L.p===.618?"#ffd60a":"rgba(255,214,10,.45)";ctx.lineWidth=1.8;
    ctx.beginPath();ctx.moveTo(0,Y(L.harga));ctx.lineTo(W-140,Y(L.harga));ctx.stroke();
    ctx.fillStyle="#ffd60a";ctx.fillText(L.nama+" "+rp(L.harga),10,Y(L.harga)-6);});}
  ctx.fillStyle="#64748b";
  ctx.fillText(DAFTAR.filter(d=>aktif.includes(d.id)&&d.jenis==="Overlay")
   .map(d=>d.nama).join("  ·  "),12,28);
  let top=430*2;
  sub.forEach(id=>{const h=105*2;ctx.strokeStyle="rgba(140,160,190,.25)";
   ctx.beginPath();ctx.moveTo(0,top);ctx.lineTo(W-140,top);ctx.stroke();
   ctx.fillStyle="#8b98ad";ctx.fillText(id.toUpperCase(),12,top+28);
   if(id==="volume"){const vm=Math.max(...view.map(x=>x.v));
    view.forEach((x,i)=>{ctx.fillStyle=x.c>=x.o?"rgba(34,230,161,.75)":"rgba(255,77,109,.75)";
     const bh=x.v/vm*(h-50);ctx.fillRect(i*bw+1.5,top+h-14-bh,Math.max(2,bw-3),bh);});}
   if(id==="rsi"){const r=rsi(c,set.rsi),RY=v=>top+16+(100-v)/100*(h-36);
    [30,70].forEach(v=>{ctx.strokeStyle="rgba(255,214,10,.4)";ctx.beginPath();
     ctx.moveTo(0,RY(v));ctx.lineTo(W-140,RY(v));ctx.stroke();});
    ctx.beginPath();ctx.strokeStyle="#b388ff";ctx.lineWidth=2.4;let m=false;
    r.slice(off).forEach((v,i)=>{if(v==null)return;
     m?ctx.lineTo(X(i),RY(v)):ctx.moveTo(X(i),RY(v));m=true;});ctx.stroke();
    ctx.fillStyle="#b388ff";ctx.fillText("RSI "+r.at(-1).toFixed(0),W-132,top+34);}
   if(id==="macd"){const m=macd(c),all=[...m.line.slice(off),...m.signal.slice(off)];
    const mm=Math.max(...all.map(Math.abs))||1,MY=v=>top+h/2-v/mm*(h/2-24);
    m.hist.slice(off).forEach((v,i)=>{ctx.fillStyle=v>=0?"rgba(34,230,161,.7)":"rgba(255,77,109,.7)";
     ctx.fillRect(i*bw+1.5,Math.min(MY(0),MY(v)),Math.max(2,bw-3),Math.abs(MY(v)-MY(0)));});
    [[m.line,"#4dc3ff"],[m.signal,"#ff9f43"]].forEach(([arr,col])=>{
     ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=2.2;
     arr.slice(off).forEach((v,i)=>i?ctx.lineTo(X(i),MY(v)):ctx.moveTo(X(i),MY(v)));ctx.stroke();});}
   top+=h;});
 },[cd,aktif,set]);
 const toggle=id=>setAktif(a=>a.includes(id)?a.filter(x=>x!==id):
  a.length>=10?a:[...a,id]);
 return <div>
  <div className="charttools">
   <span className="live">D1 · Yahoo · {cd?cd.length+" candle":"memuat..."}</span>
   <button className="btnind" onClick={()=>setBuka(!buka)}>+ Indikator {aktif.length}/10</button>
  </div>
  {buka&&<div className="picker">
   <div className="phead"><h2>Pilih indikator {aktif.length}/10</h2>
    <button onClick={()=>setAktif([])}>Bersihkan</button></div>
   <input placeholder="Cari indikator..." value={cari}
    onChange={e=>setCari(e.target.value)}/>
   {DAFTAR.filter(d=>d.nama.toLowerCase().includes(cari.toLowerCase())).map(d=>
    <label key={d.id} className="pickrow">
     <span><b>{d.nama}</b><small>{d.jenis}</small></span>
     {d.id==="rsi"&&<input type="number" className="setnum" value={set.rsi}
       onChange={e=>setSet({...set,rsi:+e.target.value||14})}/>}
     {d.id==="bollinger"&&<input type="number" className="setnum" value={set.bb}
       onChange={e=>setSet({...set,bb:+e.target.value||20})}/>}
     <input type="checkbox" checked={aktif.includes(d.id)} onChange={()=>toggle(d.id)}/>
    </label>)}
  </div>}
  {err?<p className="aturan">Data gagal dimuat: {err}. Coba ganti ticker atau refresh.</p>
   :<canvas ref={ref} className="candle chartcustom"/>}
 </div>;
}
