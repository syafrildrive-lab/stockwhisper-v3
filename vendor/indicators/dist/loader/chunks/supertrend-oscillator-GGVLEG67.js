// src/community/supertrend-oscillator.ts
import {
  ta,
  str,
  color,
  Series,
  label,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  length: 10,
  mult: 2,
  smooth: 72,
  fixed: false,
  showLines: true,
  showLabels: true,
  showPercent: false
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 10, min: 1 },
  { id: "mult", type: "float", title: "mult", defval: 2, min: 1 },
  { id: "smooth", type: "int", title: "smooth", defval: 72, min: 1 },
  { id: "fixed", type: "bool", title: "Fixed Transparency", defval: false, group: "Misc" },
  { id: "showLines", type: "bool", title: "Show Lines", defval: true, group: "Misc" },
  { id: "showLabels", type: "bool", title: "Show Labels", defval: true, group: "Misc" },
  { id: "showPercent", type: "bool", title: "Show % False Signals", defval: false, group: "Misc" }
];
var GREEN = "#0cb51a";
var RED = "#ff1100";
var BLUE = "#2157f3";
var PURPLE = "#673ab7";
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Main Fixed", color: GREEN, lineWidth: 1, style: "area" },
  { id: "plot1", title: "Main Transp", color: GREEN, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Histogram", color: String(color.new("#808080", 40)), lineWidth: 1, style: "area" },
  { id: "plot3", title: "Signal", color: BLUE, lineWidth: 1 },
  { id: "plot4", title: "Plot", color: RED, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_80", price: 80, color: GRAY, linestyle: "dashed", linewidth: 1 },
  { id: "hline_minus80", price: -80, color: GRAY, linestyle: "dashed", linewidth: 1 }
];
var fillConfig = [
  { id: "fill_levels", plot1: "hline_80", plot2: "hline_minus80", color: String(color.new(BLUE, 90)), title: "Hlines Background" }
];
var metadata = {
  title: "[LUX] SuperTrend Oscillator",
  shortTitle: "SuperOsc [LuxAlgo]",
  overlay: false
};
var MAX_OBJECTS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : Number(v));
  const B = (s) => s.toArray().map((v) => Boolean(v));
  const S = (a) => Series.fromArray(bars, a);
  const upCol = [];
  const dnCol = [];
  for (let k = 0; k < 100; k++) {
    upCol.push(String(color.new(GREEN, 100 - k)));
    dnCol.push(String(color.new(RED, 100 - k)));
  }
  const atr = A(ta.atr(bars, cfg.length));
  const src = bars.map((b) => b.close);
  const upper = new Array(n).fill(NaN);
  const lower = new Array(n).fill(NaN);
  const spt = new Array(n).fill(NaN);
  const osc = new Array(n).fill(NaN);
  const ama = new Array(n).fill(NaN);
  let trend = NaN;
  for (let i = 0; i < n; i++) {
    const a = atr[i] * cfg.mult;
    const hl2 = (bars[i].high + bars[i].low) / 2;
    const up = hl2 + a;
    const dn = hl2 - a;
    const upPrev = i > 0 ? upper[i - 1] : NaN;
    const loPrev = i > 0 ? lower[i - 1] : NaN;
    const srcPrev = i > 0 ? src[i - 1] : NaN;
    upper[i] = lt(srcPrev, upPrev) ? Math.min(up, upPrev) : up;
    lower[i] = gt(srcPrev, loPrev) ? Math.max(dn, loPrev) : dn;
    trend = gt(src[i], upPrev) ? 1 : lt(src[i], loPrev) ? 0 : trend;
    spt[i] = trend * lower[i] + (1 - trend) * upper[i];
    const raw = (src[i] - spt[i]) / (upper[i] - lower[i]);
    osc[i] = Number.isNaN(raw) ? NaN : Math.max(Math.min(raw, 1), -1);
    const alpha = Math.pow(osc[i], 2) / cfg.length;
    const amaPrev = i > 0 ? ama[i - 1] : NaN;
    const next = amaPrev + alpha * (osc[i] - amaPrev);
    ama[i] = Number.isNaN(next) ? osc[i] : next;
  }
  const hist = A(ta.ema(S(osc.map((o, i) => o - ama[i])), cfg.smooth));
  const srcS = S(src);
  const sptS = S(spt);
  const cross = B(ta.cross(srcS, sptS));
  const crossOver = B(ta.crossover(srcS, sptS));
  const crossUnder = B(ta.crossunder(srcS, sptS));
  const time = (i) => bars[i].time;
  const plots = { plot0: [], plot1: [], plot2: [], plot3: [], plot4: [] };
  resetDrawings({ label: MAX_OBJECTS, line: MAX_OBJECTS });
  let x2 = NaN;
  let overSrc = NaN;
  let underSrc = NaN;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const o = osc[i];
    const t = time(i);
    const fixCss = gt(o, 0) ? GREEN : RED;
    const varCss = Number.isNaN(o) ? void 0 : gt(o, 0) ? upCol[Math.round(o * 99)] : dnCol[Math.round(-o * 99) || 0];
    const sigCss = gt(ama[i], 0) ? BLUE : PURPLE;
    plots.plot0.push({ time: t, value: cfg.fixed ? o * 100 : NaN, color: fixCss });
    plots.plot1.push({ time: t, value: cfg.fixed ? NaN : o * 100, ...varCss ? { color: varCss } : {} });
    plots.plot2.push({ time: t, value: hist[i] * 100 });
    plots.plot3.push({ time: t, value: ama[i] * 100, color: sigCss });
    const signChange = i > 0 ? Math.sign(o) - Math.sign(osc[i - 1]) : NaN;
    const sig = !Number.isNaN(signChange) && signChange !== 0 ? o * -100 : NaN;
    plots.plot4.push({ time: t, value: cfg.showLines ? sig : NaN, color: gt(o, 0) ? RED : GREEN });
    if (cross[i])
      x2 = i;
    if (crossOver[i])
      overSrc = src[i];
    if (crossUnder[i])
      underSrc = src[i];
    const falseBuy = lt(underSrc, overSrc);
    const falseSell = gt(overSrc, underSrc);
    if (cross[i]) {
      den += 1;
      if (falseBuy || falseSell)
        num += 1;
    }
    const per = num / den * 100;
    const last = i === n - 1;
    if (last && cfg.showLines) {
      line.new(x2, Math.sign(o) * -100, i, o * 100, "bar_index", "none", lt(o, 0) ? RED : GREEN);
    }
    if (cfg.showLabels) {
      if (crossOver[i]) {
        label.new(x2, -80, falseSell ? "\u274C" : "\u2714\uFE0F", "bar_index", "price", "#00000000", "label_up", GRAY, "normal", "center");
      }
      if (crossUnder[i]) {
        label.new(x2, 80, falseBuy ? "\u274C" : "\u2714\uFE0F", "bar_index", "price", "#00000000", "label_down", GRAY, "normal", "center");
      }
      if (last && cfg.showPercent) {
        label.new(i, o, "\u274C" + str.tostring(per, "#.##") + "%", "bar_index", "price", "#00000000", "label_left", GRAY, "normal", "left");
      }
    }
  }
  setDrawingBar(null);
  const T = (x) => time(x);
  const labels = label.all().filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    style: l.style,
    color: "#00000000",
    textColor: GRAY,
    size: "normal",
    textAlign: l.textalign === "left" ? "left" : "center"
  }));
  const lines = line.all().filter((l) => !Number.isNaN(l.x1) && !Number.isNaN(l.y1)).map((l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color)
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    hlines: [
      { value: 80, options: { color: GRAY, linestyle: "dashed", linewidth: 1 } },
      { value: -80, options: { color: GRAY, linestyle: "dashed", linewidth: 1 } }
    ],
    fills: [
      { plot1: "hline_80", plot2: "hline_minus80", options: { title: "Hlines Background", color: String(color.new(BLUE, 90)) } }
    ],
    labels,
    lines
  };
}
var SuperTrendOscillator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  SuperTrendOscillator,
  calculate,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
