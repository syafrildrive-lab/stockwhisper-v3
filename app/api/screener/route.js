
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
    rows.push({date:new Date(ts*1000+7*3600*1000).toISOString().slice(0,10),
      open:+(q.open[i]??c),high:+(q.high[i]??c),low:+(q.low[i]??c),close:+c,vol:+v});
  });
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
  const skor=Math.round(Math.min(100,volPoin+momPoin+akumPoin)*10)/10;
  const ema=(n)=>{const k=2/(n+1);let e=rows[0].close;for(const r of rows)e=r.close*k+e*(1-k);return e;};
  const ema20=ema(20),ema50=ema(50);
  const highPrev20=Math.max(...rows.slice(-21,-1).map(r=>r.high));
  const chg5=(last.close/rows[rows.length-6].close-1)*100;
  const chg20=(last.close/rows[rows.length-21].close-1)*100;
  return {sym,date:last.date,close:last.close,chg,vs,ratioMed:last.vol/med20,ema20,ema50,highPrev20,chg5,chg20,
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
