
export const ema=(v,n)=>{const k=2/(n+1);let e=v[0];return v.map(x=>e=x*k+e*(1-k));};
export const sma=(v,n)=>v.map((_,i)=>i<n-1?null:v.slice(i-n+1,i+1).reduce((a,b)=>a+b,0)/n);
export function rsi(c,n=14){const out=Array(c.length).fill(null);let g=0,l=0;
 for(let i=1;i<=n;i++){const d=c[i]-c[i-1];if(d>0)g+=d;else l-=d;}
 g/=n;l/=n;out[n]=l===0?100:100-100/(1+g/l);
 for(let i=n+1;i<c.length;i++){const d=c[i]-c[i-1];
  g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;
  out[i]=l===0?100:100-100/(1+g/l);}return out;}
export function macd(c,f=12,s=26,sig=9){const ef=ema(c,f),es=ema(c,s);
 const line=c.map((_,i)=>ef[i]-es[i]),signal=ema(line,sig);
 return{line,signal,hist:line.map((x,i)=>x-signal[i])};}
export function bollinger(c,n=20,m=2){const mid=sma(c,n);
 const up=c.map((_,i)=>{if(mid[i]==null)return null;
  const sd=Math.sqrt(c.slice(i-n+1,i+1).reduce((a,x)=>a+(x-mid[i])**2,0)/n);
  return mid[i]+m*sd;});
 const low=c.map((_,i)=>mid[i]==null?null:2*mid[i]-up[i]);return{mid,up,low};}
export function atr(cd,n=14){const tr=cd.map((x,i)=>i===0?x.h-x.l:
 Math.max(x.h-x.l,Math.abs(x.h-cd[i-1].c),Math.abs(x.l-cd[i-1].c)));
 const out=Array(cd.length).fill(null);let a=tr.slice(1,n+1).reduce((x,y)=>x+y,0)/n;
 out[n]=a;for(let i=n+1;i<cd.length;i++){a=(a*(n-1)+tr[i])/n;out[i]=a;}return out;}
export function vwapRoll(cd,n=20){return cd.map((_,i)=>{if(i<n-1)return null;
 let pv=0,v=0;for(let j=i-n+1;j<=i;j++){const tp=(cd[j].h+cd[j].l+cd[j].c)/3;
  pv+=tp*cd[j].v;v+=cd[j].v;}return v?pv/v:null;});}
export function fibo(cd,look=120){const s=cd.slice(-look);
 let hi=s[0],lo=s[0];s.forEach(x=>{if(x.h>hi.h)hi=x;if(x.l<lo.l)lo=x;});
 const naik=hi.t>lo.t,top=hi.h,bot=lo.l,d=top-bot;
 const lv=p=>naik?top-d*p:bot+d*p;
 return{naik,top,bot,levels:[[.382,"38,2%"],[.5,"50%"],[.618,"61,8% Golden"],
  [.786,"78,6% Golden"],[.886,"88,6% Deep"],[1,"100%"]].map(([p,nama])=>({p,nama,harga:lv(p)}))};}
const rp=v=>"Rp "+Math.round(v).toLocaleString("id-ID");
export function analisa(cd,aktif,set={}){
 const c=cd.map(x=>x.c),last=cd.at(-1),harga=last.c;
 const A=atr(cd,set.atr||14).at(-1)||harga*0.02;
 const fakta=[];const add=(nama,verdict,teks)=>fakta.push({nama,verdict,teks});
 if(aktif.includes("ema")){const e9=ema(c,9).at(-1),e20=ema(c,20).at(-1),e50=ema(c,50).at(-1);
  add("EMA 9/20/50",harga>e20&&e20>e50?"BULLISH":harga<e20&&e20<e50?"BEARISH":"NETRAL",
   "Harga "+rp(harga)+" vs EMA20 "+rp(e20)+", EMA50 "+rp(e50)+(e9>e20?", EMA9 di atas EMA20.":", EMA9 di bawah EMA20."));}
 if(aktif.includes("vwap")){const v=vwapRoll(cd,20).at(-1);
  add("VWAP 20",harga>=v?"BULLISH":"BEARISH","Harga "+(harga>=v?"di atas":"di bawah")+" VWAP20 "+rp(v)+".");}
 if(aktif.includes("bollinger")){const b=bollinger(c,set.bb||20),up=b.up.at(-1),lo=b.low.at(-1),mid=b.mid.at(-1);
  add("Bollinger",harga>mid?"BULLISH":"BEARISH","Posisi di band "+rp(lo)+" - "+rp(up)+", tengah "+rp(mid)+".");}
 if(aktif.includes("fibo")){const f=fibo(cd),g=f.levels[2].harga;
  add("Fibonacci",harga>=g?"BULLISH":"BEARISH","Golden Zone 61,8% di "+rp(g)+", harga "+(harga>=g?"bertahan di atasnya.":"di bawahnya."));}
 if(aktif.includes("volume")){const avg=cd.slice(-21,-1).reduce((a,x)=>a+x.v,0)/20;
  const x=avg?last.v/avg:0;
  add("Ledakan Volume",x>=2&&last.c>=last.o?"BULLISH":x>=2?"BEARISH":"NETRAL",
   "Volume "+x.toFixed(1)+"x rata-rata 20 hari"+(last.c>=last.o?" pada candle hijau.":" pada candle merah."));}
 if(aktif.includes("rsi")){const r=rsi(c,set.rsi||14).at(-1);
  add("RSI "+(set.rsi||14),r>=70?"BEARISH":r>=50?"BULLISH":r<=30?"BULLISH":"BEARISH",
   "RSI "+r.toFixed(0)+(r>=70?", sudah panas.":r<=30?", oversold.":r>=50?", momentum naik.":", momentum lemah."));}
 if(aktif.includes("macd")){const m=macd(c),h=m.hist.at(-1),hp=m.hist.at(-2);
  add("MACD",h>0?"BULLISH":"BEARISH","Histogram "+(h>0?"positif":"negatif")+(Math.abs(h)>Math.abs(hp)?" dan membesar.":" dan mengecil."));}
 const bull=fakta.filter(f=>f.verdict==="BULLISH").length;
 const bear=fakta.filter(f=>f.verdict==="BEARISH").length;
 const net=fakta.length-bull-bear;
 const skor=fakta.length?Math.round(50+50*(bull-bear)/fakta.length):50;
 const support=Math.min(...cd.slice(-20).map(x=>x.l));
 const resist=Math.max(...cd.slice(-60).map(x=>x.h));
 const entryLow=Math.max(support,Math.round(harga-0.7*A));
 const sl=Math.round(Math.min(entryLow-0.5*A,harga-1.5*A));
 const tp1=Math.round(Math.max(resist,harga+1.5*A));
 const tp2=Math.round(Math.max(tp1+1.5*A,harga+3*A));
 const rr=((tp1-harga)/Math.max(1,harga-sl));
 return{fakta,bull,bear,net,skor,atr:Math.round(A),harga,
  label:skor>=65?"BUY":skor>=45?"NETRAL":"JUAL",
  entryLow,entryHigh:Math.round(harga),support:Math.round(support),sl,tp1,tp2,
  rr:rr.toFixed(2),risikoPct:(((sl-harga)/harga)*100).toFixed(2),
  tp1Pct:(((tp1-harga)/harga)*100).toFixed(2),tp2Pct:(((tp2-harga)/harga)*100).toFixed(2)};
}
