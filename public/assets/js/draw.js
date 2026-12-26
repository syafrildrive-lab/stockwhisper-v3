import { DrawingManager } from "/assets/draw/drawing.es.js";
let drawings = null, tickerNow = null, lastSave = "";
const TOOLS = [
  ["cursor", "✋", null],
  ["fibo", "Fib", "fib-retracement"],
  ["trend", "╱", "trend-line"],
  ["hline", "―", "horizontal-line"],
  ["kotak", "▭", "rectangle"],
];
function init() {
  if (drawings || typeof chart === "undefined" || !chart || !window.candleSeries) return;
  drawings = new DrawingManager(chart, candleSeries, {
    magnet: "weak", touchHitTolerance: 22,
    secondFingerPinch: true, tapMaxDuration: Infinity,
  });
  const parent = chart.chartElement().parentElement;
  parent.style.position = "relative";
  const bar = document.createElement("div");
  bar.style.cssText = "position:absolute;left:6px;top:44px;z-index:6;display:flex;flex-direction:column;gap:4px";
  TOOLS.forEach(([id, label, tool]) => {
    const b = document.createElement("button");
    b.textContent = label; b.title = id;
    b.style.cssText = "width:42px;height:38px;background:rgba(30,41,59,.92);color:#fff;border:1px solid #334155;border-radius:8px;font-size:13px;font-weight:700";
    b.onclick = () => {
      bar.querySelectorAll("button").forEach(x => x.style.background = "rgba(30,41,59,.92)");
      b.style.background = "#089981";
      try { drawings.setTool(tool); } catch(e) { alert("Alat gagal: " + e.message); }
    };
    bar.appendChild(b);
  });
  const del = document.createElement("button");
  del.textContent = "🗑";
  del.style.cssText = "width:42px;height:38px;background:rgba(127,29,29,.92);color:#fff;border:1px solid #7f1d1d;border-radius:8px;font-size:15px";
  del.onclick = () => {
    if (confirm("Hapus semua gambar " + (tickerNow || "") + "?")) {
      drawings.clear();
      localStorage.removeItem("draw_" + tickerNow);
      lastSave = drawings.exportJSON();
    }
  };
  bar.appendChild(del);
  parent.appendChild(bar);
}
setInterval(() => {
  init();
  if (!drawings) return;
  const t = window.currentTicker;
  if (t && t !== tickerNow) {
    tickerNow = t;
    try { drawings.importJSON(localStorage.getItem("draw_" + t) || "[]"); } catch(e) {}
    lastSave = drawings.exportJSON();
    return;
  }
  if (tickerNow) {
    const now = drawings.exportJSON();
    if (now !== lastSave) { lastSave = now; localStorage.setItem("draw_" + tickerNow, now); }
  }
}, 700);
