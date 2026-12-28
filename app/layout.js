import "./globals.css";
import Nav,{Topbar} from "@/components/Nav";
export const viewport={width:"device-width",initialScale:1};
export const metadata={title:"StockWhisper",description:"Radar screener saham IDX"};
export default function RootLayout({children}){
 return <html lang="id" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('sw-theme')||'dark'}catch(e){}"}}/></head><body>
  <div className="shell"><Nav/><div className="content"><Topbar/><main className="main">{children}
  <footer className="foot">Bukan ajakan jual/beli, cuma kasih kompas, kamu yang tentukan arahnya. DYOR!</footer>
  </main></div></div></body></html>;
}
