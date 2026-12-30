"use client";
import {useEffect,useMemo,useState} from "react";
import ChartTV from "../../components/ChartTV";
import AiDetail from "@/components/AiDetail";
import Berita from "@/components/Berita";
import {analisa} from "@/lib/indikator";

export default function Page(){
  const [t,setT]=useState("IHSG");
  const [cd,setCd]=useState(null);
  const [aktif]=useState(()=>{
    try{return JSON.parse(localStorage.swIndikator||"null")||["ema","bollinger","volume","rsi","macd"];}
    catch{return ["ema","bollinger","volume","rsi","macd"];}
  });
  const [set]=useState({rsi:14,bb:20,atr:14});

  useEffect(()=>{
    const q=new URLSearchParams(location.search).get("ticker");
    const awal=(q||localStorage.getItem("sw-ticker")||"IHSG").toUpperCase();
    setT(awal);
  },[]);

  useEffect(()=>{
    setCd(null);
    fetch("/api/chart?ticker="+t,{cache:"no-store"})
      .then(r=>r.json())
      .then(j=>{if(!j.error)setCd(j.candles);})
      .catch(()=>{});
  },[t]);

  const a=useMemo(()=>cd?analisa(cd,aktif,set):null,[cd,aktif,set]);

  return(
    <main style={{padding:12}}>
      <div className="chartskin">
        <ChartTV ticker={t} onTicker={k=>setT(String(k).toUpperCase())}/>
      </div>
      <AiDetail key={t} ticker={t} a={a}/>
      <Berita key={"b"+t} ticker={t}/>
    </main>
  );
}
