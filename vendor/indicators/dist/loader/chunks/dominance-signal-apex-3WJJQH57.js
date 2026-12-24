import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/dominance-signal-apex.ts
import {
  ta,
  getSourceSeries,
  color
} from "oakscriptjs";
var defaultInputs = {
  showShapes: true,
  bullColor: "#00ff0a",
  bearColor: "#ff0000",
  startAlpha: 100,
  endAlpha: 30,
  steps: 8,
  smootherLength: 21,
  bandMultiplier: 1,
  src: "close",
  length: 50
};
var SIGNALS = "Signals";
var BANDS = "Bands";
var HMA = "HMA Filter";
var inputConfig = [
  { id: "showShapes", type: "bool", title: "Show Markers", defval: true, group: SIGNALS, inline: "sig_vis", tooltip: "Toggle marker rendering." },
  { id: "bullColor", type: "color", title: "Bull", defval: "#00ff0a", group: SIGNALS, inline: "sig_col", tooltip: "Base color for bullish markers." },
  { id: "bearColor", type: "color", title: "Bear", defval: "#ff0000", group: SIGNALS, inline: "sig_col", tooltip: "Base color for bearish markers." },
  { id: "startAlpha", type: "int", title: "Start Alpha", defval: 100, min: 0, max: 100, group: SIGNALS, inline: "fade", tooltip: "0=opaque, 100=transparent at state start." },
  { id: "endAlpha", type: "int", title: "End Alpha", defval: 30, min: 0, max: 100, group: SIGNALS, inline: "fade", tooltip: "0=opaque, 100=transparent after fade." },
  { id: "steps", type: "int", title: "Steps", defval: 8, min: 1, max: 30, group: SIGNALS, inline: "fade", tooltip: "Bars to fade from start to end alpha." },
  { id: "smootherLength", type: "int", title: "Smoother Length", defval: 21, min: 2, group: BANDS, inline: "bands", tooltip: "Length for high/low smoothing." },
  { id: "bandMultiplier", type: "float", title: "Band Multiplier", defval: 1, min: 0, step: 0.1, group: BANDS, inline: "bands", tooltip: "Multiplier for band offset." },
  { id: "src", type: "source", title: "Source", defval: "close", group: HMA, inline: "hma", tooltip: "Input for Hull MA filter." },
  { id: "length", type: "int", title: "Length", defval: 50, min: 1, group: HMA, inline: "hma", tooltip: "Hull MA length." }
];
var plotConfig = [
  { id: "plot0", title: "HMA", color: String(color.new(color.lime, 50)), lineWidth: 4 }
];
var metadata = {
  title: "Dominance Signal Apex [CHE]]",
  shortTitle: "DomApex",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => isNaN(x) ? 0 : x;
function superSmoother2Pole(x, len) {
  const f = 1.414 * Math.PI / Math.max(len, 1);
  const a = Math.exp(-f);
  const c2 = 2 * a * Math.cos(f);
  const c3 = -a * a;
  const c1 = 1 - c2 - c3;
  const sm = new Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const x1 = i > 0 ? x[i - 1] : NaN;
    const sm1 = i > 0 ? sm[i - 1] : NaN;
    const sm2 = i > 1 ? sm[i - 2] : NaN;
    sm[i] = c1 * (x[i] + nz(x1)) * 0.5 + c2 * nz(sm1) + c3 * nz(sm2);
  }
  return sm;
}
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = bars.map((b) => b.close);
  const ss5 = superSmoother2Pole(close, 5);
  const ss8 = superSmoother2Pole(close, 8);
  const ss13 = superSmoother2Pole(close, 13);
  const ss21 = superSmoother2Pole(close, 21);
  const bullish = bars.map((_b, i) => lt(ss5[i], ss8[i]) && lt(ss8[i], ss13[i]) && lt(ss13[i], ss21[i]));
  const bearish = bars.map((_b, i) => gt(ss5[i], ss8[i]) && gt(ss8[i], ss13[i]) && gt(ss13[i], ss21[i]));
  const hma = A(ta.hma(getSourceSeries(bars, cfg.src), cfg.length));
  let stateBull = false;
  let stateBear = false;
  let bullCount = NaN;
  let bearCount = NaN;
  let haOpenPrev = NaN;
  let haClosePrev = NaN;
  const denom = Math.max(cfg.steps - 1, 1);
  const alphaOf = (count) => {
    if (isNaN(count))
      return 0;
    const t = Math.min(count - 1, cfg.steps - 1) / denom;
    const f = cfg.startAlpha + (cfg.endAlpha - cfg.startAlpha) * t;
    return Math.round(Math.max(0, Math.min(100, f)));
  };
  const plot0 = [];
  const markers = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const haClose = (b.open + b.high + b.low + b.close) / 4;
    const haOpen = isNaN(haOpenPrev) ? (b.open + b.close) / 2 : (haOpenPrev + haClosePrev) / 2;
    haOpenPrev = haOpen;
    haClosePrev = haClose;
    const haDelta = haClose - haOpen;
    const confirmed = barIsConfirmed(i);
    if (confirmed && gt(haDelta, 0)) {
      stateBull = true;
      stateBear = false;
    }
    if (confirmed && lt(haDelta, 0)) {
      stateBear = true;
      stateBull = false;
    }
    const bullish1 = i > 0 && bullish[i - 1];
    const bearish1 = i > 0 && bearish[i - 1];
    if (confirmed && stateBull && !bullish[i] && bullish1)
      stateBull = false;
    if (confirmed && stateBear && !bearish[i] && bearish1)
      stateBear = false;
    const hma1 = i > 0 ? hma[i - 1] : NaN;
    const isHmaUp = gt(hma[i], hma1);
    const isHmaDown = lt(hma[i], hma1);
    plot0.push({ time: b.time, value: hma[i], color: String(color.new(isHmaUp ? color.lime : color.red, 50)) });
    bullCount = stateBull ? isNaN(bullCount) ? 1 : bullCount + 1 : NaN;
    bearCount = stateBear ? isNaN(bearCount) ? 1 : bearCount + 1 : NaN;
    const bullAlpha = alphaOf(bullCount);
    const bearAlpha = alphaOf(bearCount);
    if (cfg.showShapes && stateBull && isHmaUp && bullAlpha < 100) {
      markers.push({ time: b.time, position: "belowBar", shape: "circle", color: String(color.new(cfg.bullColor, bullAlpha)), size: "tiny" });
    }
    if (cfg.showShapes && stateBear && isHmaDown && bearAlpha < 100) {
      markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: String(color.new(cfg.bearColor, bearAlpha)), size: "tiny" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers
  };
}
var DominanceSignalApex = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DominanceSignalApex,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
