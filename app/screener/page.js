
'use client';
import {useState,useEffect,useRef} from 'react';

const fmt=(n,d=0)=>Number(n).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
function nilai(jt){return jt>=1000?`Rp${fmt(jt/1000,1)} M`:`Rp${fmt(jt)} jt`;}

function Kartu({a,rank,extra}){
  const hijau=a.chg>=0;
  const warna=hijau?'#22c55e':'#ef4444';
  return (
    <div style={{border:`1px solid ${warna}55`,borderLeft:`4px solid ${warna}`,borderRadius:12,padding:'10px 12px',background:'#0f172a'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
        <div style={{fontSize:16}}>
          <span style={{color:'#94a3b8'}}>#{rank}</span> <b>{a.sym}</b>{' '}
          <span>Rp{fmt(a.close)}</span>{' '}
          <b style={{color:warna}}>{a.chg>=0?'+':''}{fmt(a.chg,2)}%</b>
        </div>
        <span style={{color:warna,fontWeight:800,border:`1px solid ${warna}`,borderRadius:999,padding:'1px 9px',fontSize:13,whiteSpace:'nowrap'}}>VS {fmt(a.vs,1)}x</span>
      </div>
      <div style={{color:'#94a3b8',fontSize:12.5,marginTop:5}}>
        Vol {fmt(a.volLot)} lot · {nilai(a.valueJt)} · RSI {a.rsi!=null?fmt(a.rsi,1):'-'} · Skor {a.skor??'-'}
        {extra?` · ${extra}`:''}
      </div>
    </div>
  );
}

function Bagian({judul,ket,items,extra}){
  if(!items.length) return null;
  return (
    <section style={{marginTop:24}}>
      <h2 style={{margin:'0 0 2px',fontSize:19}}>{judul} <small style={{color:'#94a3b8',fontSize:12}}>{items.length} saham</small></h2>
      {ket&&<div style={{color:'#94a3b8',marginBottom:10,fontSize:12.5}}>{ket}</div>}
      <div style={{display:'grid',gap:8}}>
        {items.map((a,i)=><Kartu key={a.sym} a={a} rank={i+1} extra={extra?extra(a):null}/>)}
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
      let hasil=[];
      const per=25;
      for(let i=0;i<tickers.length;i+=per){
        const batch=tickers.slice(i,i+per);
        setStatus(`Scan ${Math.min(i+per,tickers.length)}/${tickers.length} saham...`);
        try{
          const {data}=await (await fetch('/api/screener?symbols='+batch.join(','))).json();
          hasil=[...hasil,...data];
          setSemua([...hasil]);
        }catch(e){}
      }
      const jam=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
      setStatus(`Selesai ${jam} WIB. ${hasil.length} saham kebaca.`);
      try{localStorage.setItem('radar-screener-v2',JSON.stringify({t:Date.now(),data:hasil}));}catch(e){}
    }catch(e){ setStatus('Gagal: '+e.message); }
    setJalan(false);
  }

  useEffect(()=>{
    if(mulai.current) return;
    mulai.current=true;
    let cache=null;
    try{cache=JSON.parse(localStorage.getItem('radar-screener-v2')||'null');}catch(e){}
    if(cache&&cache.data&&cache.data.length){
      setSemua(cache.data);
      const menit=Math.round((Date.now()-cache.t)/60000);
      setStatus(menit<1?'Hasil barusan.':`Hasil ${menit} menit lalu.`);
      if(Date.now()-cache.t>30*60000) scan();
    }else{
      scan();
    }
  },[]);

  const lonjak=semua.filter(a=>a.vs>=3&&a.valueJt>=500)
    .sort((x,y)=>(x.chg>=0?0:1)-(y.chg>=0?0:1) || (x.chg>=0? y.vs-x.vs : x.vs-y.vs)).slice(0,15);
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

      <Bagian judul="Lonjakan Volume" ket="VS minimal 3x, nilai minimal Rp500 jt. Hijau dulu, merah di bawah." items={lonjak}
        extra={a=>`${fmt(a.ratioMed,1)}x median 20 hari`}/>
      <Bagian judul="ARA Watch" ket="Naik minimal 15%, dekat batas ARA." items={ara}
        extra={a=>`sisa ${fmt(a.sisaAra,1)}% ke ARA (${fmt(a.araLimit)})`}/>
      <Bagian judul="Saham Tidur Bangun" ket="Biasanya sepi, hari ini nilai transaksinya lonjak." items={tidur}
        extra={a=>`biasanya ${nilai(a.med20ValJt)}`}/>
      <Bagian judul="Akumulasi 3 Hari" ket="Volume naik 3 hari berturut-turut vs median 20 hari." items={akum}
        extra={a=>a.r3.map(r=>fmt(r,1)+'x').join(' → ')}/>
      <Bagian judul="Uang Terbesar" ket="Nilai transaksi hari ini." items={uang}/>
      <Bagian judul="Naik Terbesar" ket="" items={naik}/>
      <Bagian judul="Turun Terbesar" ket="" items={turun}/>
    </main>
  );
}
