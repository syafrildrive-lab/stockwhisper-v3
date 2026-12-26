import { loadIndicator } from "/assets/ind/loader.js";
import { IndicatorRenderer } from "/assets/ind/render.mjs";
const DAFTAR = [
  "ema",
  "sma",
  "bb",
  "ichimoku",
  "keltner",
  "donchian",
  "parabolic-sar",
  "supertrend",
  "williams-alligator",
  "envelope",
  "ma-cross",
  "ma-ribbon",
  "zigzag",
  "vwap",
  "hull-suite",
  "ssl-channel",
  "alpha-trend",
  "half-trend",
  "ut-bot",
  "chandelier-exit",
  "rsi",
  "macd",
  "stoch",
  "stoch-rsi",
  "adx",
  "atr",
  "cci",
  "mfi",
  "obv",
  "momentum",
  "roc",
  "williams-r",
  "awesome-oscillator",
  "dmi",
  "aroon",
  "vortex",
  "tsi",
  "squeeze-momentum",
  "wavetrend",
  "qqe-mod",
  "macd-4c",
  "rvol",
  "chaikin-mf",
  "bb-percent-b",
  "connors-rsi",
  "relative-volume-at-time"
];
let aktif = JSON.parse(localStorage.getItem("ind_aktif") || '["rsi"]');
let renderers = {}, lastCandles = null, jalan = 0, siap = false;
const nama = id => id.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
function simpan() { localStorage.setItem("ind_aktif", JSON.stringify(aktif)); }
function toolbar() {
  if (siap || typeof chart === "undefined" || !chart) return;
  siap = true;
  const parent = chart.chartElement().parentElement;
  parent.style.position = "relative";
  const btn = document.createElement("button");
  btn.textContent = "Indikator";
  btn.style.cssText = "position:absolute;top:6px;left:66px;z-index:5;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px 10px;font-size:12px;font-weight:700";
  const panel = document.createElement("div");
  panel.style.cssText = "position:absolute;top:36px;left:6px;z-index:6;width:min(260px,86vw);max-height:62%;overflow:auto;background:rgba(15,23,42,.97);border:1px solid #334155;border-radius:10px;padding:8px;display:none";
  panel.innerHTML = '<input placeholder="Cari indikator" style="width:100%;box-sizing:border-box;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;padding:7px;margin-bottom:6px">';
  const list = document.createElement("div");
  panel.appendChild(list);
  function gambarList(q) {
    list.innerHTML = "";
    DAFTAR.filter(id => !q || id.includes(q)).forEach(id => {
      const row = document.createElement("div");
      const on = aktif.includes(id);
      row.textContent = (on ? "\u2713 " : "") + nama(id);
      row.style.cssText = "padding:8px 6px;border-radius:6px;font-size:13px;cursor:pointer;color:" + (on ? "#00e676" : "#e2e8f0");
      row.onclick = () => {
        aktif = on ? aktif.filter(x => x !== id) : [...aktif, id];
        simpan(); gambarList(q);
        if (lastCandles) window.renderInd(lastCandles);
      };
      list.appendChild(row);
    });
  }
  gambarList("");
  panel.querySelector("input").oninput = e => gambarList(e.target.value.trim().toLowerCase());
  btn.onclick = () => { panel.style.display = panel.style.display === "none" ? "block" : "none"; };
  parent.appendChild(btn); parent.appendChild(panel);
}
window.renderInd = async function (candles) {
  lastCandles = candles;
  toolbar();
  const no = ++jalan;
  Object.values(renderers).forEach(r => { try { r.clear(); } catch(e){} });
  renderers = {};
  let pane = 1;
  for (const id of aktif) {
    try {
      const entry = await loadIndicator(id);
      if (!entry || no !== jalan) return;
      const result = entry.calculate(candles, {});
      const overlay = !!(result && result.metadata && result.metadata.overlay);
      const r = new IndicatorRenderer(chart, { paneIndex: overlay ? 0 : pane++ });
      r.render({ ...entry, overlay }, result, candles);
      renderers[id] = r;
    } catch (e) { console.log("IND GAGAL " + id + ": " + e.message); }
  }
};
