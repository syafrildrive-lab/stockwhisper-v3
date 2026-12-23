
export const dynamic='force-dynamic';
export const maxDuration=60;
const URL_TICKER="https://raw.githubusercontent.com/wildangunawan/Dataset-Saham-IDX/master/List%20Emiten/all.csv";
const HEADERS={"User-Agent":"Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36"};
const MODAL_RISIKO=1000000;
function median(a){const s=[...a].sort((x,y)=>x-y);const m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function araLimit(p){return p<200?p*1.35:p<=5000?p*1.25:p*1.20;}
function tickSize(p){return p<200?1:p<500?2:p<2000?5:p<5000?10:25;}
function bulat(p,t){return Math.round(p/t)*t;}

async function ambil(sym){
  const r=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}.JK?range=3mo&interval=1d`,{headers:HEADERS,cache:'no-store'});
  if(!r.ok) throw new Error(sym);
  const j=await r.json(),res=j.chart.result[0],q=res.indicators.quote[0],rows=[];
  res.timestamp.forEach((ts,i)=>{
    const c=q.close[i],v=q.volume[i];
    if(c==null||v==null)return;
    rows.push({ts,date:new Date(ts*1000+7*3600*1000).toISOString().slice(0,10),
      open:+(q.open[i]??c),high:+(q.high[i]??c),low:+(q.low[i]??c),close:+c,vol:+v});
  });
  const tglAkhir=res.timestamp?.length?new Date(res.timestamp[res.timestamp.length-1]*1000+7*3600*1000).toISOString().slice(0,10):null;
  if(rows.length&&tglAkhir&&tglAkhir>rows[rows.length-1].date){
    try{
      const r5=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}.JK?range=5d&interval=5m`,{headers:HEADERS,cache:'no-store'});
      const res5=(await r5.json()).chart.result[0],q5=res5.indicators.quote[0],bars=[];
      res5.timestamp.forEach((ts,i)=>{const c=q5.close[i];if(c==null)return;
        const d=new Date(ts*1000+7*3600*1000).toISOString().slice(0,10);
        if(d!==tglAkhir)return;
        bars.push({open:+(q5.open[i]??c),high:+(q5.high[i]??c),low:+(q5.low[i]??c),close:+c,vol:+(q5.volume[i]||0)});});
      if(bars.length)rows.push({ts:res.timestamp[res.timestamp.length-1],date:tglAkhir,
        open:bars[0].open,high:Math.max(...bars.map(b=>b.high)),low:Math.min(...bars.map(b=>b.low)),
        close:bars[bars.length-1].close,vol:bars.reduce((a,b)=>a+b.vol,0)});
    }catch(e){}
  }
  return rows;
}

