import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gaussian-rsi-nal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Standard",
  src: "close",
  rsiLen: 14,
  gaussLen: 10,
  gaussSig: 5,
  upperThreshold: 55,
  lowerThreshold: 52.5,
  useGaussianConfluence: true,
  confluenceLen: 21,
  confluenceSig: 5
};
var inputConfig = [
  { id: "colMode", type: "string", title: "Color Mode", defval: "Standard", options: ["Standard", "Nordic", "Simple"] },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "gaussLen", type: "int", title: "Gaussian Length", defval: 10, min: 1 },
  { id: "gaussSig", type: "float", title: "Sigma", defval: 5, min: 0.1, step: 0.1 },
  { id: "upperThreshold", type: "float", title: "Upper Threshold", defval: 55, step: 0.5 },
  { id: "lowerThreshold", type: "float", title: "Lower Threshold", defval: 52.5, step: 0.5 },
  { id: "useGaussianConfluence", type: "bool", title: "Require Gaussian Filter Confluence?", defval: true },
  { id: "confluenceLen", type: "int", title: "Confluence Gaussian Length", defval: 21, min: 1 },
  { id: "confluenceSig", type: "float", title: "Sigma", defval: 5, min: 0.1, step: 0.1 }
];
var STD_UP = String(color.rgb(0, 255, 200));
var STD_DN = String(color.rgb(32, 94, 144));
var plotConfig = [
  { id: "plot0", title: "Long Threshold", color: String(color.new(STD_UP, 25)), lineWidth: 1 },
  { id: "plot1", title: "Short Threshold", color: String(color.new(STD_DN, 25)), lineWidth: 1 },
  { id: "plot2", title: "Midline", color: String(color.new(color.white, 85)), lineWidth: 1, display: "pane" },
  { id: "plot3", title: "Gaussian RSI Glow", color: String(color.new(STD_UP, 75)), lineWidth: 7, display: "pane" },
  { id: "plot4", title: "Gaussian RSI", color: STD_UP, lineWidth: 2 },
  { id: "plot5", title: "Gaussian Confluence", color: String(color.new(color.white, 35)), lineWidth: 1 }
];
var metadata = {
  title: "Gaussian RSI | NAL",
  shortTitle: "Gaussian RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function gaussianWeights(len, sigma) {
  const w = [];
  for (let k = 0; k <= len - 1; k++)
    w.push(Math.exp(-0.5 * Math.pow((k - (len - 1) / 2) / sigma, 2)));
  return w;
}
function gaussianFilter(source, i, w) {
  const len = w.length;
  let totalWeight = 0;
  let weightedSum = 0;
  for (let k = 0; k <= len - 1; k++) {
    const x = i - k >= 0 ? source[i - k] : NaN;
    totalWeight += w[k];
    weightedSum += (isNaN(x) ? 0 : x) * w[k];
  }
  return totalWeight !== 0 ? weightedSum / totalWeight : source[i];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const [colUp, colDn, colNu] = cfg.colMode === "Nordic" ? [String(color.rgb(46, 161, 255)), String(color.rgb(150, 154, 169)), color.gray] : cfg.colMode === "Simple" ? [color.lime, color.red, color.gray] : [STD_UP, STD_DN, color.gray];
  const gaussW = gaussianWeights(cfg.gaussLen, cfg.gaussSig);
  const confW = gaussianWeights(cfg.confluenceLen, cfg.confluenceSig);
  const longCol = String(color.new(colUp, 25));
  const shortCol = String(color.new(colDn, 25));
  const midCol = String(color.new(color.white, 85));
  const confCol = String(color.new(color.white, 35));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsiStep = taStep.rsi(cfg.rsiLen);
      const s = {
        rsiStep,
        rsi: [],
        gRsi: [],
        nal: [],
        plots: Array.from({ length: 6 }, () => []),
        regimeFill: [],
        candles: [],
        markers: [],
        steps: [rsiStep],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.rsi, s.gRsi, s.nal, ...s.plots, s.regimeFill, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      s.rsi[i] = s.rsiStep.step(value(b));
      const gRsi = gaussianFilter(s.rsi, i, gaussW);
      s.gRsi[i] = gRsi;
      const conf = gaussianFilter(s.gRsi, i, confW);
      const bull = gt(gRsi, cfg.upperThreshold) && (!cfg.useGaussianConfluence || gt(gRsi, conf));
      const bear = lt(gRsi, cfg.lowerThreshold) && (!cfg.useGaussianConfluence || lt(gRsi, conf));
      const nal = bull ? 1 : bear ? -1 : i > 0 ? s.nal[i - 1] : 0;
      s.nal[i] = nal;
      const col = nal === 1 ? colUp : nal === -1 ? colDn : colNu;
      s.candles[i] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: col,
        wickColor: col,
        borderColor: col,
        forceOverlay: true
      };
      if (i > 0 && nal === 1 && s.nal[i - 1] === -1) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: colUp,
          text: "\u{1D4D1}\u{1D4FE}\u{1D502}",
          textColor: colUp,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (i > 0 && nal === -1 && s.nal[i - 1] === 1) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: colDn,
          text: "\u{1D4E2}\u{1D4EE}\u{1D4F5}\u{1D4F5}",
          textColor: colDn,
          size: "tiny",
          forceOverlay: true
        });
      }
      const p = s.plots;
      p[0][i] = { time, value: cfg.upperThreshold, color: longCol };
      p[1][i] = { time, value: cfg.lowerThreshold, color: shortCol };
      p[2][i] = { time, value: 50, color: midCol };
      p[3][i] = { time, value: gRsi, color: String(color.new(col, 75)) };
      p[4][i] = { time, value: gRsi, color: col };
      p[5][i] = { time, value: cfg.useGaussianConfluence ? conf : NaN, color: confCol };
      s.regimeFill[i] = String(color.new(col, 92));
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          // fill(upperPlot, midPlot, color.new(col_up, 90), title = "Upper Zone")
          { plot1: "plot0", plot2: "plot2", colors: new Array(n).fill(String(color.new(colUp, 90))) },
          // fill(lowerPlot, midPlot, color.new(col_dn, 90), title = "Lower Zone")
          { plot1: "plot1", plot2: "plot2", colors: new Array(n).fill(String(color.new(colDn, 90))) },
          // fill(rsiPlot, midPlot, color.new(col, 92), title = "RSI Regime Fill")
          { plot1: "plot4", plot2: "plot2", colors: s.regimeFill.slice() }
        ],
        markers: s.markers.slice(),
        plotCandles: { barColor: s.candles.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var GaussianRsiNal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GaussianRsiNal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
