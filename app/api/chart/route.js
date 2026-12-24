
export const dynamic="force-dynamic";
export async function GET(req){
 const t=(new URL(req.url).searchParams.get("ticker")||"BBCA").toUpperCase();
 if(!/^[A-Z0-9]{2,6}$/.test(t))return Response.json({error:"ticker tidak valid"},{status:400});
 const url="https://query1.finance.yahoo.com/v8/finance/chart/"+t+".JK?range=max&interval=1d";
 try{
  const r=await fetch(url,{headers:{"User-Agent":"Mozilla/5.0"},next:{revalidate:900}});
  if(!r.ok)throw new Error("Yahoo "+r.status);
  const j=await r.json(),res=j.chart?.result?.[0];
  if(!res)throw new Error("data kosong");
  const q=res.indicators.quote[0],ts=res.timestamp||[];
  const candles=ts.map((x,i)=>({t:x*1000,o:q.open[i],h:q.high[i],l:q.low[i],c:q.close[i],v:q.volume[i]||0}))
   .filter(x=>x.o!=null&&x.c!=null);
  return Response.json({ticker:t,candles,harga:res.meta?.regularMarketPrice??candles.at(-1)?.c});
 }catch(e){return Response.json({error:String(e.message||e)},{status:502});}
}
