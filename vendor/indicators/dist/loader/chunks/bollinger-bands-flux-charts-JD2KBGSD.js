import {
  tickerOf
} from "./chunk-H55OUSQC.js";

// src/community/bollinger-bands-flux-charts.ts
import {
  ta,
  color,
  Series,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  h: 6,
  repaint: false,
  shortPeriod: 20,
  shortStdev: 3,
  medPeriod: 75,
  medStdev: 4,
  longPeriod: 100,
  longStdev: 4.25,
  labelSrc: "Close",
  labels: true,
  plots: true,
  plotThickness: 2,
  bandsLvl1: true,
  bandsLvl2: true,
  palleteBear: "#FF5252",
  palleteBull: "#4CAF50",
  alpha1: 0.9,
  alpha2: 0.85,
  notifs: false
};
var G_SMOOTH = "smoothing";
var G_BOLL = "Bollinger Bands Settings (Short, Medium, Long)";
var G_GRAPH = "Plots and Labels";
var inputConfig = [
  {
    id: "h",
    type: "float",
    title: "Smoothing Factor",
    defval: 6,
    step: 0.5,
    group: G_SMOOTH,
    tooltip: "The bandwith(h) used in the kernel of the Nadaraya-Watson estimator function."
  },
  {
    id: "repaint",
    type: "bool",
    title: "Repaint Smoothing",
    defval: false,
    group: G_SMOOTH,
    tooltip: "This setting allows for repainting of the estimation"
  },
  { id: "shortPeriod", type: "int", title: "Period", defval: 20, inline: "short", group: G_BOLL },
  { id: "shortStdev", type: "float", title: "Deviation", defval: 3, inline: "short", group: G_BOLL },
  { id: "medPeriod", type: "int", title: "Period", defval: 75, inline: "med", group: G_BOLL },
  { id: "medStdev", type: "float", title: "Deviation", defval: 4, inline: "med", group: G_BOLL },
  { id: "longPeriod", type: "int", title: " Period", defval: 100, inline: "long", group: G_BOLL },
  { id: "longStdev", type: "float", title: "Deviation", defval: 4.25, inline: "long", group: G_BOLL },
  {
    id: "labelSrc",
    type: "string",
    title: "Label Source",
    defval: "Close",
    options: ["Pivots", "Close", "High/Low"],
    group: G_GRAPH,
    tooltip: "The source used to determine if price is outside of the Bollinger Bands. The Pivots setting has a four bar delay."
  },
  { id: "labels", type: "bool", title: "Labels", defval: true, inline: "label", group: G_GRAPH },
  { id: "plots", type: "bool", title: "Plot Lines", defval: true, group: G_GRAPH },
  { id: "plotThickness", type: "int", title: "Line Width", defval: 2, group: G_GRAPH },
  { id: "bandsLvl1", type: "bool", title: "Level 1 Bands", defval: true, inline: "bands", group: G_GRAPH },
  { id: "bandsLvl2", type: "bool", title: "Level 2 Bands", defval: true, inline: "bands", group: G_GRAPH },
  { id: "palleteBear", type: "color", title: "Bearish", defval: "#FF5252", inline: "theme", group: "Color Theme" },
  { id: "palleteBull", type: "color", title: "Bullish", defval: "#4CAF50", inline: "theme", group: "Color Theme" },
  { id: "alpha1", type: "float", title: "Transparency: Level 1 ", defval: 0.9, min: 0.1, max: 1, step: 0.1, inline: "alpha" },
  { id: "alpha2", type: "float", title: "Level 2", defval: 0.85, min: 0.1, max: 1, step: 0.1, inline: "alpha" },
  {
    id: "notifs",
    type: "bool",
    title: "Band Breaks",
    defval: false,
    group: "Notifications",
    tooltip: "Recieve notifications when price goes above or below the first level."
  }
];
var plotConfig = [
  { id: "plot0", title: "Smoothed Upper Band 1", color: "#FF5252", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Smoothed Lower Band 1", color: "#4CAF50", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Smoothed Upper Band 2", color: "#FF5252", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Smoothed Lower Band 2", color: "#4CAF50", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Smoothed Upper Band 3", color: "#FF5252", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Smoothed Lower Band 3", color: "#4CAF50", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Smoothed Upper Band 4", color: "#FF5252", lineWidth: 1, display: "none" },
  { id: "plot7", title: "Smoothed Lower Band 4", color: "#4CAF50", lineWidth: 1, display: "none" },
  { id: "plot8", title: "Upper Band", color: "#FF5252", lineWidth: 2 },
  { id: "plot9", title: "Lower Band", color: "#4CAF50", lineWidth: 2 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot2", title: "Upper Level 1", color: "rgba(255, 82, 82, 0.1)", visible: "bandsLvl1" },
  { id: "fill1", plot1: "plot1", plot2: "plot3", title: "Lower Level 1", color: "rgba(76, 175, 80, 0.1)", visible: "bandsLvl1" },
  { id: "fill2", plot1: "plot2", plot2: "plot4", title: "Upper Level 2", color: "rgba(255, 82, 82, 0.15)", visible: "bandsLvl2" },
  { id: "fill3", plot1: "plot3", plot2: "plot5", title: "Lower Level 2", color: "rgba(76, 175, 80, 0.15)", visible: "bandsLvl2" }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Upper Band Test", style: "triangledown", location: "absolute", color: "#FF5252", size: "tiny" },
  { id: "shape1", kind: "shape", title: "Lower Band Test", style: "triangleup", location: "absolute", color: "#4CAF50", size: "tiny" }
];
var drawingKinds = ["line"];
var hasAlertFunction = true;
var metadata = {
  title: "Bollinger Bands (Nadaraya Smoothed) | Flux Charts",
  shortTitle: "Bollinger Bands (Nadaraya Smoothed) | Flux Charts",
  overlay: true
};
var MAX_LINES = 500;
var N = 499;
var SENS = 4;
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var gauss = (x, h) => Math.exp(-1 * (x * x / (2 * (h * h))));
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { h, repaint } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const bear = cfg.palleteBear;
  const bull = cfg.palleteBull;
  const shade1Bear = String(color.new(bear, 100 * cfg.alpha1));
  const shade1Bull = String(color.new(bull, 100 * cfg.alpha1));
  const shade2Bear = String(color.new(bear, 100 * cfg.alpha2));
  const shade2Bull = String(color.new(bull, 100 * cfg.alpha2));
  const tpArr = bars.map((b) => (b.high + b.low + b.close) / 3);
  const tp = Series.fromArray(bars, tpArr);
  const bollingers = (len, factor) => {
    const basis = A(ta.sma(tp, len));
    const dev = A(ta.stdev(tp, len));
    return [basis.map((m, i) => m + factor * dev[i]), basis.map((m, i) => m - factor * dev[i])];
  };
  const [boluFirst, boldFirst] = bollingers(20, cfg.shortStdev);
  const [boluSecond, boldSecond] = bollingers(75, cfg.shortStdev);
  const [boluThird, boldThird] = bollingers(100, cfg.medStdev);
  const [boluFourth, boldFourth] = bollingers(100, cfg.longStdev);
  const gk = [];
  for (let i = 0; i <= N; i++)
    gk.push(gauss(i, h));
  let gkSum = 0;
  for (const w of gk)
    gkSum += w;
  const running = (src) => src.map((_, bar) => {
    if (repaint)
      return 0;
    let smoothed = 0;
    for (let i = N; i >= 0; i--) {
      const v = bar - i >= 0 ? src[bar - i] : NaN;
      smoothed += v * (gk[i] / gkSum);
    }
    return smoothed;
  });
  const smU1 = running(boluFirst);
  const smD1 = running(boldFirst);
  const smU2 = running(boluSecond);
  const smD2 = running(boldSecond);
  const smU3 = running(boluThird);
  const smD3 = running(boldThird);
  const smU4 = running(boluFourth);
  const smD4 = running(boldFourth);
  resetDrawings({ line: MAX_LINES });
  if (repaint && n > 0) {
    const last = n - 1;
    setDrawingBar(last, true);
    const nadaraya = (src, col) => {
      const smoothed = [];
      for (let i = 0; i <= 499; i++) {
        let sum = 0;
        const w = [];
        for (let y = 0; y <= 499; y++)
          w.push(gauss(y - i, h));
        let wSum = 0;
        for (const x of w)
          wSum += x;
        for (let y = 0; y <= 499; y++)
          sum += (last - y >= 0 ? src[last - y] : NaN) * (w[y] / wSum);
        smoothed.push(sum);
        if (i % 2 === 0 && i !== 0) {
          const x1 = last - (i - 1) >= 0 ? last - (i - 1) : NaN;
          const x2 = last - i >= 0 ? last - i : NaN;
          line.new(x1, smoothed[i - 1], x2, smoothed[i], "bar_index", void 0, col, void 0, 2);
        }
      }
    };
    nadaraya(boluFirst, bear);
    nadaraya(boldFirst, bull);
    setDrawingBar(null);
  }
  const spacing = A(ta.atr(bars, 300));
  const pivotHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), SENS, SENS));
  const pivotLow = A(ta.pivotlow(new Series(bars, (b) => b.low), SENS, SENS));
  const pivots = cfg.labelSrc === "Pivots";
  const upperSrc = pivots ? pivotHigh : cfg.labelSrc === "Close" ? bars.map((b) => b.close) : bars.map((b) => b.high);
  const lowerSrc = pivots ? pivotLow : cfg.labelSrc === "Close" ? bars.map((b) => b.close) : bars.map((b) => b.low);
  const offset = pivots ? SENS : 0;
  const markers = [];
  const alertCalls = [];
  const ticker = tickerOf(chart);
  for (let i = 0; i < n; i++) {
    const refU = i - offset >= 0 ? smU1[i - offset] : NaN;
    const refD = i - offset >= 0 ? smD1[i - offset] : NaN;
    const prevU = i > 0 ? upperSrc[i - 1] : NaN;
    const prevD = i > 0 ? lowerSrc[i - 1] : NaN;
    const up = upperSrc[i];
    const dn = lowerSrc[i];
    const upperTest = ge(up, refU) && (le(prevU, refU) || isNaN(prevU)) && !repaint ? up + spacing[i] * 1.01 : NaN;
    const lowerTest = le(dn, refD) && (ge(prevD, refD) || isNaN(prevU)) && !repaint ? dn - spacing[i] * 1.01 : NaN;
    const at = i - offset;
    if (cfg.labels && at >= 0) {
      if (!isNaN(upperTest)) {
        markers.push({
          id: "shape0",
          time: bars[at].time,
          position: "atPriceMiddle",
          price: upperTest,
          shape: "triangleDown",
          color: bear,
          size: "tiny"
        });
      }
      if (!isNaN(lowerTest)) {
        markers.push({
          id: "shape1",
          time: bars[at].time,
          position: "atPriceMiddle",
          price: lowerTest,
          shape: "triangleUp",
          color: bull,
          size: "tiny"
        });
      }
    }
    if (cfg.notifs) {
      const c = bars[i].close;
      if (gt(c, smU1[i])) {
        alertCalls.push({ time: bars[i].time, message: "Upper Band Crossed on " + ticker, freq: "once_per_bar_close" });
      } else if (lt(c, smD1[i])) {
        alertCalls.push({ time: bars[i].time, message: "Lower Band Crossed on " + ticker, freq: "once_per_bar_close" });
      }
    }
  }
  const pts = (values, col) => values.map((v, i) => ({ time: bars[i].time, value: Number.isFinite(v) ? v : NaN, ...col ? { color: col } : {} }));
  const shown = !repaint && cfg.plots;
  const plots = {
    plot0: pts(smU1),
    plot1: pts(smD1),
    plot2: pts(smU2),
    plot3: pts(smD2),
    plot4: pts(smU3),
    plot5: pts(smD3),
    plot6: pts(smU4),
    plot7: pts(smD4),
    plot8: pts(shown ? smU1 : smU1.map(() => NaN), bear),
    plot9: pts(shown ? smD1 : smD1.map(() => NaN), bull)
  };
  const fill = (id, plot1, plot2, title, col) => ({ id, plot1, plot2, options: { title, color: col }, colors: bars.map(() => col) });
  const fills = [];
  if (cfg.bandsLvl1) {
    fills.push(fill("fill0", "plot0", "plot2", "Upper Level 1", shade1Bear));
    fills.push(fill("fill1", "plot1", "plot3", "Lower Level 1", shade1Bull));
  }
  if (cfg.bandsLvl2) {
    fills.push(fill("fill2", "plot2", "plot4", "Upper Level 2", shade2Bear));
    fills.push(fill("fill3", "plot3", "plot5", "Lower Level 2", shade2Bull));
  }
  const t = (x) => bars[x].time;
  const lines = line.all().filter((l) => !isNaN(l.x1) && !isNaN(l.x2) && !isNaN(l.y1) && !isNaN(l.y2)).map((l) => ({ time1: t(l.x1), price1: l.y1, time2: t(l.x2), price2: l.y2, color: String(l.color), width: 2 }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills,
    markers,
    lines,
    alertCalls
  };
}
var BollingerBandsFluxCharts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  drawingKinds,
  hasAlertFunction
};
export {
  BollingerBandsFluxCharts,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
