import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/regression-channel-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 50,
  mult: 2.5,
  src: "close",
  showSignalLine: true,
  signalColorMode: "Position vs Zero",
  sigLen: 30,
  smoothType: "SMA",
  smoothLen: 3,
  obLevel: 50,
  osLevel: -50,
  maOverbought: 25,
  maOversold: -25,
  bullColor: "rgb(22, 193, 67)",
  bearColor: "rgb(229, 11, 11)",
  signalColorBull: "rgb(22, 193, 67)",
  signalColorBear: "rgb(229, 11, 11)",
  obColor: color.red,
  osColor: color.green,
  midLineColor: color.gray,
  showOverboughtGradient: true,
  showOversoldGradient: true,
  showOscillatorGradient: true,
  showMaGradient: true,
  fillEnabled: true,
  fillTransparency: 70,
  bandTransparency: 40
};
var inputConfig = [
  { id: "len", type: "int", title: "Regression Length", defval: 50, min: 5 },
  { id: "mult", type: "float", title: "RMSE Multiplier (channel)", defval: 2.5 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showSignalLine", type: "bool", title: "Show Signal MA", defval: true },
  { id: "signalColorMode", type: "string", title: "Signal Color Mode", defval: "Position vs Zero", options: ["Direction", "Position vs Zero"] },
  { id: "sigLen", type: "int", title: "Signal SMA Length", defval: 30 },
  { id: "smoothType", type: "string", title: "Smooth Oscillator", defval: "SMA", options: ["None", "SMA", "EMA"] },
  { id: "smoothLen", type: "int", title: "Smooth Length", defval: 3, min: 1 },
  { id: "obLevel", type: "float", title: "Overbought Level", defval: 50, min: 0, max: 150 },
  { id: "osLevel", type: "float", title: "Oversold Level", defval: -50, min: -150, max: 0 },
  { id: "maOverbought", type: "float", title: "MA Overbought Threshold", defval: 25, min: 0, max: 150 },
  { id: "maOversold", type: "float", title: "MA Oversold Threshold", defval: -25, min: -150, max: 0 },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "rgb(22, 193, 67)" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "rgb(229, 11, 11)" },
  { id: "signalColorBull", type: "color", title: "Signal SMA Bullish", defval: "rgb(22, 193, 67)" },
  { id: "signalColorBear", type: "color", title: "Signal SMA Bearish", defval: "rgb(229, 11, 11)" },
  { id: "obColor", type: "color", title: "Overbought Line Color", defval: color.red },
  { id: "osColor", type: "color", title: "Oversold Line Color", defval: color.green },
  { id: "midLineColor", type: "color", title: "Midline 0 Color", defval: color.gray },
  { id: "showOverboughtGradient", type: "bool", title: "Show Overbought Gradient", defval: true },
  { id: "showOversoldGradient", type: "bool", title: "Show Oversold Gradient", defval: true },
  { id: "showOscillatorGradient", type: "bool", title: "Show Oscillator Gradient", defval: true },
  { id: "showMaGradient", type: "bool", title: "Show Moving Average Gradient", defval: true },
  { id: "fillEnabled", type: "bool", title: "Enable Gradient Fill", defval: true },
  { id: "fillTransparency", type: "int", title: "Gradient Fill Transparency", defval: 70, min: 0, max: 100 },
  { id: "bandTransparency", type: "int", title: "Band Gradient Transparency", defval: 40, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Overbought Gradient", color: color.gray, lineWidth: 8 },
  { id: "plot1", title: "Oversold Gradient", color: color.gray, lineWidth: 8 },
  { id: "plot2", title: "Oscillator", color: "rgb(22, 193, 67)", lineWidth: 3 },
  { id: "plot3", title: "Oscillator Gradient", color: "rgb(22, 193, 67)", lineWidth: 10 },
  { id: "plot4", title: "Signal SMA", color: color.gray, lineWidth: 1 },
  { id: "plot5", title: "Signal Gradient 1", color: color.gray, lineWidth: 4 },
  { id: "plot6", title: "Signal Gradient 2", color: color.gray, lineWidth: 2 },
  { id: "plot7", title: "Signal Gradient 3", color: color.gray, lineWidth: 1 },
  { id: "plot8", title: "Mid Layer 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot9", title: "Mid Layer 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot10", title: "Mid Layer 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot11", title: "Mid Layer 4", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot12", title: "Zero Line for Fill", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Regression Channel Oscillator",
  shortTitle: "Regression Channel Oscillator",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.len;
  const value = barSource(cfg.src);
  const gradientTransparency = 85;
  const denom = len * (len + 1) / 2;
  const gray = color.gray;
  const showSig = cfg.showSignalLine;
  const showSigGrad = cfg.showSignalLine && cfg.showMaGradient;
  const layerAdd = [0, 4, 8, 12, 16];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const cumW = taStep.cum();
      const cum2 = taStep.cum();
      let smooth = null;
      if (cfg.smoothType === "SMA") {
        const m = taStep.sma();
        smooth = { step: (v) => m.step(v, cfg.smoothLen), commit: () => m.commit() };
      } else if (cfg.smoothType === "EMA") {
        smooth = taStep.ema(cfg.smoothLen);
      }
      const sig = taStep.sma();
      const longX = taStep.crossover();
      const shortX = taStep.crossunder();
      const s = {
        cumW,
        cum2,
        smooth,
        sig,
        longX,
        shortX,
        src: [],
        cumWArr: [],
        cum2Arr: [],
        signal: [],
        plots: Array.from({ length: 13 }, () => []),
        layers: layerAdd.map(() => []),
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        markers: [],
        steps: [cumW, cum2, ...smooth ? [smooth] : [], sig, longX, shortX],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.src, s.cumWArr, s.cum2Arr, s.signal, ...s.plots, ...s.layers, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const ago = (x, k) => i - k >= 0 ? x[i - k] : NaN;
      const src = value(bars[i]);
      s.src[i] = src;
      const src1 = ago(s.src, 1);
      const cumW = s.cumW.step(src1);
      s.cumWArr[i] = cumW;
      const c2 = s.cum2.step(ago(s.cumWArr, 1));
      s.cum2Arr[i] = c2;
      const sumW = c2 - ago(s.cum2Arr, len);
      const a = (len * cumW - sumW) / denom;
      const sumB = cumW - ago(s.cumWArr, len);
      const b = sumB / len;
      const A0 = 4 * b - 3 * a;
      const B = 3 * a - 2 * b;
      const m = (A0 - B) / (len - 1);
      let d = 0;
      for (let k = 0; k <= len - 1; k++) {
        const l = B + m * k;
        d += Math.pow(ago(s.src, k + 1) - l, 2);
      }
      const rmse = Math.sqrt(d / (len - 1)) * cfg.mult;
      const rawOsc = ne(rmse, 0) ? (src - B) / rmse : 0;
      const o = rawOsc * 50;
      const osc0 = Math.max(Math.min(o, 150), -150);
      const osc = s.smooth ? s.smooth.step(osc0) : osc0;
      const signal = s.sig.step(osc, cfg.sigLen);
      s.signal[i] = signal;
      const prevSignal = ago(s.signal, 1);
      let sigColor = gray;
      if (cfg.signalColorMode === "Direction") {
        sigColor = gt(signal, prevSignal) ? cfg.signalColorBull : lt(signal, prevSignal) ? cfg.signalColorBear : gray;
      }
      if (cfg.signalColorMode === "Position vs Zero") {
        sigColor = gt(signal, 0) ? cfg.signalColorBull : lt(signal, 0) ? cfg.signalColorBear : gray;
      }
      const lineColor = gt(osc, 0) ? cfg.bullColor : cfg.bearColor;
      const p = s.plots;
      p[0][i] = {
        time,
        value: cfg.showOverboughtGradient ? cfg.obLevel : NaN,
        color: String(color.new(ge(signal, cfg.maOverbought) ? cfg.obColor : gray, cfg.bandTransparency))
      };
      p[1][i] = {
        time,
        value: cfg.showOversoldGradient ? cfg.osLevel : NaN,
        color: String(color.new(le(signal, cfg.maOversold) ? cfg.osColor : gray, cfg.bandTransparency))
      };
      p[2][i] = { time, value: osc, color: lineColor };
      p[3][i] = {
        time,
        value: cfg.showOscillatorGradient ? osc : NaN,
        color: String(color.new(lineColor, gradientTransparency))
      };
      p[4][i] = { time, value: showSig ? signal : NaN, color: sigColor };
      p[5][i] = { time, value: showSigGrad ? signal : NaN, color: String(color.new(sigColor, 60)) };
      p[6][i] = { time, value: showSigGrad ? signal : NaN, color: String(color.new(sigColor, 35)) };
      p[7][i] = { time, value: showSigGrad ? signal : NaN, color: String(color.new(sigColor, 0)) };
      p[8][i] = { time, value: osc * 0.8 };
      p[9][i] = { time, value: osc * 0.6 };
      p[10][i] = { time, value: osc * 0.4 };
      p[11][i] = { time, value: osc * 0.2 };
      p[12][i] = { time, value: 0 };
      for (let k = 0; k < layerAdd.length; k++) {
        s.layers[k][i] = cfg.fillEnabled ? String(color.new(lineColor, cfg.fillTransparency + layerAdd[k])) : "transparent";
      }
      const longObos = s.longX.step(osc, cfg.osLevel);
      const shortObos = s.shortX.step(osc, cfg.obLevel);
      if (longObos) {
        s.markers.push({
          time,
          position: "atPriceMiddle",
          price: cfg.osLevel - 3,
          shape: "triangleUp",
          color: cfg.osColor,
          size: "small"
        });
      }
      if (shortObos) {
        s.markers.push({
          time,
          position: "atPriceMiddle",
          price: cfg.obLevel + 3,
          shape: "triangleDown",
          color: cfg.obColor,
          size: "small"
        });
      }
      const over = (w) => signal > w && prevSignal <= w;
      const under = (w) => signal < w && prevSignal >= w;
      const flags = [!!longObos, !!shortObos, over(0), under(0), over(cfg.maOversold), under(cfg.maOverbought)];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const pairs = [["plot2", "plot8"], ["plot8", "plot9"], ["plot9", "plot10"], ["plot10", "plot11"], ["plot11", "plot12"]];
      const fills = pairs.map(([plot1, plot2], k) => ({ plot1, plot2, colors: s.layers[k].slice() }));
      const band = String(color.new(color.gray, 80));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: cfg.obLevel, options: { title: "Overbought", color: cfg.obColor, linestyle: "dashed" } },
          { value: cfg.osLevel, options: { title: "Oversold", color: cfg.osColor, linestyle: "dashed" } },
          { value: 0, options: { title: "Midline 0", color: cfg.midLineColor, linestyle: "dashed" } },
          { value: -150, options: { title: "Min", color: band, linestyle: "dotted" } },
          { value: 150, options: { title: "Max", color: band, linestyle: "dotted" } }
        ],
        fills,
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Buy (Oversold)", message: "Oscillator crossed above oversold." },
  { id: "alert1", title: "Sell (Overbought)", message: "Oscillator crossed below overbought." },
  { id: "alert2", title: "Signal MA Cross Above 0", message: "Signal MA crossed ABOVE zero line." },
  { id: "alert3", title: "Signal MA Cross Below 0", message: "Signal MA crossed BELOW zero line." },
  { id: "alert4", title: "Signal MA Cross Above MA OS", message: "Signal MA crossed ABOVE its oversold threshold." },
  { id: "alert5", title: "Signal MA Cross Below MA OB", message: "Signal MA crossed BELOW its overbought threshold." }
];
var RegressionChannelOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RegressionChannelOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
