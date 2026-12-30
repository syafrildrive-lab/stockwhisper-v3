import "./globals.css";
import Nav,{Topbar} from "@/components/Nav";
export const viewport={width:"device-width",initialScale:1,themeColor:"#080d1a"};
export const metadata={title:"StockWhisper",description:"Radar screener saham IDX"};
export default function RootLayout({children}){
 return <html lang="id" data-theme="dark"><body>
  <div className="shell"><Nav/><div className="content"><Topbar/><main className="main">{children}
  <footer className="foot">Bukan ajakan jual/beli, cuma kasih kompas, kamu yang tentukan arahnya. DYOR!</footer>
  </main></div></div></body></html>;
}
