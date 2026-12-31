"use client";
// Lipat/buka bagian. Hanya menambah atribut pada elemen; data dan handler halaman tidak disentuh.
import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
import {usePathname} from "next/navigation";
const KUNCI="sw-lipat";
const baca=()=>{try{return JSON.parse(localStorage.getItem(KUNCI))||{};}catch(e){return {};}};
const tulis=v=>{try{localStorage.setItem(KUNCI,JSON.stringify(v));}catch(e){}};
function cari(path){
  const m=document.querySelector(".main"),hasil=[];
  if(!m)return hasil;
  const tambah=(kepala,kotak,saudara)=>{
    if(!kepala||!kotak)return;
    const h=kepala.querySelector("h1,h2")||kepala;
    hasil.push({kepala,kotak,saudara,id:path+":"+(h.firstChild?.textContent||"").trim()});
  };
  if(path==="/radar")m.querySelectorAll(".kolom").forEach(k=>tambah(k.querySelector(":scope>.kolomjudul,:scope>.kolomhead"),k));
  else{
    m.querySelectorAll(".panel>.phead").forEach(h=>tambah(h,h.parentElement));
    m.querySelectorAll(".pagehead,h3.grup").forEach(h=>{
      const s=h.nextElementSibling;
      if(s&&s.matches(".stats,.watchlist,.chips"))tambah(h,s,true);
    });
  }
  return hasil;
}
function atur(x,tutup){
  x.kotak.dataset.lipat=tutup?"1":"0";
  if(x.saudara)x.kotak.dataset.saudara="1";
  x.kepala.setAttribute("aria-expanded",String(!tutup));
}
function geser(x,tutup){
  const el=x.kotak;
  el.getAnimations().forEach(a=>{if(a.id==="lipat")a.cancel();});
  const wadah=el.closest(".kolomwrap");
  if(tutup&&wadah){
    const d=el.getBoundingClientRect().top-wadah.getBoundingClientRect().top;
    if(d<0)wadah.scrollTop+=d;
  }
  const awal=el.offsetHeight;
  atur(x,tutup);
  if(window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const akhir=el.offsetHeight;
  if(tutup)atur(x,false);
  const a=el.animate([{height:awal+"px",overflow:"hidden"},{height:akhir+"px",overflow:"hidden"}],{duration:220,easing:"ease",id:"lipat",fill:tutup?"forwards":"none"});
  if(tutup){
    x.kepala.setAttribute("aria-expanded","false");
    a.onfinish=()=>{atur(x,true);a.cancel();};
  }
}
export default function Lipat(){
  const path=usePathname();
  const [tempat,setTempat]=useState(null),[semua,setSemua]=useState(false);
  useEffect(()=>{
    setTempat(null);
    if(!["/","/radar","/watchlist"].includes(path))return;
    let id=0;
    const pasang=()=>{
      id=0;
      const s=baca(),daftar=cari(path);
      daftar.forEach(x=>{
        if(x.kepala.dataset.kepala)return;
        x.kepala.dataset.kepala="1";
        x.kepala.setAttribute("role","button");
        x.kepala.tabIndex=0;
        atur(x,!!s[x.id]);
      });
      setSemua(daftar.length>0&&daftar.every(x=>s[x.id]));
      setTempat(path==="/watchlist"?null:document.querySelector(".main .pagehead"));
    };
    const jadwal=()=>{if(!id)id=requestAnimationFrame(pasang);};
    const ketuk=e=>{
      const kepala=e.target.closest("[data-kepala]");
      if(!kepala||e.target.closest("a,button,input,select,label"))return;
      if(e.type==="keydown"){if(e.key!=="Enter"&&e.key!==" ")return;e.preventDefault();}
      const daftar=cari(path),x=daftar.find(y=>y.kepala===kepala);
      if(!x)return;
      const s=baca(),tutup=!s[x.id];
      if(tutup)s[x.id]=1;else delete s[x.id];
      tulis(s);geser(x,tutup);
      setSemua(daftar.every(y=>s[y.id]));
    };
    const mo=new MutationObserver(jadwal);
    mo.observe(document.querySelector(".main"),{childList:true,subtree:true});
    document.addEventListener("click",ketuk);
    document.addEventListener("keydown",ketuk);
    jadwal();
    return ()=>{mo.disconnect();cancelAnimationFrame(id);document.removeEventListener("click",ketuk);document.removeEventListener("keydown",ketuk);};
  },[path]);
  const lipatSemua=()=>{
    const s=baca(),tutup=!semua;
    cari(path).forEach(x=>{if(tutup)s[x.id]=1;else delete s[x.id];geser(x,tutup);});
    tulis(s);setSemua(tutup);
  };
  return tempat?createPortal(<button type="button" className="lipatsemua" onClick={lipatSemua}>{semua?"Buka semua":"Lipat semua"}</button>,tempat):null;
}
