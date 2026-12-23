
'use client';
import {useState} from 'react';

const fmt=(n,d=0)=>Number(n).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
function nilai(jt){return jt>=1000?`Rp${fmt(jt/1000,1)} M`:`Rp${fmt(jt)} jt`;}

function Kartu({a,rank,extra}){
  const hijau=a.chg>=0;
  const warna=hijau?'#22c55e':'#ef4444';
  return (
    <div style={{border:`1px solid ${warna}`,borderLeft:`5px solid ${warna}`,borderRadius:14,padding:14,background:'#0f172a'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <b style={{fontSize:20}}>#{rank} {a.sym}</b>
        <span style={{color:warna,fontWeight:800,border:`1px solid ${warna}`,borderRadius:999,padding:'2px 10px'}}>VS {fmt(a.vs,1)}x</span>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr',gap:8,marginTop:12,fontSize:13}}>
        <div>Harga<br/><b>Rp{fmt(a.close)}</b></div>
        <div>{hijau?'Naik':'Turun'}<br/><b style={{color:warna}}>{a.chg>=0?'+':''}{fmt(a.chg,2)}%</b></div>
        <div>Vol<br/><b>{fmt(a.volLot)} lot</b></div>
        <div>Nilai<br/><b>{nilai(a.valueJt)}</b></div>
      </div>
      {extra && <div style={{marginTop:8,color:'#94a3b8',fontSize:13}}>{extra}</div>}
    </div>
  );
}

function Bagian({judul,ket,items,extra}){
  if(!items.length) return null;
  return (
    <section style={{marginTop:28}}>
      <h2 style={{margin:'0 0 4px'}}>{judul} <small style={{color:'#94a3b8',fontSize:13}}>{items.length} saham</small></h2>
      <div style={{color:'#94a3b8',marginBottom:12,fontSize:13}}>{ket}</div>
      <div style={{display:'grid',gap:10}}>
        {items.map((a,i)=><Kartu key={a.sym} a={a} rank={i+1} extra={extra?extra(a):null}/>)}
      </div>
    </section>
  );
}

export default function Screener(){
  const [semua,setSemua]=useState([]);
  const [status,setStatus]=useState('');
  const [jalan,setJalan]=useState(false);

  async function scan(){
    setJalan(true); setSemua([]);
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
      setStatus(`Selesai. ${hasil.length} saham kebaca.`);
    }catch(e){ setStatus('Gagal: '+e.message); }
    setJalan(false);
  }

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
      <h1>Radar Screener</h1>
      <p style={{color:'#94a3b8'}}>Dari screener.py: VS = volume hari ini vs kemarin, nilai minimal Rp500 jt. Kartu hijau kalau closing naik, merah kalau turun.</p>
      <button onClick={scan} disabled={jalan} style={{background:'#2563eb',color:'#fff',border:0,borderRadius:12,padding:'12px 22px',fontWeight:700}}>
        {jalan?'Scanning...':'Scan Semua'}
      </button>
      <div style={{marginTop:10,color:'#94a3b8'}}>{status}</div>

      <Bagian judul="Lonjakan Volume" ket="VS minimal 3x, nilai minimal Rp500 jt. Hijau dulu, merah di bawah." items={lonjak}
        extra={a=>`${fmt(a.ratioMed,1)}x median 20 hari`}/>
      <Bagian judul="ARA Watch" ket="Naik minimal 15%, dekat batas ARA." items={ara}
        extra={a=>`Sisa ${fmt(a.sisaAra,1)}% lagi ke ARA (${fmt(a.araLimit)})`}/>
      <Bagian judul="Saham Tidur Bangun" ket="Biasanya sepi, hari ini nilai transaksinya lonjak." items={tidur}
        extra={a=>`Biasanya ${nilai(a.med20ValJt)}`}/>
      <Bagian judul="Akumulasi 3 Hari" ket="Volume naik 3 hari berturut-turut vs median 20 hari." items={akum}
        extra={a=>a.r3.map(r=>fmt(r,1)+'x').join(' → ')}/>
      <Bagian judul="Uang Terbesar" ket="Nilai transaksi hari ini." items={uang}/>
      <Bagian judul="Naik Terbesar" ket="" items={naik}/>
      <Bagian judul="Turun Terbesar" ket="" items={turun}/>

      <p style={{color:'#64748b',fontStyle:'italic',marginTop:30}}>Bukan ajakan jual/beli, Cuma kasih kompas, kamu yang tentukan arahnya. DYOR!</p>
    </main>
  );
}
