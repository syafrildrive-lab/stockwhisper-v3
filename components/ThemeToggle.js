"use client";
// Tema disimpan di <html data-theme> + localStorage "sw-tema". Ikon diatur CSS, jadi tanpa state.
export function gantiTema(){
 const t=document.documentElement.dataset.theme==="light"?"dark":"light";
 document.documentElement.dataset.theme=t;
 try{localStorage.setItem("sw-tema",t);}catch(e){}
 document.querySelector('meta[name="theme-color"]')?.setAttribute("content",t==="light"?"#eef2ff":"#080d1a");
 window.dispatchEvent(new Event("sw-tema"));
}
export default function ThemeToggle(){
 const p={width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true};
 return <button type="button" className="temabtn" aria-label="Ganti mode gelap atau terang" onClick={gantiTema}>
  <svg {...p} className="bulan"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
  <svg {...p} className="matahari"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500 19 19M5 19l1.5-1.5M17.500 6.500 19 5"/></svg>
 </button>;
}
