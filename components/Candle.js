"use client";
import {useEffect,useRef} from "react";
export default function Candle({base}){
 const ref=useRef();
 useEffect(()=>{const cv=ref.current,ctx=cv.getContext("2d");
  const W=cv.width=cv.offsetWidth*2,H=cv.height=760;
  let seed=base%997+13;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
  let p=base*0.92;const c=[];
  for(let i=0;i<70;i++){const o=p;p*=1+(rnd()-0.47)*0.03;
    c.push({o,c:p,h:Math.max(o,p)*1.008,l:Math.min(o,p)*0.992});}
  const ema=(n)=>{const k=2/(n+1);let e=c[0].c;return c.map(x=>e=x.c*k+e*(1-k));};
  const mn=Math.min(...c.map(x=>x.l)),mx=Math.max(...c.map(x=>x.h));
  const Y=v=>30+(mx-v)/(mx-mn)*(H-60),bw=W/c.length;
  c.forEach((x,i)=>{const up=x.c>=x.o;ctx.strokeStyle=ctx.fillStyle=up?"#22e6a1":"#ff4d6d";
    ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(i*bw+bw/2,Y(x.h));ctx.lineTo(i*bw+bw/2,Y(x.l));ctx.stroke();
    ctx.fillRect(i*bw+2,Y(Math.max(x.o,x.c)),bw-4,Math.max(3,Math.abs(Y(x.o)-Y(x.c))));});
  [[8,document.documentElement.dataset.theme==="light"?"#12202e":"#ffffff"],[20,"#22e6a1"],[50,"#ffd60a"],[200,"#ff4d6d"]].forEach(([n,col])=>{
    const e=ema(n);ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=2.5;
    e.forEach((v,i)=>i?ctx.lineTo(i*bw+bw/2,Y(v)):ctx.moveTo(bw/2,Y(v)));ctx.stroke();});
  ctx.font='22px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif';
  [["EMA 8",document.documentElement.dataset.theme==="light"?"#12202e":"#fff"],["EMA 20","#22e6a1"],["EMA 50","#ffd60a"],["EMA 200","#ff4d6d"]]
   .forEach(([t,col],i)=>{ctx.fillStyle=col;ctx.fillText(t,16,34+i*28);});
 },[base]);
 return <canvas ref={ref} className="candle"/>;
}