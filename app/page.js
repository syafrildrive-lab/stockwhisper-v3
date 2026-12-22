import {STOCKS,SCREENERS,anggota,rp,pct,cls} from "@/lib/data";
import {Badges,SkorBar} from "@/components/ui";
import IhsgChart from "@/components/IhsgChart";
import AiPanel from "@/components/AiPanel";
export default function Dashboard(){
 const conf=[...STOCKS].filter(s=>s.badge.length>=3).sort((a,b)=>b.skor-a.skor).slice(0,5);
 const naik=[...STOCKS].sort((a,b)=>b.chg-a.chg).slice(0,6);
 return <>
  <div className="tape"><div className="tapein">{[...STOCKS,...STOCKS].map((s,i)=>
    <span key={i}><b>{s.ticker}</b> {rp(s.price)} <em className={cls(s.chg)}>{pct(s.chg)}</em></span>)}</div></div>
  <h1>MARKET OVERVIEW <span className="live">● PROTOTIPE</span></h1>
  <section className="stats">
    <div className="stat"><small>Total Saham</small><b>951</b><span>semua emiten IDX</span></div>
    {SCREENERS.slice(0,7).map(sc=><div className="stat" key={sc.id}>
      <small>{sc.nama}</small><b>{anggota(sc.id).length}</b><span>{sc.aturan}</span></div>)}
  </section>
  <AiPanel/>
  <section className="grid2">
    <div className="panel"><div className="phead"><h2>IHSG</h2><span className="live">data contoh</span></div>
      <div className="ihsg">7.284,15 <span className="up">+30,42 ▲ 0,42%</span></div>
      <IhsgChart/>
      <div className="ohlc"><span>Prev close <b>7.253,73</b></span><span>Open <b>7.261,10</b></span>
      <span>High <b>7.301,88</b></span><span>Low <b>7.240,55</b></span></div></div>
    <div className="panel"><div className="phead"><h2>NAIK TERBESAR</h2></div>
      {naik.map((s,i)=><div className="row" key={s.ticker}>
        <span className="rank">{i+1}</span>
        <div className="tk"><b>{s.ticker}</b><small>{s.nama}</small></div>
        <div className="pr"><b>{rp(s.price)}</b><span className={cls(s.chg)}>{pct(s.chg)}</span></div>
      </div>)}
    </div>
  </section>
  <section className="panel"><div className="phead"><h2>TOP CONFLUENCE</h2>
    <span>kena banyak screener sekaligus</span></div>
    <div className="confgrid">{conf.map(s=><div className="conf" key={s.ticker}>
      <div className="confhead"><b>{s.ticker}</b><span className={cls(s.chg)}>{pct(s.chg)}</span></div>
      <div className="confprice">{rp(s.price)}</div><SkorBar skor={s.skor}/>
      <Badges list={s.badge}/></div>)}</div>
  </section>
 </>;
}