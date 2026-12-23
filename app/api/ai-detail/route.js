
export const dynamic="force-dynamic";
function contoh(b){const a=b.angka;
 return{contoh:true,
  alasan:"Skor "+a.skor+"/100 dari "+a.bull+" indikator bullish dan "+a.bear+" bearish. "+
   b.fakta.map(f=>f.nama+": "+f.teks).join(" "),
  area:"Area beli Rp "+a.entryLow.toLocaleString("id-ID")+" - Rp "+a.entryHigh.toLocaleString("id-ID")+
   ", stop loss Rp "+a.sl.toLocaleString("id-ID")+" ("+a.risikoPct+"%), TP1 Rp "+
   a.tp1.toLocaleString("id-ID")+", TP2 Rp "+a.tp2.toLocaleString("id-ID")+", R:R 1:"+a.rr+".",
  prospek:"Prospek mengikuti fakta indikator aktif di atas, bukan janji arah.",
  risiko:"Risiko utama kalau harga menembus stop loss, rencana batal."};}
export async function POST(req){
 const b=await req.json(),key=process.env.GEMINI_API_KEY;
 if(!key)return Response.json(contoh(b));
 const prompt="Kamu analis saham IDX. Tulis narasi HANYA dari fakta & angka berikut, jangan mengarang data bandar/asing/berita, jangan mengubah angka. Balas HANYA JSON valid: {\"alasan\":\"3-4 kalimat alasan beli/jual\",\"area\":\"2-3 kalimat area beli, target, SL, R:R\",\"prospek\":\"2 kalimat prospek dan alasannya\",\"risiko\":\"2 kalimat catatan risiko\"}\n"+JSON.stringify(b);
 try{let r=null;
  for(const model of ["gemini-3.5-flash-lite","gemini-flash-lite-latest","gemini-3.1-flash-lite","gemini-3.6-flash"]){
   r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",
    {method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
     body:JSON.stringify({contents:[{parts:[{text:prompt}]}],
      generationConfig:{responseMimeType:"application/json",temperature:0.4}})});
   if(r.ok)break;r=null;}
  if(!r)throw new Error("Gemini gagal");
  const j=await r.json();
  const teks=j.candidates?.[0]?.content?.parts?.map(p=>p.text).join("")||"{}";
  return Response.json({contoh:false,...JSON.parse(teks)});
 }catch(e){return Response.json({...contoh(b),error:String(e.message||e)});}
}
