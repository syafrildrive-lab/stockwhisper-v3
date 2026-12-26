import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sigmoid-rsi-nal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Standard",
  src: "close",
  rsiLen: 9,
  rsiSmoothLen: 14,
  longThres: 72,
  shortThres: 40,
  modLen: 14,
  changeL: 2,
  boolCon: true,
  rsiSignalLen: 40
};
var TP = "Measures how much the selected Weight Source has changed compared with its value X bars ago. Lower values react faster and may be noisier; higher values respond more slowly and emphasize broader shifts.";
var inputConfig = [
  { id: "colMode", type: "string", title: "Color Mode", defval: "Standard", options: ["Standard", "Nordic", "Simple"], group: "Visuals" },
  { id: "src", type: "source", title: "Source", defval: "close", group: "RSI" },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 9, min: 1, group: "RSI" },
  { id: "rsiSmoothLen", type: "int", title: "Sigmoid RSI Smoothing", defval: 14, min: 1, group: "RSI" },
  { id: "longThres", type: "int", title: "Long Threshold", defval: 72, min: 1, group: "RSI" },
  { id: "shortThres", type: "int", title: "Short Threshold", defval: 40, min: 1, group: "RSI" },
  { id: "modLen", type: "int", title: "Weight Lookback", defval: 14, min: 1, group: "Sigmoid Weights" },
  { id: "changeL", type: "int", title: "Weight Change Window (Bars)", defval: 2, min: 1, group: "Sigmoid Weights", tooltip: TP },
  { id: "boolCon", type: "bool", title: "Sigmoid EMA Confluence?", defval: true, group: "Confluence" },
  { id: "rsiSignalLen", type: "int", title: "Signal Length", defval: 40, min: 1, group: "Confluence" }
];
var STD_UP = String(color.rgb(0, 255, 200));
var STD_DN = String(color.rgb(32, 94, 144));
var plotConfig = [
  { id: "plot0", title: "Sigmoid RSI", color: STD_UP, lineWidth: 2 },
  { id: "plot1", title: "Sigmoid RSI Glow", color: String(color.new(STD_UP, 78)), lineWidth: 7, display: "pane" },
  { id: "plot2", title: "Sigmoid RSI MA", color: color.gray, lineWidth: 1 },
  { id: "plot3", title: "Long Threshold", color: STD_UP, lineWidth: 1 },
  { id: "plot4", title: "Short Threshold", color: STD_DN, lineWidth: 1 },
  { id: "plot5", title: "Midline", color: String(color.new(color.gray, 75)), lineWidth: 1, display: "pane" },
  { id: "plot6", title: "Upper Fill Anchor", color: String(color.new(STD_UP, 100)), lineWidth: 1, display: "pane" },
  { id: "plot7", title: "Lower Fill Anchor", color: String(color.new(STD_DN, 100)), lineWidth: 1, display: "pane" }
];
var metadata = {
  title: "Sigmoid RSI | NAL",
  shortTitle: "Sigmoid RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var clamp = (v, lo, hi) => isNaN(v) ? NaN : Math.max(lo, Math.min(v, hi));
var sigmoid = (x) => 1 / (1 + Math.exp(-clamp(isNaN(x) ? 0 : x, -60, 60)));
function sigmoidEmaStep(prev, source, feed, baseAlpha) {
  const alpha = clamp(baseAlpha * (0.5 + sigmoid(feed)), 0.01, 1);
  return isNaN(prev) ? source : prev + alpha * (source - prev);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const [colUp, colDn, colNu] = cfg.colMode === "Nordic" ? [String(color.rgb(0, 96, 175)), String(color.rgb(150, 154, 169)), color.gray] : cfg.colMode === "Simple" ? [color.lime, color.red, color.gray] : [STD_UP, STD_DN, color.gray];
  const upFill = String(color.new(colUp, 100));
  const dnFill = String(color.new(colDn, 100));
  const mid = String(color.new(colNu, 75));
  const upFillCol = String(color.new(colUp, 86));
  const dnFillCol = String(color.new(colDn, 86));
  const rsiAlpha = 2 / (cfg.rsiSmoothLen + 1);
  const signalAlpha = 2 / (cfg.rsiSignalLen + 1);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLen),
        modRsi: taStep.rsi(cfg.modLen),
        modRsiChange: taStep.change(cfg.changeL),
        atr: taStep.atr(cfg.modLen),
        atrChange: taStep.change(cfg.changeL),
        nal: [],
        plots: Array.from({ length: 8 }, () => []),
        candles: [],
        barColors: [],
        markers: [],
        steps: [],
        vars: { prevRsi: NaN, prevSignal: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.modRsi, s.modRsiChange, s.atr, s.atrChange];
      s.lists = [s.markers];
      s.series = [s.nal, ...s.plots, s.candles, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const x = value(b);
      const rsiRaw = s.rsi.step(x);
      const sigmoidRsiRaw = 100 * sigmoid(rsiRaw - 50);
      const momentumFeed = s.modRsiChange.step(s.modRsi.step(x));
      const volatilityFeed = s.atrChange.step(s.atr.step(b.high, b.low, b.close));
      const sigRsi = sigmoidEmaStep(v.prevRsi, sigmoidRsiRaw, volatilityFeed, rsiAlpha);
      v.prevRsi = sigRsi;
      const sigSignal = sigmoidEmaStep(v.prevSignal, sigRsi, momentumFeed, signalAlpha);
      v.prevSignal = sigSignal;
      const prev = i > 0 ? s.nal[i - 1] : NaN;
      const nal = gt(sigRsi, cfg.longThres) && (gt(sigRsi, sigSignal) || !cfg.boolCon) ? 1 : lt(sigRsi, cfg.shortThres) && (lt(sigRsi, sigSignal) || !cfg.boolCon) ? -1 : prev;
      s.nal[i] = nal;
      const plotColor = nal === 1 ? colUp : nal === -1 ? colDn : colNu;
      const p = s.plots;
      p[0][i] = { time, value: sigRsi, color: plotColor };
      p[1][i] = { time, value: sigRsi, color: String(color.new(plotColor, 78)) };
      p[2][i] = { time, value: sigSignal, color: color.gray };
      p[3][i] = { time, value: cfg.longThres, color: colUp };
      p[4][i] = { time, value: cfg.shortThres, color: colDn };
      p[5][i] = { time, value: 50, color: mid };
      p[6][i] = { time, value: gt(sigRsi, cfg.longThres) ? sigRsi : NaN, color: upFill };
      p[7][i] = { time, value: lt(sigRsi, cfg.shortThres) ? sigRsi : NaN, color: dnFill };
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: plotColor,
        wickColor: plotColor,
        borderColor: plotColor,
        forceOverlay: true
      };
      s.barColors[i] = { time: b.time, color: plotColor };
      if (i >= 1) {
        if (nal === 1 && prev === -1) {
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
        if (nal === -1 && prev === 1) {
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
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const fills = [
        { plot1: "plot6", plot2: "plot3", colors: new Array(n).fill(upFillCol) },
        { plot1: "plot7", plot2: "plot4", colors: new Array(n).fill(dnFillCol) }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        plotCandles: { Candles: s.candles.slice() }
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
var SigmoidRsiNal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SigmoidRsiNal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
