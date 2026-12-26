import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/crosby-ratio-quantumresearch.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Classic2",
  length: 30,
  upperThreshold: 18,
  lowerThreshold: -15,
  showBgcolor: true
};
var MODES = ["Classic", "Classic2", "Classic3", "Classic4", "Classic5", "Classic6", "Classic7", "Classic8"];
var inputConfig = [
  { id: "colMode", type: "string", title: "Color mode", defval: "Classic2", options: MODES, group: "Visual | \u{1D64C}\u{1D66A}\u{1D656}\u{1D663}\u{1D669}\u{1D66A}\u{1D662}\u{1D64D}\u{1D65A}\u{1D668}\u{1D65A}\u{1D656}\u{1D667}\u{1D658}\u{1D65D}" },
  { id: "length", type: "int", title: "Length", defval: 30, min: 1, group: "Settings" },
  { id: "upperThreshold", type: "float", title: "Upper Threshold", defval: 18, group: "Thresholds" },
  { id: "lowerThreshold", type: "float", title: "Lower Threshold", defval: -15, group: "Thresholds" },
  { id: "showBgcolor", type: "bool", title: "Show Background Color", defval: true, group: "Plot" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Zone Bottom", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot1", title: "Upper Zone Top", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot2", title: "Lower Zone Top", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Lower Zone Bottom", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot4", title: "Crosby Ratio", color: "#10cab8", lineWidth: 2 }
];
var metadata = {
  title: "Crosby Ratio | QuantumResearch ",
  shortTitle: "Crosby Ratio | QuantumResearch ",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var NA_COLOR = "#00000000";
function modeColors(mode) {
  switch (mode) {
    case "Classic":
      return [color.rgb(0, 255, 187), color.rgb(255, 0, 157)];
    case "Classic2":
      return ["#10cab8", color.blue];
    case "Classic3":
      return ["#5ffae0", "#c22ed0"];
    case "Classic4":
      return ["#ffbb00", "#770737"];
    case "Classic5":
      return ["#9618f7", "#ff0078"];
    case "Classic6":
      return ["#dee2e6", "#495057"];
    case "Classic7":
      return ["#049ef7", color.white];
    case "Classic8":
      return ["#00ffdd", "#ff0095"];
    default:
      throw new Error(`Unknown color mode ${String(mode)}`);
  }
}
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { length } = cfg;
  const [colUp1, colDn1] = modeColors(cfg.colMode);
  const atr = ta.atr(bars, length).toArray().map((v) => v ?? NaN);
  const haClose = bars.map((b) => (b.open + b.low + b.close + b.high) / 4);
  const hclose = haClose.map((v, i) => barIsConfirmed(i) ? v : i > 0 ? haClose[i - 1] : NaN);
  const smooth = hclose.map((_v, i) => i >= 4 ? (hclose[i] + hclose[i - 1] + hclose[i - 2] + hclose[i - 3] + hclose[i - 4]) / 5 : NaN);
  const ma = ta.sma(Series.fromArray(bars, smooth), length).toArray().map((v) => v ?? NaN);
  let angle = 0;
  const crosby = new Array(n);
  for (let i = 0; i < n; i++) {
    const height = i > 0 ? ma[i] - ma[i - 1] : NaN;
    const y = 100 * height;
    const x = length * atr[i];
    if (gt(x, 0))
      angle = Math.atan(y / x);
    else if (lt(x, 0) && ge(y, 0))
      angle = Math.atan(y / x) + Math.PI;
    else if (lt(x, 0) && lt(y, 0))
      angle = Math.atan(y / x) - Math.PI;
    else if (eq(x, 0) && gt(y, 0))
      angle = Math.PI / 2;
    else if (eq(x, 0) && lt(y, 0))
      angle = -Math.PI / 2;
    crosby[i] = angle * 180 / (2 * Math.PI);
  }
  const P = (v) => bars.map((b) => ({ time: b.time, value: v }));
  const plot4 = bars.map((b, i) => {
    const c2 = crosby[i];
    const col = gt(c2, 0) ? color.from_gradient(c2, 0, 3, NA_COLOR, colUp1) : color.from_gradient(c2, -3, 0, colDn1, NA_COLOR);
    return { time: b.time, value: c2, color: String(col) };
  });
  const bgColors = [];
  if (cfg.showBgcolor) {
    for (let i = 0; i < n; i++) {
      const c2 = gt(crosby[i], 18) ? colUp1 : lt(crosby[i], -15) ? colDn1 : null;
      if (c2)
        bgColors.push({ time: bars[i].time, color: c2, forceOverlay: true });
    }
  }
  const fillUp = String(color.new(colUp1, 75));
  const fillDn = String(color.new(colDn1, 75));
  const k = (v) => new Array(n).fill(v);
  const c = (v) => new Array(n).fill(v);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: P(13.464),
      plot1: P(20.285),
      plot2: P(-9.472),
      plot3: P(-18.25),
      plot4
    },
    hlines: [{ value: 0, options: { title: "Zero Line", color: String(color.new("#917373", 59)), linestyle: "dashed" } }],
    fills: [
      // fill(h1, h2, 20.285, 13.464, na, color.new(col_up1, 75))
      {
        plot1: "plot0",
        plot2: "plot1",
        gradient: { topValue: k(20.285), bottomValue: k(13.464), topColor: c("transparent"), bottomColor: c(fillUp) }
      },
      // fill(h3, h4, -9.472, -18.250, color.new(col_dn1, 75), na)
      {
        plot1: "plot2",
        plot2: "plot3",
        gradient: { topValue: k(-9.472), bottomValue: k(-18.25), topColor: c(fillDn), bottomColor: c("transparent") }
      }
    ],
    bgColors
  };
}
var CrosbyRatioQuantumresearch = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CrosbyRatioQuantumresearch,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
