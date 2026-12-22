"use client";
import {useEffect,useRef} from "react";
export default function IhsgChart(){
 const ref=useRef();
 useEffect(()=>{const cv=ref.current,ctx=cv.getContext("2d");
  const W=cv.width=cv.offsetWidth*2,H=cv.height=340;
  let p=7253;const pts=[];let seed=7;
  for(let i=0;i<90;i++){seed=(seed*9301+49297)%233280;p+=(seed/233280-0.46)*14;pts.push(p);}
  const mn=Math.min(...pts)-8,mx=Math.max(...pts)+8;
  const X=i=>i/(pts.length-1)*W, Y=v=>H-(v-mn)/(mx-mn)*H;
  ctx.beginPath();pts.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));
  ctx.strokeStyle="#22e6a1";ctx.lineWidth=3;ctx.stroke();
  ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"rgba(34,230,161,.35)");g.addColorStop(1,"rgba(34,230,161,0)");
  ctx.fillStyle=g;ctx.fill();
 },[]);
 return <canvas ref={ref} className="ihsgchart"/>;
}