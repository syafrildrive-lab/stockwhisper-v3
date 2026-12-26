// src/community/lowess.ts
import {
  ta,
  math,
  str,
  color,
  callsite,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 30,
  leftBars: 5,
  showCount: false,
  gaussianPlot: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 30, min: 1, group: "LOWESS (Locally Weighted Scatterplot Smoothing)" },
  { id: "leftBars", type: "int", title: "Length", defval: 5, group: "Pivots" },
  { id: "showCount", type: "bool", title: "Count Breaks", defval: false, group: "===" },
  { id: "gaussianPlot", type: "bool", title: "Gaussian Scatterplot", defval: false }
];
var COL_UP = "#60befd";
var COL_DN = "#ab61ff";
var plotConfig = [
  { id: "plot0", title: "Gaussian Moving Average", color: "#2962ff", lineWidth: 1, style: "cross" },
  { id: "plot1", title: "Gaussian Moving Average", color: COL_UP, lineWidth: 1 },
  { id: "plot2", title: "Gaussian Moving Average", color: String(color.new(COL_UP, 80)), lineWidth: 5 }
];
var metadata = {
  title: "LOWESS (Locally Weighted Scatterplot Smoothing) [ChartPrime]",
  shortTitle: "Lowess & GaussianMA [ChartPrime]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var truthy = (v) => !isNaN(v) && v !== 0;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = cfg.length;
  const leftBars = cfg.leftBars;
  const rightBars = leftBars - 2;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const close = bars.map((b) => b.close);
  const closeS = new Series(bars, (b) => b.close);
  const ph = A(ta.pivothigh(new Series(bars, (b) => b.high), leftBars, rightBars));
  const pl = A(ta.pivotlow(new Series(bars, (b) => b.low), leftBars, rightBars));
  const atr = A(ta.atr(bars, length));
  const sd = A(ta.stdev(closeS, length));
  const hiEnd = [];
  const loEnd = [];
  const gma = [];
  const pastOf = (x, k, i) => i - k >= 0 ? x[i - k] : NaN;
  for (let t = 0; t < n; t++) {
    const sigma = (atr[t] + sd[t]) / 2;
    let g = 0;
    let sumW = 0;
    let hi = NaN;
    let lo = NaN;
    for (let i = 0; i < length; i++) {
      const c = pastOf(close, i, t);
      if (!isNaN(c)) {
        hi = isNaN(hi) ? c : Math.max(hi, c);
        lo = isNaN(lo) ? c : Math.min(lo, c);
      }
      const weight = Math.exp(-Math.pow((i - (length - 1)) / (2 * sigma), 2) / 2);
      const hiPast = i === 0 ? hi : pastOf(hiEnd, i, t);
      const loPast = i === 0 ? lo : pastOf(loEnd, i, t);
      const value = Math.max(hiPast, hi) + Math.min(loPast, lo);
      g = g + value * weight;
      sumW += weight;
    }
    hiEnd.push(hi);
    loEnd.push(lo);
    gma.push(g / sumW / 2);
  }
  const smoothed = [];
  for (let t = 0; t < n; t++) {
    let sumW = 0;
    let sumWX = 0;
    let sumWY = 0;
    for (let i = 0; i < 10; i++) {
      const w = Math.pow(1 - Math.pow(i / 10, 3), 3);
      sumW += w;
      sumWX += w * i;
      sumWY += w * pastOf(gma, i, t);
    }
    const a = sumWY / sumW;
    const b = sumWX / sumW;
    smoothed.push(a + b / (10 - 1) / 2e3);
  }
  const smoothedColor = smoothed.map((s, i) => {
    const s2 = pastOf(smoothed, 2, i);
    return gt(s, s2) ? COL_UP : le(s, s2) ? COL_DN : null;
  });
  resetDrawings({ line: 500, label: 500 });
  const lineH = varDrawing();
  const lineL = varDrawing();
  const lblH = varDrawing();
  const lblL = varDrawing();
  let countUp = 0;
  let countDn = 0;
  const crossH = callsite.crossover();
  const crossL = callsite.crossunder();
  const trendUp = callsite.crossover();
  const trendDn = callsite.crossunder();
  const markers = [];
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const sc = smoothedColor[i];
    const random1 = math.random(0, 255);
    const gmaColor = String(color.rgb(random1, random1, random1));
    plot0.push({ time: b.time, value: fin(gma[i]), color: i % 4 === 0 && cfg.gaussianPlot ? gmaColor : "transparent" });
    plot1.push({ time: b.time, value: fin(smoothed[i]), color: sc ?? "transparent" });
    plot2.push({ time: b.time, value: fin(smoothed[i]), color: String(color.new(sc ?? NaN, 80)) });
    if (sc === COL_UP && truthy(ph[i])) {
      const hi = bars[i - rightBars].high;
      lineH.value = line.new(i - rightBars, hi, i - rightBars, hi);
      lblH.value = label.new(NaN, hi, "\u2B25", "bar_index", "price", "#00000000", void 0, COL_UP, "large");
    }
    const yH = lineH.value ? line.get_y1(lineH.value) : NaN;
    if (crossH(b.close, yH)) {
      countDn = 0;
      countUp += 1;
      line.set_x2(lineH.value, i);
      line.set_color(lineH.value, String(color.new(COL_UP, 30)));
      const lb = lblH.value;
      label.set_x(lb, i);
      if (!cfg.showCount)
        label.set_style(lb, "label_center");
      if (cfg.showCount) {
        label.set_y(lb, b.high);
        label.set_size(lb, "normal");
        label.set_style(lb, "label_down");
        label.set_text(lb, str.tostring(countUp));
      }
      lineH.value = void 0;
    }
    if (sc === COL_DN && truthy(pl[i])) {
      const lo = bars[i - rightBars].low;
      lineL.value = line.new(i - rightBars, lo, i - rightBars, lo);
      lblL.value = label.new(NaN, lo, "\u2B25", "bar_index", "price", "#00000000", void 0, COL_DN, "large");
    }
    const yL = lineL.value ? line.get_y1(lineL.value) : NaN;
    if (crossL(b.close, yL)) {
      countUp = 0;
      countDn += 1;
      line.set_x2(lineL.value, i);
      line.set_color(lineL.value, String(color.new(COL_DN, 30)));
      const lb = lblL.value;
      label.set_x(lb, i);
      if (!cfg.showCount)
        label.set_style(lb, "label_center");
      if (cfg.showCount) {
        label.set_y(lb, b.low);
        label.set_size(lb, "normal");
        label.set_style(lb, "label_up");
        label.set_text(lb, str.tostring(countDn));
      }
      lineL.value = void 0;
    }
    const s2 = pastOf(smoothed, 2, i);
    const up = trendUp(smoothed[i], s2);
    const dn = up ? false : trendDn(smoothed[i], s2);
    if ((up || dn) && Number.isFinite(smoothed[i])) {
      markers.push({ time: b.time, position: "atPriceMiddle", price: smoothed[i], shape: "diamond", color: up ? COL_UP : COL_DN, size: "tiny" });
    }
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    markers,
    lines: drawn.lines ?? [],
    labels: drawn.labels ?? []
  };
}
var Lowess = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  Lowess,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
