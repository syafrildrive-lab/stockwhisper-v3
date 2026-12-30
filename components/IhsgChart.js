"use client";
// Sparkline area (gaya Tremor) dari data IHSG yang sama. SVG supaya ikut lebar kartu.
export default function IhsgChart({data}){
 if(!data||data.length<2)return null;
 const mn=Math.min(...data),mx=Math.max(...data),pad=(mx-mn)*0.08||1;
 const X=i=>i/(data.length-1)*100,Y=v=>100-(v-(mn-pad))/((mx+pad)-(mn-pad))*100;
 const garis=data.map((v,i)=>(i?"L":"M")+X(i).toFixed(2)+" "+Y(v).toFixed(2)).join("");
 const naik=data[data.length-1]>=data[0];
 return <svg className={"ihsgchart "+(naik?"naik":"turun")} viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Grafik IHSG 90 hari">
  <defs><linearGradient id="ihsgfill" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stopColor="currentColor" stopOpacity=".32"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
  <path d={garis+"L100 100L0 100Z"} fill="url(#ihsgfill)"/>
  <path d={garis} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
 </svg>;
}
