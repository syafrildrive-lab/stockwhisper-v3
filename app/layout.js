import "./globals.css";
import TickerGlobal from "@/components/TickerGlobal";
import {Inter} from "next/font/google";
import Nav,{Topbar} from "@/components/Nav";
const inter=Inter({subsets:["latin"],display:"swap",variable:"--font-inter",fallback:["system-ui","-apple-system","Segoe UI","Roboto","sans-serif"]});
// Dijalankan sebelum halaman digambar, supaya tema tidak berkedip.
const TEMA=`try{if(localStorage.getItem("sw-tema")==="light"){document.documentElement.dataset.theme="light";document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#eef2ff")}}catch(e){}`;
export const viewport={width:"device-width",initialScale:1,themeColor:"#080d1a"};
export const metadata={title:"StockWhisper",description:"Radar screener saham IDX"};
export default function RootLayout({children}){
 return <html lang="id" data-theme="dark" className={inter.variable} suppressHydrationWarning><body>
  <script dangerouslySetInnerHTML={{__html:TEMA}}/>
  <div className="shell"><Nav/><div className="content"><Topbar/><TickerGlobal/><main className="main">{children}
  <footer className="foot">Bukan ajakan jual/beli, cuma kasih kompas, kamu yang tentukan arahnya. DYOR!</footer>
  </main></div></div></body></html>;
}
