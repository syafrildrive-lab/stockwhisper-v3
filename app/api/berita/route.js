export const revalidate=900;
const bersih=s=>s.replace(/<!\[CDATA\[|\]\]>/g,"")
 .replace(/&amp;/g,"&").replace(/&quot;/g,'"')
 .replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").trim();
const ambil=(x,tag)=>{const m=x.match(new RegExp("<"+tag+"[^>]*>([\\s\\S]*?)</"+tag+">"));
 return m?bersih(m[1]):"";};
export async function GET(req){
 const t=(new URL(req.url).searchParams.get("ticker")||"BBCA")
  .toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6)||"BBCA";
 const q=encodeURIComponent("saham "+t+" when:7d");
 const url="https://news.google.com/rss/search?q="+q+"&hl=id&gl=ID&ceid=ID:id";
 try{
  const r=await fetch(url,{headers:{"User-Agent":"Mozilla/5.0"},
   next:{revalidate:900}});
  if(!r.ok)throw new Error(r.status);
  const xml=await r.text();
  const items=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
   .slice(0,25).map(m=>{
    let judul=ambil(m[1],"title");
    const sumber=ambil(m[1],"source");
    if(sumber&&judul.endsWith(" - "+sumber))
     judul=judul.slice(0,-(sumber.length+3));
    return {judul,link:ambil(m[1],"link"),
     waktu:ambil(m[1],"pubDate"),sumber:sumber||"Google News"};
   }).filter(x=>x.judul&&x.link)
   .sort((a,b)=>new Date(b.waktu)-new Date(a.waktu));
  const unik=[];
  for(const x of items){
   const kunci=x.judul.toLowerCase().replace(/[^a-z0-9]/g,"");
   const ada=unik.findIndex(y=>
    y.judul.toLowerCase().replace(/[^a-z0-9]/g,"")===kunci);
   if(ada<0)unik.push(x);
   else if(unik[ada].sumber==="TradingView"&&x.sumber!=="TradingView")
    unik[ada]=x;
  }
  return Response.json({ticker:t,items:unik.slice(0,12)});
 }catch(e){
  return Response.json({ticker:t,items:[],error:"Berita gagal dimuat"});
 }
}
