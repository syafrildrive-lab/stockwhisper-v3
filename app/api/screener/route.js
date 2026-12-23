
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const URL_TICKER = "https://raw.githubusercontent.com/wildangunawan/Dataset-Saham-IDX/master/List%20Emiten/all.csv";
const HEADERS = {"User-Agent":"Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36"};

function median(a){const s=[...a].sort((x,y)=>x-y);const m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function araLimit(prev){return prev<200?prev*1.35:prev<=5000?prev*1.25:prev*1.20;}

async function ambil(sym){
  const url=`https://query1.finance.yahoo.com/v8/finance/chart/${sym}.JK?range=3mo&interval=1d`;
  const r=await fetch(url,{headers:HEADERS,cache:'no-store'});
  if(!r.ok) throw new Error(sym+' '+r.status);
  const j=await r.json();
  const res=j.chart.result[0], q=res.indicators.quote[0], rows=[];
  res.timestamp.forEach((ts,i)=>{
    const c=q.close[i], v=q.volume[i];
    if(c==null||v==null) return;
    const d=new Date(ts*1000+7*3600*1000).toISOString().slice(0,10);
    rows.push({date:d,close:+c,vol:+v});
  });
  return rows;
}

function analisa(sym,rows){
  if(rows.length<22) return null;
  const last=rows[rows.length-1], prev=rows[rows.length-2];
  const med20=median(rows.slice(-21,-1).map(r=>r.vol));
  if(!med20) return null;
  const med20Val=median(rows.slice(-21,-1).map(r=>r.close*r.vol/1e6));
  const r3=rows.slice(-3).map(r=>r.vol/med20);
  const chg=(last.close/prev.close-1)*100;
  const limit=araLimit(prev.close);
  const sisa=(limit-last.close)/last.close*100;
  const value=last.close*last.vol/1e6;
  // RSI 14 dari close
  let gain=0,loss=0;
  for(let i=rows.length-14;i<rows.length;i++){const d=rows[i].close-rows[i-1].close; if(d>0)gain+=d; else loss-=d;}
  const rsi=loss===0?100:100-100/(1+(gain/14)/(loss/14));
  const vs=prev.vol?last.vol/prev.vol:0;
  const akum=r3[0]<r3[1]&&r3[1]<r3[2]&&r3[2]>=1.5&&value>=500;
  const skor=Math.round(Math.min(100,Math.min(40,vs*4)+Math.min(30,Math.max(0,chg)*2)+(akum?30:(vs>=3?15:0))));
  return {
    sym,date:last.date,close:last.close,chg,rsi,skor,
    vs: prev.vol? last.vol/prev.vol : 0,          // VS = volume hari ini vs kemarin
    ratioMed: last.vol/med20,                      // vs median 20 hari
    volLot: last.vol/100,
    valueJt: value, med20ValJt: med20Val, r3,
    akumulasi: r3[0]<r3[1] && r3[1]<r3[2] && r3[2]>=1.5 && value>=500,
    araLimit: limit, sisaAra: sisa,
    isAra: chg>=15 && sisa>=-2 && sisa<=8
  };
}

export async function GET(req){
  const {searchParams}=new URL(req.url);
  if(searchParams.get('tickers')){
    const r=await fetch(URL_TICKER,{cache:'no-store'});
    const text=await r.text();
    const tickers=[...new Set(text.split('\n').slice(1).map(l=>l.split(',')[0].trim().toUpperCase().replace(/\.JK$/,'')).filter(t=>t&&t.length<=6))];
    return Response.json({tickers});
  }
  const symbols=(searchParams.get('symbols')||'').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean).slice(0,30);
  const out=[];
  await Promise.all(symbols.map(async sym=>{
    try{const a=analisa(sym,await ambil(sym)); if(a) out.push(a);}catch(e){}
  }));
  return Response.json({data:out});
}
