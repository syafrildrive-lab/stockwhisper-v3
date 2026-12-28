"use client";
import {useEffect,useRef} from "react";
export default function IhsgChart({data}){
 const ref=useRef();
 useEffect(()=>{const cv=ref.current;if(!cv||!data||data.length<2)return;
  const ctx=cv.getContext("2d");
  const W=cv.width=cv.offsetWidth*2,H=cv.height=340;
  const pts=data,mn=Math.min(...pts),mx=Math.max(...pts),pad=(mx-mn)*0.08||1;
  const X=i=>i/(pts.length-1)*W,Y=v=>H-(v-(mn-pad))/((mx+pad)-(mn-pad))*H;
  const naik=pts[pts.length-1]>=pts[0],warna=naik?"#22e6a1":"#ff4d6d";
  ctx.beginPath();pts.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));
  ctx.strokeStyle=warna;ctx.lineWidth=3;ctx.stroke();
  ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,naik?"rgba(34,230,161,.35)":"rgba(255,77,109,.35)");g.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=g;ctx.fill();
 },[data]);
 return <canvas ref={ref} className="ihsgchart"/>;
}
