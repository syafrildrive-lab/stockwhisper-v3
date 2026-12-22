// NANTI: di sini mesin scan jalan di server Vercel.
// Sekarang masih mengembalikan data contoh supaya web bisa dibangun duluan.
import {STOCKS,SCREENERS,anggota} from "@/lib/data";
export async function GET(){
 const hasil={};for(const sc of SCREENERS)hasil[sc.id]=anggota(sc.id).map(s=>s.ticker);
 return Response.json({updatedAt:Date.now(),contoh:true,stocks:STOCKS,hasil},
  {headers:{"Cache-Control":"s-maxage=120, stale-while-revalidate=600"}});
}