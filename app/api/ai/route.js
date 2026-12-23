import {STOCKS,byId} from "@/lib/data";
// 1x panggil Gemini untuk semua saham di paket. Hasil di-cache 30 menit.
export const dynamic="force-dynamic";
function paket(){
 return [...STOCKS].filter(s=>s.badge.length>=2)
  .sort((a,b)=>b.skor-a.skor).slice(0,12)
  .map(s=>({ticker:s.ticker,nama:s.nama,harga:s.price,naik_pct:s.chg,rsi:s.rsi,
    volx:s.volx,skor:s.skor,screener:s.badge.map(id=>byId(id)?.nama||id)}));
}
function contoh(list){
 return {contoh:true,ringkasan:"Ini analisa contoh, API key Gemini belum dipasang. Nanti kalimat ini ditulis AI dari hasil scan terakhir.",
  saham:list.map(s=>({ticker:s.ticker,
   label:s.skor>=85?"LAYAK DIPANTAU":s.skor>=70?"PANTAU":"LEWATI",
   alasan:"Kena "+s.screener.join(", ")+" dengan skor "+s.skor+", volume "+s.volx+"x rata-rata.",
   risiko:s.rsi>=70?"RSI "+s.rsi+" sudah panas, rawan koreksi kalau dikejar.":"RSI "+s.rsi+", belum terlalu panas."}))};
}
export async function GET(){
 const list=paket(),key=process.env.GEMINI_API_KEY;
 if(!key)return Response.json(contoh(list),{headers:{"Cache-Control":"no-store"}});
 const prompt=`Kamu analis saham IDX. Analisa data screener ini, hanya dari data yang diberikan, jangan mengarang data bandar/asing/berita. Balas HANYA JSON valid bentuk: {"ringkasan":"2-3 kalimat kondisi radar hari ini","saham":[{"ticker":"XXXX","label":"LAYAK DIPANTAU|PANTAU|LEWATI","alasan":"1 kalimat kenapa","risiko":"1 kalimat risiko utama"}]} untuk SEMUA saham berikut:\n`+JSON.stringify(list);
 try{
  let r=null,lastErr="";
  for(const model of ["gemini-3.5-flash-lite","gemini-flash-lite-latest","gemini-3.1-flash-lite","gemini-3.6-flash"]){
   r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{
    method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
    body:JSON.stringify({contents:[{parts:[{text:prompt}]}],
     generationConfig:{responseMimeType:"application/json",temperature:0.4}})});
   if(r.ok)break;
   lastErr=model+" "+r.status; r=null;
  }
  if(!r)throw new Error("Gemini "+lastErr);
  const j=await r.json();
  const teks=j.candidates?.[0]?.content?.parts?.map(p=>p.text).join("")||"{}";
  const hasil=JSON.parse(teks);
  return Response.json({contoh:false,...hasil},
   {headers:{"Cache-Control":"s-maxage=1800, stale-while-revalidate=600"}});
 }catch(e){
  return Response.json({...contoh(list),error:String(e.message||e)},{headers:{"Cache-Control":"no-store"}});
 }
}
