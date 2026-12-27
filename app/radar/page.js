"use client";
import {useEffect,useState,useRef} from "react";
import {SCREENERS,anggota,STOCKS} from "@/lib/data";
import {Row,Badges} from "@/components/ui";
const WARNA={spike:"#ff9f1a",breakout:"#19d3ff",ara:"#ff4d8d",naik:"#22e6a1",earlyakum:"#b388ff",akum3:"#7c4dff",tidur:"#ffd60a",uang:"#00e5ff",trend:"#69f0ae",pullback:"#40c4ff",earlytrend:"#ea80fc",reversal:"#ff8a65",turun:"#ff4d6d",multibagger:"#ccff00"};
const GRUP=["Semua","Momentum","Akumulasi","Trend","Waspada"];
const NAMA=Object.fromEntries(STOCKS.map(s=>[s.ticker,s.nama]));
const LIVE_IDS=new Set(["spike","ara","akum3","tidur","uang","naik","turun"]);
function badgeDari(a){
  const b=[];
  if(a.vs>=3&&a.valueJt>=500)b.push("spike");
  if(a.isAra)b.push("ara");
  if(a.chg>=7)b.push("naik");
  if(a.akumulasi)b.push("akum3");
  if(a.valueJt>=500&&a.med20ValJt<50)b.push("tidur");
  if(a.valueJt>=20000)b.push("uang");
  if(a.chg<=-5)b.push("turun");
  return b;
}
function keKartu(a){
  return {...a,ticker:a.sym,nama:NAMA[a.sym]||a.sym,price:a.close,chg:a.chg,
    value:Math.round(a.valueJt),rsi:Math.round(a.rsi),volx:a.vs,skor:Math.round(a.skor),
    badge:badgeDari(a)};
}
function labelLive(sc,s){
  if(sc.id==="spike")return "VS "+Number(s.vs).toFixed(1)+"x";
  return sc.label(s);
}
export default function Radar(){
  const [grup,setGrup]=useState("Semua"),[q,setQ]=useState(""),[sel,setSel]=useState(null),[ai,setAi]=useState(null);
  const [live,setLive]=useState(null),[status,setStatus]=useState("Scan screener...");
  const mulai=useRef(false);
  useEffect(()=>{fetch("/api/ai").then(r=>r.json()).then(setAi).catch(()=>{});},[]);
  useEffect(()=>{
    if(mulai.current)return; mulai.current=true;
    let cache=null;
    try{cache=JSON.parse(localStorage.getItem("radar-live-v6")||"null");}catch(e){}
    if(cache&&cache.data&&cache.data.length){
      setLive(cache.data);
      const menit=Math.round((Date.now()-cache.t)/60000);
      setStatus(menit<1?"Hasil scan barusan.":"Hasil scan "+menit+" menit lalu.");
      if(Date.now()-cache.t<30*60000)return;
    }
    (async()=>{
      try{
        const {tickers}=await (await fetch("/api/screener?tickers=1")).json();
        let hasil=[],gagal=[];
        for(let i=0;i<tickers.length;i+=25){
          setStatus("Scan "+Math.min(i+25,tickers.length)+"/"+tickers.length+" saham...");
          try{
            const r=await (await fetch("/api/screener?symbols="+tickers.slice(i,i+25).join(","))).json();
            hasil=[...hasil,...r.data]; if(r.gagal)gagal.push(...r.gagal);
            setLive(hasil.map(keKartu));
          }catch(e){gagal.push(...tickers.slice(i,i+25));}
        }
        for(let i=0;i<gagal.length;i+=10){
          try{
            const r=await (await fetch("/api/screener?symbols="+gagal.slice(i,i+10).join(","))).json();
            hasil=[...hasil,...r.data]; setLive(hasil.map(keKartu));
          }catch(e){}
        }
        const kartu=hasil.map(keKartu);
        setLive(kartu);
        const tgl=hasil.reduce((m,a)=>a.date>m?a.date:m,"");
        setStatus("Selesai scan "+hasil.length+" saham · data penutupan "+tgl);
        try{localStorage.setItem("radar-live-v6",JSON.stringify({t:Date.now(),data:kartu}));}catch(e){}
      }catch(e){setStatus("Scan gagal, tampil data contoh.");}
    })();
  },[]);
  const anggotaLive=(id)=>{
    if(!live||!LIVE_IDS.has(id))return anggota(id);
    const rows=live.filter(s=>s.badge.includes(id));
    if(id==="spike")return [...rows.filter(s=>s.chg>=0).sort((a,b)=>b.vs-a.vs),
                            ...rows.filter(s=>s.chg<0).sort((a,b)=>a.vs-b.vs)];
    if(id==="uang"||id==="tidur")return rows.sort((a,b)=>b.valueJt-a.valueJt);
    if(id==="naik"||id==="ara")return rows.sort((a,b)=>b.chg-a.chg);
    if(id==="turun")return rows.sort((a,b)=>a.chg-b.chg);
    return rows.sort((a,b)=>b.skor-a.skor);
  };
  const aiSel=sel?ai?.saham?.find(x=>x.ticker===sel.ticker):null;
  const list=SCREENERS.filter(s=>grup==="Semua"||s.grup===grup);
  return <>
    <h1>RADAR <span className="live">● 13 SCREENER</span></h1>
    <p className="aturan">{status}</p>
    <input className="search" placeholder="Cari kode saham, mis. ANTM"
      value={q} onChange={e=>setQ(e.target.value.toUpperCase())}/>
    <div className="chips">{GRUP.map(g=><button key={g}
      className={grup===g?"on":""} onClick={()=>setGrup(g)}>{g}</button>)}</div>
    <div className="kolomwrap">{list.map(sc=>{
      const rows=anggotaLive(sc.id).filter(s=>!q||s.ticker.includes(q)).slice(0,sc.id==="spike"?15:8);
      return <section className="kolom" key={sc.id} style={{"--aksen":WARNA[sc.id]||"#19d3ff"}}>
        <div className="kolomhead"><h2>{sc.nama}</h2><span>{anggotaLive(sc.id).length} saham</span></div>
        <p className="aturan">{sc.grup} · {String(sc.aturan).replace(/x vol/gi,"VS")}</p>
        {rows.length?rows.map((s,i)=><div key={s.ticker} onClick={()=>setSel(s)} className="kartu"
          style={{borderLeft:"3px solid "+(WARNA[sc.id]||"#19d3ff"),
          ...(sc.id==="spike"?{"--aksen":s.chg>=0?"#22e6a1":"#ff4d6d"}:{})}}>
          <div className="kartuhead"><span className="rank">{i+1}</span><b>{s.ticker}</b>
            <span className="skorchip">{s.skor}</span></div>
          {s.nama!==s.ticker&&<small className="kartunama">{s.nama}</small>}
          <div className="kartuangka">
            <span>Harga<b>Rp{s.price.toLocaleString("id-ID")}</b></span>
            <span>{s.chg>=0?"Naik":"Turun"}<b className={s.chg>=0?"up":"down"}>{s.chg>0?"+":""}{s.chg.toFixed(2)}%</b></span>
            <span>RSI<b>{s.rsi}</b></span>
            <span>Volume/lot<b>{s.volLot?(s.volLot>=1000000?(s.volLot/1000000).toFixed(1).replace(".",",")+"jt":s.volLot>=1000?Math.round(s.volLot/1000)+"rb":Math.round(s.volLot)):"—"}</b></span>
            <span>Sinyal<b className="aksentxt">{labelLive(sc,s)}</b></span>
          </div>
          <div className="skorbar"><i style={{width:s.skor+"%"}}/></div>
        </div>):<p className="kosong">Tidak ada yang cocok</p>}
      </section>;})}
    </div>
    <style>{`.overlay{z-index:999!important}.drawer{max-height:92dvh;overflow-y:auto}
      .drawer .detail b{font-size:17px!important;line-height:1.25}
      .drawer .detail span{font-size:12px!important}
      .drawer h3{font-size:15px;margin:16px 0 6px}
      .drawer h2{font-size:26px}
      .kartuangka{display:grid!important;grid-template-columns:1.1fr .9fr .45fr .8fr .95fr;gap:8px;align-items:start}
      .kartuangka span{font-size:10px!important;white-space:nowrap}
      .kartuangka b{display:block;font-size:13px!important;letter-spacing:-.2px;white-space:nowrap;margin-top:2px}
      .kartuhead .rank{opacity:.55;font-weight:600;margin-right:2px}.kartuhead{display:flex!important;align-items:center;gap:8px;text-align:left}
      .kartuhead .rank{flex:0 0 auto;text-align:left}
      .kartuhead b{font-size:16px!important;text-align:left;margin-right:auto;color:inherit;filter:brightness(1.15)}
      .kartuhead .skorchip{margin-left:auto;flex:0 0 auto}
      .chips{display:flex;flex-wrap:wrap;gap:8px}
      .kolomwrap{padding-bottom:96px}
      .kolom,.kartu{box-sizing:border-box}
      @media(max-width:900px){
        .kolomwrap{display:flex!important;flex-direction:column;gap:16px;overflow:visible!important}
        .kolom{width:100%!important;min-width:0!important;max-width:100%!important;flex:none!important}
        .kartu{width:100%!important}
      }
      @media(min-width:901px){
        .kolomwrap{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px;align-items:start}
        .kolom{width:100%!important;min-width:0!important}
      }
      .kartuangka{display:grid!important;grid-template-columns:1.3fr 1.1fr .65fr 1.15fr 1.4fr;gap:6px;align-items:start;width:100%}
      .kartuangka>span{display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center!important;min-width:0}
      .kartuangka>span b{display:block;text-align:center!important;white-space:nowrap}`}</style>
    {sel&&<div className="overlay" onClick={()=>setSel(null)}>
      <div className="drawer" onClick={e=>e.stopPropagation()}>
        <button className="x" onClick={()=>setSel(null)}>X</button>
        <h2>{sel.ticker}</h2><p className="aturan">{sel.nama}</p>
        <div className="detail">
          <span>Harga<b>Rp{sel.price.toLocaleString("id-ID")}</b></span>
          <span>Skor<b>{sel.skor}</b></span><span>RSI<b>{sel.rsi}</b></span>
        </div><Badges list={sel.badge}/>
        {aiSel?<div className="aidrawer">
          <span className={"ailabel "+(aiSel.label==="LAYAK DIPANTAU"?"layak":aiSel.label==="PANTAU"?"pantau":"lewati")}>{aiSel.label}</span>
          <p>{aiSel.alasan}</p><p className="aturan">Risiko: {aiSel.risiko}</p>
        </div>:<p className="aturan">Saham ini belum masuk paket analisa AI scan ini.</p>}
        {sel.entry?<div className="detail">
          <span>Entry cicil<b>{sel.cicilLow.toLocaleString("id-ID")} - {sel.cicilHigh.toLocaleString("id-ID")}</b></span>
          <span>Agresif<b>{sel.entry.toLocaleString("id-ID")}</b></span>
          <span>Cutloss<b>{sel.cutloss.toLocaleString("id-ID")}</b></span>
          <span>Target<b>{sel.target.toLocaleString("id-ID")}</b></span>
          <span>R:R<b>1:{sel.rr.toFixed(2)}</b></span>
          <span>Ukuran<b>{sel.lotUkuran.toLocaleString("id-ID")} lot</b></span>
          <span>Volume/lot<b>{Math.round(sel.volLot).toLocaleString("id-ID")} lot</b></span>
          <span>Nilai<b>Rp{Math.round(sel.valueJt).toLocaleString("id-ID")} jt</b></span>
          <span>Median 20 ⟡<b>{sel.ratioMed.toFixed(1)}x</b></span>
          <span>Biasanya<b>Rp{Math.round(sel.med20ValJt).toLocaleString("id-ID")} jt</b></span>
        </div>:<p className="aturan">Entry / SL / TP menyusul setelah screener disambung.</p>}

        {sel.entry&&sel.support&&<>
          <h3>Sinyal Trading</h3>
          <p className="aturan">Daily · Skor {sel.skor} · {sel.skor>=70?"LAYAK DIPANTAU":sel.skor>=45?"PANTAU":"LEWATI"}</p>
          <div className="chips">
            <button>{sel.rsi>=70?"RSI overbought":sel.rsi<=30?"RSI oversold":"RSI netral"}</button>
            <button>{sel.macdHist>=0?"MACD bullish":"MACD bearish"}</button>
            <button>{sel.stochK>=80?"Stochastic overbought":sel.stochK<=20?"Stochastic oversold":"Stochastic netral"}</button>
            <button>{sel.bbPctB>=100?"Price at upper BB":sel.bbPctB<=0?"Price at lower BB":"Di dalam BB"}</button>
            <button>{sel.obvBull?"OBV bullish":"OBV bearish"}</button>
            <button>{sel.price>=sel.vwap20?"Above VWAP":"Below VWAP"}</button>
            <button>Trend: {sel.price>sel.ema20&&sel.ema20>sel.ema50?"BULLISH":sel.price<sel.ema20&&sel.ema20<sel.ema50?"BEARISH":"NETRAL"}</button>
          </div>
          <div className="detail">
            <span>Jangka pendek<b className={sel.price>sel.ema20?"up":"down"}>{sel.price>sel.ema20?"BULLISH":"BEARISH"}</b></span>
            <span>Jangka menengah<b className={sel.ema20>sel.ema50?"up":"down"}>{sel.ema20>sel.ema50?"BULLISH":"BEARISH"}</b></span>
            <span>Jangka panjang<b className={sel.price>sel.sma20?"up":"down"}>{sel.price>sel.sma20?"BULLISH":"BEARISH"}</b></span>
            <span>Naik 5 hari<b>{sel.chg5.toFixed(1)}%</b></span>
          </div>
          <h3>Indikator Teknikal</h3>
          <div className="detail">
            <span>RSI (14)<b>{sel.rsi} {sel.rsi>=70?"OVERBOUGHT":sel.rsi<=30?"OVERSOLD":""}</b></span>
            <span>MACD Histogram<b>{sel.macdHist.toFixed(2)} {sel.macdHist>=0?"BULLISH":"BEARISH"}</b></span>
            <span>Bollinger %B<b>{sel.bbPctB.toFixed(1)}</b></span>
            <span>ATR<b>{Math.round(sel.atr)} ({(sel.atr/sel.price*100).toFixed(2)}%)</b></span>
            <span>SMA 20<b>{sel.sma20.toFixed(2).replace(".",",")}</b></span>
            <span>EMA 20<b>{sel.ema20.toFixed(2).replace(".",",")}</b></span>
            <span>VWAP 20<b>{Math.round(sel.vwap20).toLocaleString("id-ID")}</b></span>
            <span>Stochastic<b>{sel.stochK.toFixed(1)}</b></span>
          </div>
          <h3>Support</h3>
          <div className="detail">{sel.support.length?sel.support.map((x,i)=>
            <span key={i}>{x.harga.toLocaleString("id-ID")}<b className="up">{x.kuat}</b></span>)
            :<span>Tidak ada di bawah harga</span>}</div>
          <h3>Resistance</h3>
          <div className="detail">{sel.resistance.length?sel.resistance.map((x,i)=>
            <span key={i}>{x.harga.toLocaleString("id-ID")}<b className="down">{x.kuat}</b></span>)
            :<span>ATH / tidak ada di atas</span>}</div>
          <h3>Target Harga</h3>
          <div className="detail">{sel.targets.map((x,i)=>
            <span key={i}>{x.harga.toLocaleString("id-ID")} · Probabilitas {x.prob}%<b className="up">+{x.pct.toFixed(1)}%</b></span>)}</div>
          <h3>Deteksi Pump &amp; Dump</h3>
          <div className="detail">
            <span>Skor Risiko<b>{sel.pumpSkor.toFixed(1)}/100</b></span>
            <span>Lonjakan Harga 5d<b>{sel.chg5.toFixed(1)}%</b></span>
            <span>Lonjakan Volume<b>VS {sel.vs.toFixed(1)}x</b></span>
            <span>Entry aman<b>{sel.cicilLow.toLocaleString("id-ID")}</b></span>
          </div>
          {sel.pumpSkor>=25&&<p className="aturan">⚠ Risiko pump {sel.pumpSkor>=50?"tinggi":"sedang"}, jangan kejar harga.</p>}
        </>}
        <div className="drawerbtn">
          <button className="btnutama" onClick={()=>{localStorage.setItem("sw-ticker",sel.ticker);localStorage.setItem("ticker",sel.ticker);location.href="/charttv?ticker="+sel.ticker;}}>Lihat Chart</button>
          <button onClick={()=>{const w=JSON.parse(localStorage.getItem("sw-watch")||'["BBCA","ANTM","BRMS"]');if(!w.includes(sel.ticker))w.push(sel.ticker);localStorage.setItem("sw-watch",JSON.stringify(w));alert(sel.ticker+" masuk Watchlist");}}>+ Watchlist</button>
        </div>
      </div></div>}
  </>;
}
