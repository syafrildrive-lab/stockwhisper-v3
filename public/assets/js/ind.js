import { loadIndicator } from "/assets/ind/loader.js";
import { IndicatorRenderer } from "/assets/ind/render.mjs";
let renderer = null, jalan = 0;
window.renderInd = async function (candles) {
  const no = ++jalan;
  try {
    if (renderer) { renderer.clear(); renderer = null; }
    const entry = await loadIndicator("rsi");
    if (!entry || no !== jalan) return;
    const result = entry.calculate(candles, {});
    const overlay = !!(result && result.metadata && result.metadata.overlay);
    renderer = new IndicatorRenderer(chart, { paneIndex: overlay ? 0 : 1 });
    renderer.render({ ...entry, overlay }, result, candles);
    console.log("IND OK rsi overlay=" + overlay);
  } catch (e) {
    console.log("IND GAGAL: " + e.message);
    const d = document.createElement("div");
    d.textContent = "Indikator gagal: " + e.message;
    d.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99;background:#7f1d1d;color:#fff;padding:6px 10px;border-radius:8px;font-size:12px";
    document.body.appendChild(d);
  }
};
