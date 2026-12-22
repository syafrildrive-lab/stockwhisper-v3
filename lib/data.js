// DATA CONTOH. Nanti diganti hasil /api/scan, bentuknya tetap sama.
export const STOCKS=[
 {ticker:"BBCA",nama:"Bank Central Asia",price:9425,chg:1.34,value:8.42e11,rsi:58,volx:1.4,skor:72,badge:["trend","uang"]},
 {ticker:"BBRI",nama:"Bank Rakyat Indonesia",price:4380,chg:0.92,value:6.15e11,rsi:55,volx:1.2,skor:66,badge:["trend","uang"]},
 {ticker:"BMRI",nama:"Bank Mandiri",price:5125,chg:-0.48,value:4.87e11,rsi:49,volx:0.9,skor:52,badge:["uang"]},
 {ticker:"ANTM",nama:"Aneka Tambang",price:2680,chg:4.69,value:9.36e11,rsi:67,volx:3.8,skor:91,badge:["spike","breakout","akum3","uang","naik"]},
 {ticker:"BRMS",nama:"Bumi Resources Minerals",price:486,chg:6.59,value:5.24e11,rsi:71,volx:5.2,skor:94,badge:["spike","breakout","ara","naik"]},
 {ticker:"BUMI",nama:"Bumi Resources",price:178,chg:3.49,value:3.98e11,rsi:63,volx:2.6,skor:78,badge:["spike","akum3","tidur"]},
 {ticker:"DEWA",nama:"Darma Henwa",price:264,chg:8.20,value:2.71e11,rsi:74,volx:6.4,skor:89,badge:["spike","ara","naik","tidur"]},
 {ticker:"MDKA",nama:"Merdeka Copper Gold",price:2340,chg:2.19,value:1.86e11,rsi:60,volx:1.9,skor:74,badge:["earlyakum","trend"]},
 {ticker:"ADRO",nama:"Adaro Energy",price:2890,chg:-1.70,value:2.34e11,rsi:44,volx:1.1,skor:48,badge:["turun"]},
 {ticker:"TLKM",nama:"Telkom Indonesia",price:2740,chg:0.74,value:3.12e11,rsi:52,volx:1.0,skor:57,badge:["uang"]},
 {ticker:"ASII",nama:"Astra International",price:4950,chg:-2.37,value:2.95e11,rsi:41,volx:1.6,skor:39,badge:["turun","reversal"]},
 {ticker:"GOTO",nama:"GoTo Gojek Tokopedia",price:72,chg:5.88,value:4.45e11,rsi:66,volx:3.1,skor:82,badge:["spike","tidur","naik"]},
 {ticker:"AMRT",nama:"Sumber Alfaria Trijaya",price:2810,chg:1.08,value:1.24e11,rsi:57,volx:1.3,skor:69,badge:["pullback","trend"]},
 {ticker:"ICBP",nama:"Indofood CBP",price:11275,chg:0.45,value:9.8e10,rsi:54,volx:0.8,skor:61,badge:["pullback"]},
 {ticker:"EXCL",nama:"XL Axiata",price:2380,chg:2.58,value:1.57e11,rsi:62,volx:2.2,skor:76,badge:["earlyakum","akum3","breakout"]},
 {ticker:"PGAS",nama:"Perusahaan Gas Negara",price:1645,chg:-3.24,value:1.91e11,rsi:38,volx:2.4,skor:34,badge:["turun","reversal"]},
 {ticker:"INCO",nama:"Vale Indonesia",price:3680,chg:1.66,value:8.6e10,rsi:59,volx:1.7,skor:70,badge:["earlytrend","trend"]},
 {ticker:"CPIN",nama:"Charoen Pokphand",price:4720,chg:0.64,value:7.4e10,rsi:53,volx:1.1,skor:63,badge:["multibagger"]},
 {ticker:"KLBF",nama:"Kalbe Farma",price:1545,chg:-0.64,value:6.9e10,rsi:47,volx:0.7,skor:50,badge:["pullback"]},
 {ticker:"PWON",nama:"Pakuwon Jati",price:412,chg:2.99,value:1.08e11,rsi:64,volx:2.8,skor:80,badge:["spike","earlyakum","akum3"]},
];
export const SCREENERS=[
 {id:"spike",nama:"Spike Volume",grup:"Momentum",aturan:"Volume hari ini vs rata-rata 20 hari",label:s=>s.volx.toFixed(1)+"x vol"},
 {id:"breakout",nama:"Breakout",grup:"Momentum",aturan:"Harga tembus high 20 hari + volume",label:s=>"vol "+s.volx.toFixed(1)+"x"},
 {id:"ara",nama:"ARA Watch",grup:"Momentum",aturan:"Mendekati batas ARA + volume meledak",label:s=>"+"+s.chg.toFixed(1)+"%"},
 {id:"naik",nama:"Naik Terbesar",grup:"Momentum",aturan:"Kenaikan % tertinggi hari ini",label:s=>"+"+s.chg.toFixed(2)+"%"},
 {id:"earlyakum",nama:"Early Akumulasi",grup:"Akumulasi",aturan:"Volume naik pelan, harga belum jalan",label:s=>"vol "+s.volx.toFixed(1)+"x"},
 {id:"akum3",nama:"Akumulasi 3 Hari",grup:"Akumulasi",aturan:"Volume naik 3 hari berturut, harga terjaga",label:()=>"3 hari"},
 {id:"tidur",nama:"Saham Tidur Bangun",grup:"Akumulasi",aturan:"Nilai transaksi meledak dari median 20 hari",label:s=>"vol "+s.volx.toFixed(1)+"x"},
 {id:"uang",nama:"Uang Terbesar",grup:"Akumulasi",aturan:"Nilai transaksi terbesar hari ini",label:s=>"Rp"+(s.value/1e9).toFixed(0)+" M"},
 {id:"trend",nama:"Trend Kuat",grup:"Trend",aturan:"Harga di atas EMA20/50, RSI sehat",label:s=>"RSI "+s.rsi},
 {id:"pullback",nama:"Pullback Sehat",grup:"Trend",aturan:"Trend naik, koreksi ke area EMA20",label:s=>"RSI "+s.rsi},
 {id:"earlytrend",nama:"Early Trend",grup:"Trend",aturan:"EMA20 baru cross EMA50",label:s=>"RSI "+s.rsi},
 {id:"reversal",nama:"Early Reversal",grup:"Trend",aturan:"RSI oversold mulai berbalik",label:s=>"RSI "+s.rsi},
 {id:"multibagger",nama:"Multibagger",grup:"Trend",aturan:"Base panjang, fundamental + teknikal",label:s=>"skor "+s.skor},
 {id:"turun",nama:"Turun Terbesar",grup:"Waspada",aturan:"Penurunan % terdalam hari ini",label:s=>s.chg.toFixed(2)+"%"},
];
export const byId=id=>SCREENERS.find(s=>s.id===id);
export const anggota=id=>STOCKS.filter(s=>s.badge.includes(id)).sort((a,b)=>b.skor-a.skor);
export const rp=n=>"Rp"+n.toLocaleString("id-ID");
export const pct=n=>(n>0?"+":"")+n.toFixed(2)+"%";
export const cls=n=>n>0?"up":n<0?"down":"flat";