function analisa(sym,rows){
  if(rows.length<22)return null;
  const last=rows[rows.length-1],prev=rows[rows.length-2];
  const med20=median(rows.slice(-21,-1).map(r=>r.vol));
  if(!med20)return null;
  const med20Val=median(rows.slice(-21,-1).map(r=>r.close*r.vol/1e6));
  const r3=rows.slice(-3).map(r=>r.vol/med20);
  const chg=(last.close/prev.close-1)*100;
  const limit=araLimit(prev.close),sisa=(limit-last.close)/last.close*100;
  const value=last.close*last.vol/1e6;
  const vs=prev.vol?last.vol/prev.vol:0;
  const akumulasi=r3[0]<r3[1]&&r3[1]<r3[2]&&r3[2]>=1.5&&value>=500;
  let gain=0,loss=0;
  for(let i=rows.length-14;i<rows.length;i++){const d=rows[i].close-rows[i-1].close;if(d>0)gain+=d;else loss-=d;}
  const rsi=loss===0?100:100-100/(1+(gain/14)/(loss/14));
  // hitung_vs dari screener.py
  const tick=tickSize(last.close),nTick=last.close<500?2:5;
  let cutloss=bulat(prev.low-nTick*tick,tick);
  if(cutloss>=last.close)cutloss=bulat(last.close-2*tick,tick);
  const trs=[];
  for(let i=1;i<rows.length;i++)trs.push(Math.max(rows[i].high-rows[i].low,Math.abs(rows[i].high-rows[i-1].close),Math.abs(rows[i].low-rows[i-1].close)));
  const atr=trs.slice(-14).reduce((a,b)=>a+b,0)/Math.min(14,trs.length);
  const target=bulat(last.close+4*atr,tick);
  const risk=last.close-cutloss,reward=target-last.close;
  let cicilLow=bulat(Math.max(cutloss+tick,last.close-atr*0.5),tick);
  const cicilHigh=bulat(last.close-tick,tick);
  if(cicilLow>=cicilHigh)cicilLow=bulat(last.close-2*tick,tick);
  const lot=risk>0?Math.floor(MODAL_RISIKO/risk/100):0;
  const volPoin=Math.round(Math.min(40,vs*4)*10)/10;
  const momPoin=Math.round(Math.min(30,Math.max(0,chg)*2)*10)/10;
  const akumPoin=akumulasi?30:(vs>=3?15:0);
  const skor0=volPoin+momPoin+akumPoin;
  const ema=(n)=>{const k=2/(n+1);let e=rows[0].close;for(const r of rows)e=r.close*k+e*(1-k);return e;};
  const ema20=ema(20),ema50=ema(50);
  const skor=Math.round(Math.min(100,Math.max(0,skor0))*10)/10;
  const highPrev20=Math.max(...rows.slice(-21,-1).map(r=>r.high));
  const chg5=(last.close/rows[rows.length-6].close-1)*100;
  const chg20=(last.close/rows[rows.length-21].close-1)*100;
  const closes=rows.map(r=>r.close);
  const sma20=closes.slice(-20).reduce((a,b)=>a+b,0)/20;
  const sd=Math.sqrt(closes.slice(-20).reduce((a,c)=>a+(c-sma20)**2,0)/20);
  const bbPctB=sd?((last.close-(sma20-2*sd))/(4*sd))*100:50;
  const emaArr=(n)=>{const k=2/(n+1);let e=closes[0];return closes.map(c=>e=c*k+e*(1-k));};
  const e12=emaArr(12),e26=emaArr(26),macdLine=closes.map((_,i)=>e12[i]-e26[i]);
  const k9=2/10;let sig=macdLine[0];const sigArr=macdLine.map(m=>sig=m*k9+sig*(1-k9));
  const macdHist=macdLine[macdLine.length-1]-sigArr[sigArr.length-1];
  const hh=Math.max(...rows.slice(-14).map(r=>r.high)),ll=Math.min(...rows.slice(-14).map(r=>r.low));
  const stochK=hh>ll?(last.close-ll)/(hh-ll)*100:50;
  let obv=0;const obvArr=rows.map((r,i)=>{if(i)obv+=Math.sign(r.close-rows[i-1].close)*r.vol;return obv;});
  const obvBull=obvArr[obvArr.length-1]>obvArr[obvArr.length-6];
  const vwap20=rows.slice(-20).reduce((a,r)=>a+r.close*r.vol,0)/rows.slice(-20).reduce((a,r)=>a+r.vol,0);
  const swing=(key,atas)=>{const out=[];for(let i=2;i<rows.length-2;i++){const v=rows[i][key];
    const ok=atas?v>=rows[i-1][key]&&v>=rows[i-2][key]&&v>=rows[i+1][key]&&v>=rows[i+2][key]
                 :v<=rows[i-1][key]&&v<=rows[i-2][key]&&v<=rows[i+1][key]&&v<=rows[i+2][key];
    if(ok)out.push(v);}return out;};
  const dekat=(arr)=>{const out=[];for(const v of arr){if(!out.some(x=>Math.abs(x/v-1)<0.02))out.push(v);}return out;};
  const support=dekat(swing('low',false).filter(v=>v<last.close).sort((a,b)=>b-a)).slice(0,3)
    .map(v=>({harga:bulat(v,tick),kuat:Math.abs(v/ema20-1)<0.03?'MODERATE':v<last.close*0.85?'STRONG':'WEAK'}));
  const resistance=dekat(swing('high',true).filter(v=>v>last.close).sort((a,b)=>a-b)).slice(0,3)
    .map((v,i)=>({harga:bulat(v,tick),kuat:['WEAK','MODERATE','STRONG'][i]}));
  const targets=[0.5,1,1.5].map((m,i)=>{const h=resistance[i]?resistance[i].harga:bulat(last.close+4*atr*m,tick);
    return {harga:h,pct:(h/last.close-1)*100,prob:[75,55,35][i]};});
  const pumpSkor=Math.min(100,Math.max(0,(chg5>15?(chg5-15)*1.5:0)+(vs>3?(vs-3)*2:0)+(rsi>75?(rsi-75)*1.2:0)));
  return {sym,date:last.date,sma20,bbPctB,macdHist,stochK,obvBull,vwap20,atr,support,resistance,targets,pumpSkor,close:last.close,chg,vs,ratioMed:last.vol/med20,ema20,ema50,highPrev20,chg5,chg20,
    volLot:last.vol/100,valueJt:value,med20ValJt:med20Val,r3,akumulasi,
    araLimit:limit,sisaAra:sisa,isAra:chg>=15&&sisa>=-2&&sisa<=8,rsi,skor,
    volPoin,momPoin,akumPoin,
    entry:last.close,cicilLow,cicilHigh,cutloss,lowPrev:prev.low,nTick,target,
    risikoPct:last.close?risk/last.close*100:0,rr:risk>0?reward/risk:0,
    lotUkuran:lot,nilaiUkuran:lot*100*last.close,
    areaS:Math.min(...rows.slice(-21,-1).map(r=>r.low)),
    areaR:Math.max(...rows.slice(-21,-1).map(r=>r.high))};
}

export async function GET(req){
  const {searchParams}=new URL(req.url);
  if(searchParams.get('tickers')){
    const text=await (await fetch(URL_TICKER,{cache:'no-store'})).text();
    const tickers=[...new Set(text.split('\n').slice(1).map(l=>l.split(',')[0].trim().toUpperCase().replace(/\.JK$/,'')).filter(t=>t&&t.length<=6))];
    return Response.json({tickers});
  }
  const symbols=(searchParams.get('symbols')||'').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean).slice(0,30);
  const data=[],gagal=[];
  await Promise.all(symbols.map(async sym=>{
    try{const a=analisa(sym,await ambil(sym)); if(a)data.push(a); else gagal.push(sym);}
    catch(e){gagal.push(sym);}
  }));
  return Response.json({data,gagal});
}
