
'use client';
import {useState,useEffect,useRef} from 'react';

const fmt=(n,d=0)=>Number(n).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
function nilai(jt){return jt>=1000?`Rp${fmt(jt/1000,1)} M`:`Rp${fmt(jt)} jt`;}


function warnaSkor(s){return s>=80?'#22c55e':s>=65?'#eab308':s>=40?'#38bdf8':'#ef4444';}
function labelSkor(s){return s>=80?'STRONG':s>=65?'MODERATE':s>=40?'DEVELOPING':'WEAK';}

function Kartu({a,rank,aksen,extra}){
  const [buka,setBuka]=useState(false);
  const hijau=a.chg>=0;
  const warna=hijau?'#22c55e':'#ef4444';
  const ws=warnaSkor(a.skor||0);
  return (
    <div onClick={()=>setBuka(!buka)} style={{border:`1px solid ${aksen}66`,borderLeft:`4px solid ${aksen}`,borderRadius:12,padding:'10px 12px',background:'#0b1220',cursor:'pointer'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{fontSize:15}}><span style={{color:'#94a3b8'}}>#{rank}</span> <b>{a.sym}</b> <span style={{color:hijau?'#22c55e':'#ef4444'}}>{hijau?'🟢':'🔴'}</span></div>
        <span style={{color:ws,border:`1px solid ${ws}`,borderRadius:8,padding:'1px 8px',fontWeight:800,fontSize:13}}>{fmt(a.skor)}</span>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr',gap:6,marginTop:8,fontSize:12.5}}>
        <div><span style={{color:'#94a3b8'}}>Harga</span><br/><b>Rp{fmt(a.close)}</b></div>
        <div><span style={{color:'#94a3b8'}}>{hijau?'Naik':'Turun'}</span><br/><b style={{color:warna}}>{a.chg>=0?'+':''}{fmt(a.chg,2)}%</b></div>
        <div><span style={{color:'#94a3b8'}}>RSI</span><br/><b>{a.rsi!=null?fmt(a.rsi):'-'}</b></div>
        <div><span style={{color:'#94a3b8'}}>Sinyal</span><br/><b style={{color:aksen}}>VS {fmt(a.vs,1)}x</b></div>
      </div>
      <div style={{height:4,borderRadius:99,background:'#1e293b',marginTop:9,overflow:'hidden'}}>
        <div style={{height:'100%',width:`${Math.min(100,a.skor||0)}%`,background:ws}}/>
      </div>
      <div style={{color:'#94a3b8',fontSize:12,marginTop:6}}>
        Vol {fmt(a.volLot)} lot · {nilai(a.valueJt)} · {fmt(a.ratioMed,1)}x median 20 hari{extra?` · ${extra}`:''}
      </div>
      {buka&&(
        <div style={{marginTop:10,borderTop:'1px solid #1e293b',paddingTop:10,fontSize:13,lineHeight:1.7}}>
          <div style={{color:ws,fontWeight:800}}>{labelSkor(a.skor||0)} — {fmt(a.skor)}/100 · S {fmt(a.areaS)} · R {fmt(a.areaR)}</div>
          <div style={{color:'#4ade80'}}>+ ⪼ ENTRY cicil {fmt(a.cicilLow)} - {fmt(a.cicilHigh)} · Agresif {fmt(a.entry)}</div>
          <div style={{color:'#f87171'}}>- ⪼ CUTLOSS {fmt(a.cutloss)} = low {fmt(a.lowPrev)} - {a.nTick} tick · risiko {fmt(a.risikoPct,2)}%</div>
          <div style={{color:'#4ade80'}}>+ ⪼ TARGET {fmt(a.target)} (+{fmt((a.target/a.entry-1)*100,1)}%, 4xATR, R:R 1:{fmt(a.rr,2)})</div>
          <div>💰 Ukuran {fmt(a.lotUkuran)} lot ({nilai(a.nilaiUkuran/1e6)}) — risiko Rp1 jt per trade</div>
          <div style={{color:'#94a3b8'}}>Pecahan Skor: Vol {fmt(a.volPoin,1)} + Mom {fmt(a.momPoin,1)} + Akum {fmt(a.akumPoin)} = {fmt(a.skor,1)}</div>
        </div>
      )}
    </div>
  );
}

function Bagian({judul,ket,items,aksen,extra}){
  if(!items.length)return null;
  return (
    <section style={{marginTop:24,border:`1px solid ${aksen}55`,borderLeft:`4px solid ${aksen}`,borderRadius:14,padding:12}}>
      <h2 style={{margin:'0 0 2px',fontSize:18}}>{judul} <small style={{color:'#94a3b8',fontSize:12}}>{items.length} saham</small></h2>
      {ket&&<div style={{color:'#94a3b8',marginBottom:10,fontSize:12.5}}>{ket}</div>}
      <div style={{display:'grid',gap:8}}>
        {items.map((a,i)=><Kartu key={a.sym} a={a} rank={i+1} aksen={aksen} extra={extra?extra(a):null}/>)}
      </div>
    </section>
  );
}

export default function Screener(){
  const [semua,setSemua]=useState([]);
  const [status,setStatus]=useState('');
  const [jalan,setJalan]=useState(false);
  const mulai=useRef(false);

  async function scan(){
    if(jalan) return;
    setJalan(true);
    try{
      setStatus('Ambil daftar ticker...');
      const {tickers}=await (await fetch('/api/screener?tickers=1')).json();
      let hasil=[],gagal=[];
      const per=25;
      for(let i=0;i<tickers.length;i+=per){
        const batch=tickers.slice(i,i+per);
        setStatus(`Scan ${Math.min(i+per,tickers.length)}/${tickers.length} saham...`);
        try{
          const r=await (await fetch('/api/screener?symbols='+batch.join(','))).json();
          hasil=[...hasil,...r.data];
          if(r.gagal)gagal.push(...r.gagal);
          setSemua([...hasil]);
        }catch(e){gagal.push(...batch);}
      }
      if(gagal.length){
        setStatus(`Scan ulang ${gagal.length} yang gagal...`);
        for(let i=0;i<gagal.length;i+=10){
          try{
            const r=await (await fetch('/api/screener?symbols='+gagal.slice(i,i+10).join(','))).json();
            hasil=[...hasil,...r.data]; setSemua([...hasil]);
          }catch(e){}
        }
      }
      const jam=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
      setStatus(`Selesai ${jam} WIB. ${hasil.length} saham kebaca.`);
      try{localStorage.setItem('radar-screener-v3',JSON.stringify({t:Date.now(),data:hasil}));}catch(e){}
    }catch(e){ setStatus('Gagal: '+e.message); }
    setJalan(false);
  }

  useEffect(()=>{
    if(mulai.current) return;
    mulai.current=true;
    let cache=null;
    try{cache=JSON.parse(localStorage.getItem('radar-screener-v3')||'null');}catch(e){}
    if(cache&&cache.data&&cache.data.length){
      setSemua(cache.data);
      const menit=Math.round((Date.now()-cache.t)/60000);
      setStatus(menit<1?'Hasil barusan.':`Hasil ${menit} menit lalu.`);
      if(Date.now()-cache.t>30*60000) scan();
    }else{
      scan();
    }
  },[]);

  const lonjakSemua=semua.filter(a=>a.vs>=3&&a.valueJt>=500);
  const lonjak=[...lonjakSemua.filter(a=>a.chg>=0).sort((x,y)=>y.vs-x.vs).slice(0,15),
                ...lonjakSemua.filter(a=>a.chg<0).sort((x,y)=>x.vs-y.vs).slice(0,10)];
  const tidur=semua.filter(a=>a.valueJt>=500&&a.med20ValJt<50).sort((x,y)=>y.valueJt-x.valueJt).slice(0,10);
  const akum=semua.filter(a=>a.akumulasi).sort((x,y)=>y.r3[2]-x.r3[2]).slice(0,5);
  const ara=semua.filter(a=>a.isAra).sort((x,y)=>y.chg-x.chg);
  const uang=[...semua].sort((x,y)=>y.valueJt-x.valueJt).slice(0,5);
  const naik=[...semua].sort((x,y)=>y.chg-x.chg).slice(0,5);
  const turun=[...semua].sort((x,y)=>x.chg-y.chg).slice(0,5);

  return (
    <main style={{maxWidth:760,margin:'0 auto',padding:16,color:'#e2e8f0',fontFamily:'system-ui'}}>
      <h1 style={{marginBottom:4}}>Radar Screener</h1>
      <p style={{color:'#94a3b8',marginTop:0,fontSize:13}}>Dari screener.py: VS = volume hari ini vs kemarin, nilai minimal Rp500 jt. Kartu hijau kalau closing naik, merah kalau turun.</p>
      <button onClick={scan} disabled={jalan} style={{background:'#2563eb',color:'#fff',border:0,borderRadius:12,padding:'10px 20px',fontWeight:700}}>
        {jalan?'Scanning...':'Scan Ulang'}
      </button>
      <div style={{marginTop:8,color:'#94a3b8',fontSize:13}}>{status}</div>

      <Bagian judul="Lonjakan Volume" aksen="#f59e0b" ket="VS minimal 3x, nilai minimal Rp500 jt. Hijau dulu, merah di bawah." items={lonjak}
        />
      <Bagian judul="ARA Watch" aksen="#ec4899" ket="Naik minimal 15%, dekat batas ARA." items={ara}
        extra={a=>`sisa ${fmt(a.sisaAra,1)}% ke ARA (${fmt(a.araLimit)})`}/>
      <Bagian judul="Saham Tidur Bangun" aksen="#eab308" ket="Biasanya sepi, hari ini nilai transaksinya lonjak." items={tidur}
        extra={a=>`biasanya ${nilai(a.med20ValJt)}`}/>
      <Bagian judul="Akumulasi 3 Hari" aksen="#a855f7" ket="Volume naik 3 hari berturut-turut vs median 20 hari." items={akum}
        extra={a=>a.r3.map(r=>fmt(r,1)+'x').join(' → ')}/>
      <Bagian judul="Uang Terbesar" aksen="#14b8a6" ket="Nilai transaksi hari ini." items={uang}/>
      <Bagian judul="Naik Terbesar" aksen="#22c55e" ket="" items={naik}/>
      <Bagian judul="Turun Terbesar" aksen="#ef4444" ket="" items={turun}/>
    </main>
  );
}
