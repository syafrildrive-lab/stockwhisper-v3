"use client";
import {useEffect,useRef,useState} from "react";
import {STOCKS} from "@/lib/data";
import {Icon} from "@/components/ui";

async function muat(){
  const ambil=u=>fetch(u).then(r=>r.ok?r.json():{}).catch(()=>({}));
  const [pasar,daftar]=await Promise.all([ambil("/api/market/stocks"),ambil("/api/screener?tickers=1")]);
  return {pasar:pasar.stocks||[],kode:daftar.tickers||[]};
}
// Harga hanya dari data asli (pasar / hasil scan Radar). Harga contoh di lib/data tidak dipakai.
function gabung(data){
  const m=new Map();
  const isi=(t,nama,harga)=>{
    if(!t)return;
    const x=m.get(t)||{t,nama:"",harga:null};
    if(nama&&nama!==t&&!x.nama)x.nama=nama;
    if(Number.isFinite(harga))x.harga=harga;
    m.set(t,x);
  };
  data?.kode.forEach(t=>isi(t));
  STOCKS.forEach(s=>isi(s.ticker,s.nama));
  try{JSON.parse(localStorage.getItem("radar-live-v6"))?.data?.forEach(s=>isi(s.ticker,s.nama,s.price));}catch(e){}
  data?.pasar.forEach(s=>isi(s.ticker,s.name,s.price));
  return [...m.values()];
}
export default function CariSaham(){
  const [q,setQ]=useState(""),[buka,setBuka]=useState(false),[data,setData]=useState(null);
  const wadah=useRef(null);
  useEffect(()=>{
    const luar=e=>{if(!wadah.current.contains(e.target))setBuka(false);};
    document.addEventListener("pointerdown",luar);
    return ()=>document.removeEventListener("pointerdown",luar);
  },[]);
  const k=q.trim().toUpperCase();
  const hasil=buka&&k?gabung(data)
    .filter(s=>s.t.includes(k)||s.nama.toUpperCase().includes(k))
    .sort((a,b)=>b.t.startsWith(k)-a.t.startsWith(k)||a.t.localeCompare(b.t))
    .slice(0,8):[];
  const mulai=()=>{setBuka(true);if(!data)muat().then(setData);};
  // Sama seperti tombol "Lihat Chart" di Radar
  const pilih=t=>{localStorage.setItem("sw-ticker",t);localStorage.setItem("ticker",t);location.href="/charttv?ticker="+t;};
  const tombol=e=>{
    if(e.key==="Escape"){setBuka(false);e.target.blur();}
    if(e.key==="Enter"&&hasil[0])pilih(hasil[0].t);
  };
  return <div className="topsearch" ref={wadah}>
    <Icon name="search" size={16}/>
    <input placeholder="Cari kode atau nama saham" value={q} enterKeyHint="search" autoComplete="off"
      onFocus={mulai} onKeyDown={tombol} onChange={e=>{setQ(e.target.value);mulai();}}/>
    {buka&&k&&<div className="suggest" onMouseDown={e=>e.preventDefault()}>
      {hasil.map(s=><button type="button" key={s.t} onClick={()=>pilih(s.t)}>
        <span className="s-teks"><b>{s.t}</b>{s.nama&&<small>{s.nama}</small>}</span>
        <span className="s-harga">{s.harga!=null?"Rp"+s.harga.toLocaleString("id-ID"):""}</span>
      </button>)}
      {!hasil.length&&<p className="s-kosong">{data?"Tidak ditemukan":"Memuat…"}</p>}
    </div>}
  </div>;
}
