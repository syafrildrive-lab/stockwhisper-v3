// src/community/trend-pro.ts
import { ta, Series, getSourceSeries, callsite } from "oakscriptjs";
var defaultInputs = {
  length: 39,
  offset: -9,
  src: "hlc3",
  lengthCAzul: 45,
  kAzul: 9,
  showCandles: true,
  lengthC: 55,
  k: 11,
  calcP: 9,
  atrFactor: 1,
  start: 1,
  end: 12,
  showRefs: true,
  showls: true,
  thresL: 4,
  thresS: -4,
  longcol: "#00DD00",
  shortcol: "#FF0A0A",
  lineW: 5,
  onchart: true,
  paintCandles: false,
  bgCol: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 39 },
  { id: "offset", type: "int", title: "Offset", defval: -9 },
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "lengthCAzul", type: "int", title: "HMA Length", defval: 45, min: 2 },
  { id: "kAzul", type: "float", title: "Phase Compensation", defval: 9, step: 1 },
  { id: "showCandles", type: "bool", title: "Show candles", defval: true },
  { id: "lengthC", type: "int", title: "HMA Length", defval: 55, min: 2 },
  { id: "k", type: "float", title: "Phase Compensation", defval: 11, step: 1 },
  { id: "calcP", type: "int", title: "Average True Range Period", defval: 9, group: "Core Calculation Settings" },
  { id: "atrFactor", type: "float", title: "Factor", defval: 1, step: 0.1, group: "Core Calculation Settings" },
  { id: "start", type: "int", title: "For Loop Start", defval: 1, group: "Core Calculation Settings" },
  { id: "end", type: "int", title: "End", defval: 12, max: 50, group: "Core Calculation Settings" },
  { id: "showRefs", type: "bool", title: "Show Reference Lines", defval: true, group: "Signals Settings" },
  { id: "showls", type: "bool", title: "Show Long and Short Signals On Chart?", defval: true, group: "Signals Settings" },
  { id: "thresL", type: "int", title: "Long Threshold", defval: 4, group: "Signals Settings" },
  { id: "thresS", type: "int", title: "Short Threshold", defval: -4, group: "Signals Settings" },
  { id: "longcol", type: "color", title: "Long Color", defval: "#00DD00", group: "Plotting and Coloring" },
  { id: "shortcol", type: "color", title: "Short Color", defval: "#FF0A0A", group: "Plotting and Coloring" },
  { id: "lineW", type: "int", title: "Line Width", defval: 5, group: "Plotting and Coloring" },
  { id: "onchart", type: "bool", title: "Show On Chart?", defval: true, group: "Plotting and Coloring" },
  { id: "paintCandles", type: "bool", title: "Paint Candles to Trend?", defval: false, group: "Plotting and Coloring" },
  { id: "bgCol", type: "bool", title: "Background Color?", defval: false, group: "Plotting and Coloring" }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candles", title: "Trend Candles" }
];
var metadata = {
  title: "Trend-Pro + Z",
  shortTitle: "Trend-Pro + Z",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var GREEN = "rgb(8, 166, 0)";
var RED = "rgb(210, 0, 0)";
var GREY = "rgb(110, 110, 110)";
var TEXT = "rgb(0, 0, 0)";
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const lsma = A(ta.linreg(getSourceSeries(bars, cfg.src), cfg.length, cfg.offset));
  const hma = A(ta.hma(getSourceSeries(bars, "hlc3"), cfg.lengthCAzul));
  const pseudo = hma.map((h, i) => i > 0 ? h + cfg.kAzul * (h - hma[i - 1]) : NaN);
  const finalAzul = A(ta.ema(Series.fromArray(bars, pseudo), Math.round(Math.sqrt(cfg.lengthCAzul))));
  const atr = A(ta.atr(bars, cfg.calcP));
  const step = cfg.start <= cfg.end ? 1 : -1;
  const lookbacks = [];
  for (let k = cfg.start; step > 0 ? k <= cfg.end : k >= cfg.end; k += step)
    lookbacks.push(k);
  const crossunder = callsite.crossunder();
  const trail = new Array(n);
  const candles = [];
  const markers = [];
  let signal = 1;
  let prevSignal = NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const isUp = gt(finalAzul[i], i > 0 ? finalAzul[i - 1] : NaN);
    const isDown = lt(finalAzul[i], i > 0 ? finalAzul[i - 1] : NaN);
    const aboveGMA = gt(b.close, lsma[i]);
    const belowGMA = lt(b.close, lsma[i]);
    const candleColor = isUp && aboveGMA ? GREEN : isDown && belowGMA ? RED : isUp || isDown ? GREY : null;
    if (cfg.showCandles) {
      const c = candleColor ?? "transparent";
      candles.push({ time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: c, wickColor: c, borderColor: c });
    }
    const band = atr[i] * cfg.atrFactor;
    let trailS = i > 0 && !isNaN(trail[i - 1]) ? trail[i - 1] : b.close;
    const up = b.close + band;
    const dn = b.close - band;
    if (gt(dn, trailS))
      trailS = dn;
    if (lt(up, trailS))
      trailS = up;
    trail[i] = trailS;
    let score = 0;
    for (const k of lookbacks)
      score += gt(trailS, i - k >= 0 ? trail[i - k] : NaN) ? 1 : -1;
    const longCond = gt(score, cfg.thresL);
    const shortCond = crossunder(score, cfg.thresS);
    if (longCond && !shortCond)
      signal = 1;
    else if (shortCond)
      signal = -1;
    if (signal === 1 && prevSignal === -1 && aboveGMA) {
      markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: cfg.longcol, text: "LONG", textColor: TEXT, size: "tiny", forceOverlay: true });
    }
    if (signal === -1 && prevSignal === 1 && belowGMA) {
      markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: cfg.shortcol, text: "SHORT", textColor: TEXT, size: "tiny", forceOverlay: true });
    }
    prevSignal = signal;
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    plotCandles: cfg.showCandles ? { candles } : {}
  };
}
var TrendPro = { calculate, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  TrendPro,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
